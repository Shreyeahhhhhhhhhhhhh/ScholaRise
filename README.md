# ScholaRise Portal

ScholaRise is a powerful Scholarship Applicant Tracking System (SATS) designed to help students discover and manage scholarships tailored to their needs.

## 🚀 Getting Started

### Prerequisites
- **Python 3.8+**
- **Node.js 18+**

### Easy Start (Windows)
Simply run the included batch file from the root directory:
```bash
.\start_portal.bat
```
This will automatically launch both the backend API and the frontend dashboard in separate terminal windows.

---

### Manual Start

#### 1. Backend API (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```
- **API URL**: `http://localhost:8000`
- **Interactive Documentation**: `http://localhost:8000/docs`

#### 2. Frontend Application (Next.js)
```bash
cd frontend
npm install
npm run dev
```
- **Dashboard URL**: `http://localhost:3000`

---

## ✨ Key Features

- **SATS ID Tracking**: Every registered student receives a unique identification ID (e.g., `SATS-AB12XY34`) for secure tracking across application stages.
- **Smart Filtering**: Filter scholarships by state, categories (OBC, SC, ST, EWS), and family income levels.
- **Deadline Urgency**: Real-time indicators for "Closing Soon" and "Ending Today" scholarships.
- **Admin Command Center**: Authorities can manage users, update scholarship data, and search for applicants by their tracking ID.

## 🧪 Admin Credentials
For testing purposes, you can access the admin dashboard with:
- **Email**: `admin@scholarfinder.com`
- **Password**: `admin123`

---
*Created for CodeFiesta 6.0.*
