"""
Analytics router — track user actions and provide admin dashboard data.
"""

from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from database import get_db
from models import User, Scholarship, Bookmark, AnalyticsEvent
from schemas import AnalyticsEventCreate, AnalyticsSummaryOut
from auth import get_current_user, get_optional_user, require_admin

router = APIRouter(prefix="/api", tags=["analytics"])


@router.post("/analytics/track")
def track_event(
    event: AnalyticsEventCreate,
    current_user: User = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Log an analytics event."""
    new_event = AnalyticsEvent(
        user_id=current_user.id if current_user else None,
        event_type=event.event_type,
        event_data=event.event_data or "{}",
    )
    db.add(new_event)
    db.commit()
    return {"status": "tracked"}


@router.get("/analytics/summary", response_model=AnalyticsSummaryOut)
def get_analytics_summary(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Return aggregate analytics for the admin dashboard."""
    total_users = db.query(func.count(User.id)).scalar()
    total_scholarships = db.query(func.count(Scholarship.id)).scalar()
    total_bookmarks = db.query(func.count(Bookmark.id)).scalar()

    # Daily active users (unique users with events in last 24h)
    yesterday = datetime.utcnow() - timedelta(hours=24)
    dau = (
        db.query(func.count(func.distinct(AnalyticsEvent.user_id)))
        .filter(AnalyticsEvent.timestamp >= yesterday)
        .scalar()
    ) or 0

    # Popular scholarships (most bookmarked, top 5)
    popular = (
        db.query(
            Scholarship.id,
            Scholarship.title,
            func.count(Bookmark.id).label("bookmark_count"),
        )
        .join(Bookmark, Bookmark.scholarship_id == Scholarship.id)
        .group_by(Scholarship.id, Scholarship.title)
        .order_by(desc("bookmark_count"))
        .limit(5)
        .all()
    )
    popular_list = [
        {"id": s_id, "title": title, "bookmarks": count}
        for s_id, title, count in popular
    ]

    # Recent events (last 20)
    recent = (
        db.query(AnalyticsEvent)
        .order_by(desc(AnalyticsEvent.timestamp))
        .limit(20)
        .all()
    )
    recent_list = [
        {
            "event_type": e.event_type,
            "user_id": e.user_id,
            "timestamp": e.timestamp.isoformat() if e.timestamp else "",
            "event_data": e.event_data,
        }
        for e in recent
    ]

    # Events by type
    type_counts = (
        db.query(AnalyticsEvent.event_type, func.count(AnalyticsEvent.id))
        .group_by(AnalyticsEvent.event_type)
        .all()
    )
    events_by_type = {t: c for t, c in type_counts}

    return AnalyticsSummaryOut(
        total_users=total_users or 0,
        total_scholarships=total_scholarships or 0,
        total_bookmarks=total_bookmarks or 0,
        daily_active_users=dau,
        popular_scholarships=popular_list,
        recent_events=recent_list,
        events_by_type=events_by_type,
    )
