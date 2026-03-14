"""
ScholaRise Portal — FastAPI Application Entry Point.
"""

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from routers import auth_router, user_router, scholarship_router, bookmark_router, admin_router, notification_router, recommendation_router, gamification_router, analytics_router, autoapply_router, reminder_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ScholaRise Portal API",
    description="Backend API for ScholaRise Portal — CodeFiesta 6.0",
    version="1.0.0",
)

# CORS — allow Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(auth_router.router)
app.include_router(user_router.router)
app.include_router(scholarship_router.router)
app.include_router(bookmark_router.router)
app.include_router(notification_router.router)
app.include_router(admin_router.router)
app.include_router(recommendation_router.router)
app.include_router(gamification_router.router)
app.include_router(analytics_router.router)
app.include_router(autoapply_router.router)
app.include_router(reminder_router.router)


@app.get("/")
def root():
    """Health check endpoint."""
    return {"status": "ok", "message": "ScholaRise Portal API is running"}
