"""
Gamification router — points, badges, streaks, leaderboard.
"""

import json
from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from models import User, UserProgress, Bookmark
from schemas import UserProgressOut, LeaderboardEntry
from auth import get_current_user

router = APIRouter(prefix="/api/gamification", tags=["gamification"])

# Points table
POINTS_TABLE = {
    "login_streak": 5,
    "bookmark": 10,
    "profile_complete": 50,
    "first_bookmark": 25,
    "five_bookmarks": 50,
    "profile_update": 15,
}

# Level thresholds
LEVEL_THRESHOLDS = [0, 50, 150, 300, 500, 800, 1200, 1700, 2300, 3000, 4000]

# Badge definitions
BADGE_DEFINITIONS = {
    "first_login": {"name": "First Steps", "description": "Logged in for the first time", "icon": "🚀"},
    "streak_3": {"name": "On Fire (3-day)", "description": "3-day login streak", "icon": "🔥"},
    "streak_7": {"name": "Weekly Warrior", "description": "7-day login streak", "icon": "⚡"},
    "streak_30": {"name": "Monthly Master", "description": "30-day login streak", "icon": "🏆"},
    "first_bookmark": {"name": "Bookworm", "description": "Bookmarked first scholarship", "icon": "📚"},
    "five_bookmarks": {"name": "Collector", "description": "Bookmarked 5 scholarships", "icon": "⭐"},
    "profile_complete": {"name": "Identity Verified", "description": "Completed your profile", "icon": "✅"},
    "level_5": {"name": "Rising Star", "description": "Reached Level 5", "icon": "🌟"},
    "level_10": {"name": "Scholar Elite", "description": "Reached Level 10", "icon": "💎"},
}


def get_or_create_progress(user_id: int, db: Session) -> UserProgress:
    """Get or create a UserProgress record for a user."""
    progress = db.query(UserProgress).filter(UserProgress.user_id == user_id).first()
    if not progress:
        progress = UserProgress(user_id=user_id, points=0, level=1, streak_days=0, badges="[]")
        db.add(progress)
        db.commit()
        db.refresh(progress)
    return progress


def compute_level(points: int) -> tuple[int, int, int]:
    """Return (level, next_level_points, progress_percent)."""
    level = 1
    for i, threshold in enumerate(LEVEL_THRESHOLDS):
        if points >= threshold:
            level = i + 1
        else:
            break

    if level >= len(LEVEL_THRESHOLDS):
        return level, 0, 100

    current_threshold = LEVEL_THRESHOLDS[level - 1]
    next_threshold = LEVEL_THRESHOLDS[level] if level < len(LEVEL_THRESHOLDS) else current_threshold
    range_points = next_threshold - current_threshold
    progress = points - current_threshold
    percent = int((progress / range_points) * 100) if range_points > 0 else 100

    return level, next_threshold, min(percent, 100)


def add_badge(progress: UserProgress, badge_slug: str, db: Session):
    """Add a badge if not already earned."""
    badges = json.loads(progress.badges or "[]")
    if badge_slug not in badges:
        badges.append(badge_slug)
        progress.badges = json.dumps(badges)
        db.commit()


def award_points(user_id: int, action: str, db: Session):
    """Award points for an action and update level/badges."""
    progress = get_or_create_progress(user_id, db)
    points = POINTS_TABLE.get(action, 0)
    if points == 0:
        return

    progress.points += points
    level, _, _ = compute_level(progress.points)
    progress.level = level
    db.commit()

    # Check for level badges
    if level >= 5:
        add_badge(progress, "level_5", db)
    if level >= 10:
        add_badge(progress, "level_10", db)


@router.get("/stats", response_model=UserProgressOut)
def get_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return the current user's gamification stats."""
    progress = get_or_create_progress(current_user.id, db)

    # Check profile completion
    profile_fields = [current_user.full_name, current_user.education_level, current_user.state, current_user.category, current_user.income_level]
    is_complete = all(f and str(f).strip() for f in profile_fields)
    if is_complete and not progress.profile_completed:
        progress.profile_completed = True
        award_points(current_user.id, "profile_complete", db)
        add_badge(progress, "profile_complete", db)
        db.commit()
        db.refresh(progress)

    # Check bookmark badges
    bookmark_count = db.query(Bookmark).filter(Bookmark.user_id == current_user.id).count()
    if bookmark_count >= 1:
        add_badge(progress, "first_bookmark", db)
    if bookmark_count >= 5:
        add_badge(progress, "five_bookmarks", db)

    badges = json.loads(progress.badges or "[]")
    level, next_level_points, progress_percent = compute_level(progress.points)

    return UserProgressOut(
        points=progress.points,
        level=level,
        streak_days=progress.streak_days,
        badges=badges,
        profile_completed=progress.profile_completed,
        next_level_points=next_level_points,
        progress_percent=progress_percent,
    )


@router.get("/leaderboard", response_model=list[LeaderboardEntry])
def get_leaderboard(db: Session = Depends(get_db)):
    """Return top 10 users by gamification points."""
    top_users = (
        db.query(UserProgress, User)
        .join(User, UserProgress.user_id == User.id)
        .order_by(desc(UserProgress.points))
        .limit(10)
        .all()
    )

    return [
        LeaderboardEntry(
            rank=i + 1,
            full_name=user.full_name,
            points=progress.points,
            level=progress.level,
        )
        for i, (progress, user) in enumerate(top_users)
    ]


@router.post("/checkin")
def daily_checkin(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Record a daily login check-in for streak tracking."""
    progress = get_or_create_progress(current_user.id, db)
    today = date.today()

    if progress.last_login_date == today:
        return {"message": "Already checked in today", "streak": progress.streak_days}

    if progress.last_login_date == today - timedelta(days=1):
        progress.streak_days += 1
    else:
        progress.streak_days = 1

    progress.last_login_date = today
    db.commit()

    # Award streak points
    award_points(current_user.id, "login_streak", db)

    # Add first_login badge
    add_badge(progress, "first_login", db)

    # Streak badges
    if progress.streak_days >= 3:
        add_badge(progress, "streak_3", db)
    if progress.streak_days >= 7:
        add_badge(progress, "streak_7", db)
    if progress.streak_days >= 30:
        add_badge(progress, "streak_30", db)

    db.refresh(progress)
    return {"message": "Checked in!", "streak": progress.streak_days, "points_earned": POINTS_TABLE["login_streak"]}
