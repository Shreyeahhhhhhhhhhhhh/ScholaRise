"""
Admin router — CRUD operations for scholarships (admin-only).
"""

from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session

from database import get_db
from models import Scholarship, AdminLog, User
from schemas import ScholarshipCreate, ScholarshipUpdate, ScholarshipOut
from auth import require_admin
from .notification_router import create_notification

router = APIRouter(prefix="/api/admin", tags=["admin"])


def _log_action(db: Session, admin: User, action: str, entity: str, details: str = ""):
    """Create an audit log entry."""
    log = AdminLog(
        actor_id=admin.id,
        action_type=action,
        target_entity=entity,
        details=details,
    )
    db.add(log)


@router.get("/scholarships", response_model=list[ScholarshipOut])
def admin_list_scholarships(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """List all scholarships for admin management."""
    return db.query(Scholarship).order_by(Scholarship.id.desc()).all()


@router.post("/scholarships", response_model=ScholarshipOut, status_code=status.HTTP_201_CREATED)
def admin_create_scholarship(
    data: ScholarshipCreate,
    background_tasks: BackgroundTasks,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Create a new scholarship."""
    scholarship = Scholarship(**data.model_dump())
    db.add(scholarship)
    _log_action(db, admin, "CREATE", "scholarship", f"Created: {data.title}")
    db.commit()
    db.refresh(scholarship)
    
    # Notify all users about the new scholarship
    users = db.query(User).filter(User.role == "user").all()
    for user in users:
        create_notification(
            db, 
            user.id, 
            "New Scholarship Available!", 
            f"A new scholarship '{scholarship.title}' has been added. Check your eligibility now!", 
            "info", 
            f"/scholarships/{scholarship.id}",
            background_tasks
        )
        
    return scholarship


@router.put("/scholarships/{scholarship_id}", response_model=ScholarshipOut)
def admin_update_scholarship(
    scholarship_id: int,
    data: ScholarshipUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Update an existing scholarship."""
    scholarship = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(scholarship, field, value)

    _log_action(db, admin, "UPDATE", "scholarship", f"Updated ID {scholarship_id}")
    db.commit()
    db.refresh(scholarship)
    return scholarship


@router.delete("/scholarships/{scholarship_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_scholarship(
    scholarship_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Delete a scholarship."""
    scholarship = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    _log_action(db, admin, "DELETE", "scholarship", f"Deleted: {scholarship.title}")
    db.delete(scholarship)
    db.commit()


@router.get("/users")
def admin_list_users(
    search: str = "",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """List all registered users with optional search."""
    query = db.query(User)
    if search:
        query = query.filter(
            (User.email.contains(search)) | 
            (User.sats_id.contains(search)) | 
            (User.full_name.contains(search))
        )
    return query.all()


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_user(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Delete a user."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.role == "admin":
        raise HTTPException(status_code=400, detail="Cannot delete an admin user")

    _log_action(db, admin, "DELETE", "user", f"Deleted user: {user.email}")
    db.delete(user)
    db.commit()
