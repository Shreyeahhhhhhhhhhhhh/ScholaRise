"""
Authentication router — register and login endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import date, timedelta

from database import get_db
from models import User, AnalyticsEvent, Bookmark, Notification
from schemas import UserRegister, UserLogin, Token
from auth import hash_password, verify_password, create_access_token
from .notification_router import create_notification
from email_utils import send_email_async
import uuid
from utils.sats_utils import generate_sats_id

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/register", response_model=Token)
async def register(data: UserRegister, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Register a new user and return a JWT token."""
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    hashed_pwd = hash_password(data.password)

    user = User(
        full_name=data.full_name,
        email=data.email,
        password_hash=hashed_pwd,
        category=data.category or "",
        income_level=data.income_level or "",
        education_level=data.education_level or "",
        gender=data.gender or "",
        state=data.state or "",
        role="user",
        is_email_verified=True,
        sats_id=generate_sats_id()
    )
    
    db.add(user)
    
    # Track registration event
    reg_event = AnalyticsEvent(user_id=None, event_type="register", event_data='{"method": "email", "email": "' + data.email + '"}')
    db.add(reg_event)
    
    try:
        db.commit()
        db.refresh(user)
        reg_event.user_id = user.id
        db.commit()
    except Exception as e:
        db.rollback()
        # Log error but don't fail if analytics fail
        print(f"Analytics error: {str(e)}")
        db.commit()

    token = create_access_token({"sub": str(user.id)})
    return Token(
        access_token=token,
        user_id=user.id,
        full_name=user.full_name,
        role=user.role,
        is_email_verified=user.is_email_verified,
        sats_id=user.sats_id
    )


@router.post("/login", response_model=Token)
def login(data: UserLogin, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Authenticate a user and return a JWT token."""
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token({"sub": str(user.id)})
    
    # Track login event
    login_event = AnalyticsEvent(user_id=user.id, event_type="login")
    db.add(login_event)
    db.commit()

    # Check for upcoming deadlines of bookmarked scholarships proactively on login
    bookmarks = db.query(Bookmark).filter(Bookmark.user_id == user.id).all()
    today = date.today()
    in_7_days = today + timedelta(days=7)
    
    for b in bookmarks:
        s = b.scholarship
        if s.deadline and today <= s.deadline <= in_7_days:
            # Check if notification already exists to avoid duplicate emails
            exists = db.query(Notification).filter(
                Notification.user_id == user.id,
                Notification.type == "deadline",
                Notification.link == f"/scholarships/{s.id}"
            ).first()
            
            if not exists:
                create_notification(
                    db, user.id, 
                    "Upcoming Deadline!", 
                    f"The deadline for '{s.title}' is on {s.deadline}. Apply soon!", 
                    "deadline", 
                    f"/scholarships/{s.id}",
                    background_tasks
                )

    return Token(
        access_token=token,
        user_id=user.id,
        full_name=user.full_name,
        role=user.role,
    )


