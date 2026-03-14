from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Reminder, User, Scholarship
from schemas import ReminderCreate, ReminderOut
from auth import get_current_user

router = APIRouter(prefix="/api/reminders", tags=["Reminders"])

@router.post("", response_model=ReminderOut, status_code=status.HTTP_201_CREATED)
def create_reminder(
    data: ReminderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new deadline reminder for a scholarship."""
    # Verify scholarship exists
    scholarship = db.query(Scholarship).filter(Scholarship.id == data.scholarship_id).first()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    
    # Check if a pending reminder already exists for this scholarship
    existing = db.query(Reminder).filter(
        Reminder.user_id == current_user.id,
        Reminder.scholarship_id == data.scholarship_id,
        Reminder.status == "pending"
    ).first()
    
    if existing:
        existing.reminder_date = data.reminder_date
        db.commit()
        db.refresh(existing)
        return existing

    reminder = Reminder(
        user_id=current_user.id,
        scholarship_id=data.scholarship_id,
        reminder_date=data.reminder_date,
        status="pending"
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder

@router.get("", response_model=List[ReminderOut])
def list_reminders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all reminders for the current user."""
    return db.query(Reminder).filter(Reminder.user_id == current_user.id).all()

@router.delete("/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reminder(
    reminder_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a reminder."""
    reminder = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.user_id == current_user.id
    ).first()
    
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    
    db.delete(reminder)
    db.commit()
