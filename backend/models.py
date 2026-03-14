"""
SQLAlchemy ORM models for the Scholarship Finder Portal.
Entities: User, Scholarship, Bookmark, Reminder, AdminLog
"""

from sqlalchemy import Column, Integer, String, Text, Float, Date, DateTime, ForeignKey, UniqueConstraint, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class User(Base):
    """Registered user — student or admin."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    category = Column(String(100), default="")
    income_level = Column(String(100), default="")
    education_level = Column(String(100), default="")
    gender = Column(String(20), default="")
    state = Column(String(100), default="")
    role = Column(String(20), default="user")  # "user" or "admin"
    is_email_verified = Column(Boolean, default=True)
    email_verification_token = Column(String(255), nullable=True)
    sats_id = Column(String(50), unique=True, index=True, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    bookmarks = relationship("Bookmark", back_populates="user", cascade="all, delete-orphan")
    reminders = relationship("Reminder", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")


class Scholarship(Base):
    """Scholarship record managed by admins."""
    __tablename__ = "scholarships"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(300), nullable=False)
    provider = Column(String(200), nullable=False)
    description = Column(Text, default="")
    eligibility_category = Column(String(100), default="")
    eligibility_income_limit = Column(Float, default=0)
    amount = Column(Float, default=0)
    education_level = Column(String(100), default="")
    state = Column(String(100), default="All India")
    deadline = Column(Date, nullable=True)
    benefits = Column(Text, default="")
    required_documents = Column(Text, default="")
    official_link = Column(String(500), default="")
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    bookmarks = relationship("Bookmark", back_populates="scholarship", cascade="all, delete-orphan")
    reminders = relationship("Reminder", back_populates="scholarship", cascade="all, delete-orphan")


class Bookmark(Base):
    """User ↔ Scholarship bookmark."""
    __tablename__ = "bookmarks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    scholarship_id = Column(Integer, ForeignKey("scholarships.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="bookmarks")
    scholarship = relationship("Scholarship", back_populates="bookmarks")

    __table_args__ = (
        UniqueConstraint("user_id", "scholarship_id", name="uq_user_scholarship"),
    )


class Reminder(Base):
    """Deadline reminder for a user + scholarship pair."""
    __tablename__ = "reminders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    scholarship_id = Column(Integer, ForeignKey("scholarships.id"), nullable=False)
    reminder_type = Column(String(50), default="in_app")
    reminder_date = Column(Date, nullable=True)
    status = Column(String(30), default="pending")

    user = relationship("User", back_populates="reminders")
    scholarship = relationship("Scholarship", back_populates="reminders")


class AdminLog(Base):
    """Audit log for admin actions."""
    __tablename__ = "admin_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action_type = Column(String(50), nullable=False)
    target_entity = Column(String(100), default="")
    details = Column(Text, default="")
    timestamp = Column(DateTime, server_default=func.now())


class Notification(Base):
    """User notifications."""
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info")  # "deadline", "update", "info"
    is_read = Column(Boolean, default=False)  # False: unread, True: read
    link = Column(String(500), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="notifications")


class UserProgress(Base):
    """Gamification progress for a user — points, level, streak, badges."""
    __tablename__ = "user_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    points = Column(Integer, default=0)
    level = Column(Integer, default=1)
    streak_days = Column(Integer, default=0)
    last_login_date = Column(Date, nullable=True)
    badges = Column(Text, default="[]")  # JSON array of badge slugs
    profile_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user = relationship("User", backref="progress")


class AnalyticsEvent(Base):
    """Tracks user actions for analytics dashboard."""
    __tablename__ = "analytics_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    event_type = Column(String(50), nullable=False)  # "login", "bookmark", "search", "profile_update", "apply_click"
    event_data = Column(Text, default="{}")  # JSON string for extra data
    timestamp = Column(DateTime, server_default=func.now())
