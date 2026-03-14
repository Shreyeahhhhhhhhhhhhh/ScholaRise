"""
Scholarship router — list, search, filter, detail.
"""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from database import get_db
from models import Scholarship, Bookmark, User, AnalyticsEvent
from schemas import ScholarshipOut
from auth import get_optional_user

router = APIRouter(prefix="/api", tags=["scholarships"])


@router.get("/scholarships", response_model=list[ScholarshipOut])
def list_scholarships(
    search: Optional[str] = Query(None, description="Keyword search"),
    category: Optional[str] = Query(None),
    education_level: Optional[str] = Query(None),
    max_income: Optional[float] = Query(None, alias="max_income", description="Max income limit filter"),
    state: Optional[str] = Query(None),
    is_verified: Optional[bool] = Query(None),
    sort_by: Optional[str] = Query("deadline", description="deadline | title"),
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """List scholarships with search, filtering, sorting, and pagination."""
    query = db.query(Scholarship)

    # Keyword search
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(
                Scholarship.title.ilike(pattern),
                Scholarship.provider.ilike(pattern),
                Scholarship.description.ilike(pattern),
            )
        )
        # Track search event
        if current_user:
            track = AnalyticsEvent(
                user_id=current_user.id, 
                event_type="search", 
                event_data=f'{{"query": "{search}"}}'
            )
            db.add(track)
            db.commit()

    # Filters
    if category:
        query = query.filter(Scholarship.eligibility_category.ilike(f"%{category}%"))
    if education_level:
        query = query.filter(Scholarship.education_level.ilike(f"%{education_level}%"))
    if max_income is not None:
        query = query.filter(Scholarship.eligibility_income_limit <= max_income)
    if state:
        query = query.filter(
            or_(
                Scholarship.state.ilike(f"%{state}%"),
                Scholarship.state.ilike("%all india%"),
            )
        )
    if is_verified is not None:
        query = query.filter(Scholarship.is_verified == is_verified)

    # Sorting
    if sort_by == "title":
        query = query.order_by(Scholarship.title.asc())
    else:
        query = query.order_by(Scholarship.deadline.asc())

    # Pagination
    total = query.count()
    scholarships = query.offset((page - 1) * per_page).limit(per_page).all()

    # Mark bookmarked scholarships
    bookmarked_ids = set()
    if current_user:
        bookmarks = db.query(Bookmark.scholarship_id).filter(
            Bookmark.user_id == current_user.id
        ).all()
        bookmarked_ids = {b.scholarship_id for b in bookmarks}

    results = []
    for s in scholarships:
        out = ScholarshipOut.model_validate(s)
        out.is_bookmarked = s.id in bookmarked_ids
        results.append(out)

    return results


@router.get("/scholarships/{scholarship_id}", response_model=ScholarshipOut)
def get_scholarship(
    scholarship_id: int,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Get a single scholarship by ID."""
    scholarship = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    out = ScholarshipOut.model_validate(scholarship)
    if current_user:
        bookmark = db.query(Bookmark).filter(
            Bookmark.user_id == current_user.id,
            Bookmark.scholarship_id == scholarship_id,
        ).first()
        out.is_bookmarked = bookmark is not None

    # Track view event
    if current_user:
        track = AnalyticsEvent(
            user_id=current_user.id, 
            event_type="view_scholarship", 
            event_data=f'{{"scholarship_id": {scholarship_id}}}'
        )
        db.add(track)
        db.commit()

    return out
