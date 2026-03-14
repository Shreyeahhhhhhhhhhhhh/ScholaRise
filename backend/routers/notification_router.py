from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, timedelta
from models import Notification, User, Bookmark, Scholarship, Reminder
from database import get_db
from schemas import NotificationOut, NotificationUpdate
from auth import get_current_user
from email_utils import send_email_async

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])
@router.get("", response_model=List[NotificationOut])
def get_notifications(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all notifications for the current user and auto-generate deadline alerts."""
    
    # Check for upcoming deadlines of bookmarked scholarships
    bookmarks = db.query(Bookmark).filter(Bookmark.user_id == current_user.id).all()
    today = date.today()
    in_7_days = today + timedelta(days=7)
    
    for b in bookmarks:
        s = b.scholarship
        if s.deadline and today <= s.deadline <= in_7_days:
            # Check if notification already exists
            exists = db.query(Notification).filter(
                Notification.user_id == current_user.id,
                Notification.type == "deadline",
                Notification.link == f"/scholarships/{s.id}"
            ).first()
            
            if not exists:
                create_notification(
                    db, current_user.id, 
                    "Upcoming Deadline!", 
                    f"The deadline for '{s.title}' is on {s.deadline}. Apply soon!", 
                    "deadline", 
                    f"/scholarships/{s.id}",
                    background_tasks
                )

    # Check for personal reminders that have reached their date
    reminders = db.query(Reminder).filter(
        Reminder.user_id == current_user.id,
        Reminder.status == "pending",
        Reminder.reminder_date <= today
    ).all()
    
    for r in reminders:
        s = r.scholarship
        create_notification(
            db, current_user.id,
            "Personal Reminder!",
            f"Reminder for scholarship '{s.title}'. The deadline is on {s.deadline}.",
            "reminder",
            f"/scholarships/{s.id}",
            background_tasks
        )
        r.status = "sent" # Update status so we don't notify again
    
    db.commit()

    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(Notification.created_at.desc()).all()
    
    # Map is_read from 0/1 to boolean for the schema
    for n in notifications:
        n.is_read = bool(n.is_read)
        
    return notifications

@router.patch("/{notification_id}/read", response_model=NotificationOut)
def mark_as_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a specific notification as read."""
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()
    
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    notification.is_read = 1
    db.commit()
    db.refresh(notification)
    
    notification.is_read = bool(notification.is_read)
    return notification

@router.post("/read-all")
def mark_all_as_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all notifications for the current user as read."""
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == 0
    ).update({Notification.is_read: 1})
    
    db.commit()
    return {"message": "All notifications marked as read"}

# Utility function to create a notification (can be imported elsewhere)
def create_notification(
    db: Session, 
    user_id: int, 
    title: str, 
    message: str, 
    n_type: str = "info", 
    link: str = None, 
    background_tasks: Optional[BackgroundTasks] = None
):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=n_type,
        link=link,
        is_read=0
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    # Send email in background if tasks provided
    if background_tasks:
        user = db.query(User).filter(User.id == user_id).first()
        if user and user.email:
            email_body = f"""
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #0d6efd;">{title}</h2>
                <p>{message}</p>
                {f'<p><a href="http://localhost:3000{link}" style="display: inline-block; padding: 10px 20px; background-color: #0d6efd; color: white; text-decoration: none; border-radius: 5px;">View Scholarship</a></p>' if link else ''}
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 0.8em; color: #777;">You received this because email notifications are enabled for your ScholaRise account.</p>
            </div>
            """
            background_tasks.add_task(send_email_async, title, user.email, email_body)
            
    return notification
