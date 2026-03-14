"""
Pydantic schemas for request validation and response serialization.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import date, datetime


# ── Auth ─────────────────────────────────────────────
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=6)
    category: Optional[str] = ""
    income_level: Optional[str] = ""
    education_level: Optional[str] = ""
    gender: Optional[str] = ""
    state: Optional[str] = ""


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    full_name: str
    role: str
    is_email_verified: bool = False
    sats_id: Optional[str] = None


# ── User Profile ─────────────────────────────────────
class UserProfile(BaseModel):
    id: int
    full_name: str
    email: str
    category: Optional[str] = None
    income_level: Optional[str] = None
    education_level: Optional[str] = None
    gender: Optional[str] = None
    state: Optional[str] = None
    role: str
    is_email_verified: bool = False
    sats_id: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    category: Optional[str] = None
    income_level: Optional[str] = None
    education_level: Optional[str] = None
    gender: Optional[str] = None
    state: Optional[str] = None


# ── Scholarship ──────────────────────────────────────
class ScholarshipCreate(BaseModel):
    title: str = Field(..., min_length=3)
    provider: str = Field(..., min_length=2)
    description: Optional[str] = ""
    eligibility_category: Optional[str] = ""
    eligibility_income_limit: Optional[float] = 0
    amount: Optional[float] = 0
    education_level: Optional[str] = ""
    state: Optional[str] = "All India"
    deadline: Optional[date] = None
    benefits: Optional[str] = ""
    required_documents: Optional[str] = ""
    official_link: Optional[str] = ""
    is_verified: Optional[bool] = False


class ScholarshipUpdate(BaseModel):
    title: Optional[str] = None
    provider: Optional[str] = None
    description: Optional[str] = None
    eligibility_category: Optional[str] = None
    eligibility_income_limit: Optional[float] = None
    amount: Optional[float] = None
    education_level: Optional[str] = None
    state: Optional[str] = None
    deadline: Optional[date] = None
    benefits: Optional[str] = None
    required_documents: Optional[str] = None
    official_link: Optional[str] = None
    is_verified: Optional[bool] = None


class ScholarshipOut(BaseModel):
    id: int
    title: str
    provider: str
    description: str
    eligibility_category: str
    eligibility_income_limit: float
    amount: float = 0
    education_level: str
    state: str
    deadline: Optional[date] = None
    benefits: str
    required_documents: str
    official_link: str
    is_verified: bool = False
    created_at: Optional[datetime] = None
    is_bookmarked: Optional[bool] = False

    class Config:
        from_attributes = True


# ── Bookmark ─────────────────────────────────────────
class BookmarkCreate(BaseModel):
    scholarship_id: int


class BookmarkOut(BaseModel):
    id: int
    scholarship_id: int
    scholarship: Optional[ScholarshipOut] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Notification ─────────────────────────────────────
class NotificationOut(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    type: str
    is_read: bool
    link: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationUpdate(BaseModel):
    is_read: Optional[bool] = None


# ── Recommendations ──────────────────────────────────
class RecommendationOut(BaseModel):
    scholarship: ScholarshipOut
    match_score: int  # 0-100
    match_reasons: list[str]


class EligibilityResult(BaseModel):
    criteria: str
    passed: bool
    reason: str


class EligibilityCheckOut(BaseModel):
    scholarship_id: int
    scholarship_title: str
    overall_eligible: bool
    results: list[EligibilityResult]


# ── Gamification ─────────────────────────────────────
class UserProgressOut(BaseModel):
    points: int
    level: int
    streak_days: int
    badges: list[str]
    profile_completed: bool
    next_level_points: int
    progress_percent: int

    class Config:
        from_attributes = True


class LeaderboardEntry(BaseModel):
    rank: int
    full_name: str
    points: int
    level: int


# ── Analytics ────────────────────────────────────────
class AnalyticsEventCreate(BaseModel):
    event_type: str
    event_data: Optional[str] = "{}"


class AnalyticsSummaryOut(BaseModel):
    total_users: int
    total_scholarships: int
    total_bookmarks: int
    daily_active_users: int
    popular_scholarships: list[dict]
    recent_events: list[dict]
    events_by_type: dict


# ── Auto-Apply ───────────────────────────────────────
class AutoApplyPrefillOut(BaseModel):
    scholarship_title: str
    official_link: str
    prefill_data: dict

# ── Reminders ────────────────────────────────────────
class ReminderCreate(BaseModel):
    scholarship_id: int
    reminder_date: date

class ReminderOut(BaseModel):
    id: int
    user_id: int
    scholarship_id: int
    reminder_date: date
    status: str
    scholarship: Optional[ScholarshipOut] = None

    class Config:
        from_attributes = True
