"""
Bookmark router — add, remove, list bookmarks.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import Bookmark, Scholarship, User, AnalyticsEvent
from schemas import BookmarkCreate, BookmarkOut, ScholarshipOut
from auth import get_current_user

router = APIRouter(prefix="/api", tags=["bookmarks"])


@router.get("/bookmarks", response_model=list[BookmarkOut])
def list_bookmarks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all bookmarks for the current user."""
    bookmarks = (
        db.query(Bookmark)
        .filter(Bookmark.user_id == current_user.id)
        .all()
    )
    results = []
    for b in bookmarks:
        out = BookmarkOut(
            id=b.id,
            scholarship_id=b.scholarship_id,
            created_at=b.created_at,
            scholarship=ScholarshipOut.model_validate(b.scholarship) if b.scholarship else None,
        )
        if out.scholarship:
            out.scholarship.is_bookmarked = True
        results.append(out)
    return results


@router.post("/bookmarks", response_model=BookmarkOut, status_code=status.HTTP_201_CREATED)
def add_bookmark(
    data: BookmarkCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Bookmark a scholarship."""
    # Check scholarship exists
    scholarship = db.query(Scholarship).filter(Scholarship.id == data.scholarship_id).first()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    # Check for duplicate
    existing = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.scholarship_id == data.scholarship_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already bookmarked")

    bookmark = Bookmark(user_id=current_user.id, scholarship_id=data.scholarship_id)
    db.add(bookmark)
    db.commit()
    db.refresh(bookmark)

    # Track bookmark event
    track = AnalyticsEvent(
        user_id=current_user.id, 
        event_type="bookmark", 
        event_data=f'{{"scholarship_id": {data.scholarship_id}}}'
    )
    db.add(track)
    db.commit()

    return BookmarkOut(
        id=bookmark.id,
        scholarship_id=bookmark.scholarship_id,
        created_at=bookmark.created_at,
    )


@router.delete("/bookmarks/{scholarship_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_bookmark(
    scholarship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove a bookmark by scholarship ID."""
    bookmark = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.scholarship_id == scholarship_id,
    ).first()
    if not bookmark:
        raise HTTPException(status_code=404, detail="Bookmark not found")

    db.delete(bookmark)
    db.commit()
