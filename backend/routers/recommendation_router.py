"""
Recommendation router — AI-powered scholarship matching based on user profile.
"""

import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Scholarship, Bookmark, User
from schemas import RecommendationOut, ScholarshipOut, EligibilityCheckOut, EligibilityResult
from auth import get_current_user

router = APIRouter(prefix="/api", tags=["recommendations"])


def compute_match_score(user: User, scholarship: Scholarship) -> tuple[int, list[str]]:
    """Score a scholarship against user profile (0-100) and return reasons."""
    score = 0
    reasons = []

    # Category match (30 points)
    if user.category and scholarship.eligibility_category:
        user_cat = user.category.lower()
        schol_cat = scholarship.eligibility_category.lower()
        if user_cat in schol_cat or schol_cat in ("all", "general", ""):
            score += 30
            reasons.append(f"Category match: {scholarship.eligibility_category}")
        elif "all" in schol_cat or "general" in schol_cat:
            score += 20
            reasons.append("Open to all categories")
    else:
        score += 10  # Partial credit if no data

    # Education level match (25 points)
    if user.education_level and scholarship.education_level:
        user_edu = user.education_level.lower()
        schol_edu = scholarship.education_level.lower()
        if user_edu in schol_edu or schol_edu in ("all", ""):
            score += 25
            reasons.append(f"Education level match: {scholarship.education_level}")
    else:
        score += 8

    # State match (20 points)
    if scholarship.state:
        schol_state = scholarship.state.lower()
        if "all india" in schol_state:
            score += 20
            reasons.append("Available across India")
        elif user.state and user.state.lower() in schol_state:
            score += 20
            reasons.append(f"Available in your state: {user.state}")
    else:
        score += 10

    # Income eligibility (15 points)
    if scholarship.eligibility_income_limit and scholarship.eligibility_income_limit > 0:
        if user.income_level:
            try:
                user_income = float(user.income_level.replace(",", "").replace(" ", ""))
                if user_income <= scholarship.eligibility_income_limit:
                    score += 15
                    reasons.append(f"Within income limit: ₹{scholarship.eligibility_income_limit:,.0f}")
            except (ValueError, AttributeError):
                score += 5
        else:
            score += 5
    else:
        score += 15  # No income restriction
        reasons.append("No income restriction")

    # Gender match (10 points)
    if user.gender:
        desc = (scholarship.description or "").lower()
        title = (scholarship.title or "").lower()
        user_gender = user.gender.lower()
        if user_gender == "female" and ("women" in desc or "girl" in desc or "women" in title or "girl" in title):
            score += 10
            reasons.append("Designed for women applicants")
        elif "women" not in desc and "girl" not in desc:
            score += 10  # Gender-neutral
    else:
        score += 5

    return min(score, 100), reasons


@router.get("/recommendations", response_model=list[RecommendationOut])
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return scholarships ranked by match score against user's profile."""
    scholarships = db.query(Scholarship).all()

    bookmarked_ids = {
        b.scholarship_id
        for b in db.query(Bookmark.scholarship_id).filter(Bookmark.user_id == current_user.id).all()
    }

    scored = []
    for s in scholarships:
        match_score, reasons = compute_match_score(current_user, s)
        out = ScholarshipOut.model_validate(s)
        out.is_bookmarked = s.id in bookmarked_ids
        scored.append(RecommendationOut(
            scholarship=out,
            match_score=match_score,
            match_reasons=reasons,
        ))

    scored.sort(key=lambda x: x.match_score, reverse=True)
    return scored[:20]


@router.post("/eligibility-check", response_model=EligibilityCheckOut)
def check_eligibility(
    scholarship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Check whether the current user is eligible for a specific scholarship."""
    scholarship = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    results = []

    # Category check
    if scholarship.eligibility_category and scholarship.eligibility_category.lower() not in ("all", "general", ""):
        passed = bool(current_user.category and current_user.category.lower() in scholarship.eligibility_category.lower())
        results.append(EligibilityResult(
            criteria="Category",
            passed=passed,
            reason=f"Required: {scholarship.eligibility_category}. Your category: {current_user.category or 'Not set'}"
        ))

    # Education check
    if scholarship.education_level and scholarship.education_level.lower() not in ("all", ""):
        passed = bool(current_user.education_level and current_user.education_level.lower() in scholarship.education_level.lower())
        results.append(EligibilityResult(
            criteria="Education Level",
            passed=passed,
            reason=f"Required: {scholarship.education_level}. Your level: {current_user.education_level or 'Not set'}"
        ))

    # Income check
    if scholarship.eligibility_income_limit and scholarship.eligibility_income_limit > 0:
        passed = False
        user_income_str = current_user.income_level or ""
        try:
            user_income = float(user_income_str.replace(",", "").replace(" ", ""))
            passed = user_income <= scholarship.eligibility_income_limit
            reason_str = f"Max income: ₹{scholarship.eligibility_income_limit:,.0f}. Your income: ₹{user_income:,.0f}"
        except (ValueError, AttributeError):
            reason_str = f"Max income: ₹{scholarship.eligibility_income_limit:,.0f}. Your income: Not specified"
        results.append(EligibilityResult(criteria="Income Level", passed=passed, reason=reason_str))

    # State check
    if scholarship.state and "all india" not in scholarship.state.lower():
        passed = bool(current_user.state and current_user.state.lower() in scholarship.state.lower())
        results.append(EligibilityResult(
            criteria="State",
            passed=passed,
            reason=f"Required: {scholarship.state}. Your state: {current_user.state or 'Not set'}"
        ))

    overall = all(r.passed for r in results) if results else True

    return EligibilityCheckOut(
        scholarship_id=scholarship.id,
        scholarship_title=scholarship.title,
        overall_eligible=overall,
        results=results,
    )
