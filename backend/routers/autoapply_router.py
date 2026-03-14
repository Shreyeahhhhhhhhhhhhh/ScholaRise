"""
Auto-Apply router — pre-fill application fields from user profile.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import User, Scholarship
from schemas import AutoApplyPrefillOut
from auth import get_current_user

router = APIRouter(prefix="/api", tags=["auto-apply"])


@router.get("/auto-apply/prefill/{scholarship_id}", response_model=AutoApplyPrefillOut)
def get_prefill_data(
    scholarship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return pre-fill data for a scholarship application based on user profile."""
    scholarship = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    prefill = {
        "full_name": current_user.full_name or "",
        "email": current_user.email or "",
        "category": current_user.category or "",
        "income_level": current_user.income_level or "",
        "education_level": current_user.education_level or "",
        "gender": current_user.gender or "",
        "state": current_user.state or "",
        "scholarship_title": scholarship.title,
        "provider": scholarship.provider,
        "required_documents": scholarship.required_documents or "",
    }

    return AutoApplyPrefillOut(
        scholarship_title=scholarship.title,
        official_link=scholarship.official_link or "",
        prefill_data=prefill,
    )
