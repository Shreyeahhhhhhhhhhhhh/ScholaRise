"""
Seed# seed.py — Pre-load ScholaRise with real Indian Scholarships.
 data and an admin user.
Run: python seed.py
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from datetime import date
from database import engine, SessionLocal, Base
from models import User, Scholarship
from auth import hash_password

# Create all tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# ── Create admin user ────────────────────────────────
admin_exists = db.query(User).filter(User.email == "admin@scholarfinder.com").first()
if not admin_exists:
    admin = User(
        full_name="Admin User",
        email="admin@scholarfinder.com",
        password_hash=hash_password("admin123"),
        role="admin",
        category="",
        income_level="",
        education_level="",
        gender="",
        state="",
    )
    db.add(admin)
    print("[OK] Admin user created (admin@scholarfinder.com / admin123)")

# ── Create demo student ──────────────────────────────
student_exists = db.query(User).filter(User.email == "student@example.com").first()
if not student_exists:
    student = User(
        full_name="Priya Sharma",
        email="student@example.com",
        password_hash=hash_password("student123"),
        role="user",
        category="OBC",
        income_level="Under 2.5 Lakh",
        education_level="Undergraduate",
        gender="Female",
        state="Rajasthan",
    )
    db.add(student)
    print("[OK] Demo student created (student@example.com / student123)")


# ── Seed scholarships ────────────────────────────────
scholarships_data = [
    {
        "title": "PM Vidyalakshmi Scholarship",
        "provider": "Government of India",
        "description": "A centralized portal for students to access and apply for multiple scholarships offered by the Government of India. Covers tuition fees and provides monthly stipends for meritorious students from economically weaker sections.",
        "eligibility_category": "General, SC, ST, OBC, EWS",
        "eligibility_income_limit": 800000,
        "amount": 120000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "All India",
        "deadline": date(2026, 6, 30),
        "benefits": "Full tuition fee waiver, monthly stipend of ₹5,000–₹10,000, book allowance",
        "required_documents": "Aadhaar Card, Income Certificate, Mark Sheets, Bank Passbook, Caste Certificate (if applicable)",
        "official_link": "https://www.vidyalakshmi.co.in/",
        "is_verified": True,
    },
    {
        "title": "National Scholarship Portal (NSP) — Post Matric Scholarship",
        "provider": "Ministry of Social Justice and Empowerment",
        "description": "Post-matric scholarship for students belonging to SC, ST, and OBC communities pursuing higher education. Aims to provide financial support to reduce dropout rates.",
        "eligibility_category": "SC, ST, OBC",
        "eligibility_income_limit": 250000,
        "amount": 25000,
        "education_level": "Post Matric (Class 11 onwards)",
        "state": "All India",
        "deadline": date(2026, 5, 15),
        "benefits": "Tuition fees, maintenance allowance, book allowance, disability allowance",
        "required_documents": "Aadhaar Card, Caste Certificate, Income Certificate, Previous Year Marksheet, Bank Account Details",
        "official_link": "https://scholarships.gov.in/",
        "is_verified": True,
    },
    {
        "title": "INSpiRE Scholarship (She)",
        "provider": "Department of Science & Technology, Govt. of India",
        "description": "Scholarship for Higher Education (SHE) component of INSPIRE scheme for meritorious students pursuing natural and basic science courses at BSc and MSc levels.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 0,
        "amount": 80000,
        "education_level": "Undergraduate, Postgraduate (Science)",
        "state": "All India",
        "deadline": date(2026, 4, 30),
        "benefits": "₹80,000 per annum scholarship, summer research project mentorship",
        "required_documents": "Class 12 Marksheet, JEE/NEET Rank Card, College Admission Proof, Aadhaar Card",
        "official_link": "https://www.online-inspire.gov.in/",
    },
    {
        "title": "Pragati Scholarship for Girls",
        "provider": "AICTE (All India Council for Technical Education)",
        "description": "Financial assistance to girl students admitted to AICTE approved degree or diploma programs. Encourages women in technical education.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 800000,
        "amount": 50000,
        "education_level": "Diploma, Undergraduate (Technical)",
        "state": "All India",
        "deadline": date(2026, 5, 31),
        "benefits": "₹50,000 per annum (up to 4 years), incidental charges of ₹2,000 per annum",
        "required_documents": "Aadhaar Card, Income Certificate, Admission Letter, Anti-ragging affidavit, Bank Details",
        "official_link": "https://www.aicte-india.org/",
    },
    {
        "title": "Begum Hazrat Mahal National Scholarship",
        "provider": "Maulana Azad Education Foundation (MAEF)",
        "description": "Scholarship for meritorious girls belonging to minority communities studying in classes 9 to 12. Promotes education among minority girls.",
        "eligibility_category": "Minority",
        "eligibility_income_limit": 200000,
        "amount": 6000,
        "education_level": "Secondary, Senior Secondary",
        "state": "All India",
        "deadline": date(2026, 9, 30),
        "benefits": "₹5,000 for Class 9 & 10, ₹6,000 for Class 11 & 12",
        "required_documents": "Minority Community Certificate, Income Certificate, Marksheet, School Verification, Bank Details",
        "official_link": "https://bhmnsmaef.org/",
    },
    {
        "title": "Central Sector Scheme of Scholarship",
        "provider": "Ministry of Education, Government of India",
        "description": "Merit-based scholarship for students from low-income families who have passed Class 12 from recognized boards and are pursuing higher education at recognized institutions.",
        "eligibility_category": "General, SC, ST, OBC, EWS",
        "eligibility_income_limit": 450000,
        "amount": 20000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "All India",
        "deadline": date(2026, 7, 31),
        "benefits": "₹10,000 per annum (UG years 1–3), ₹20,000 per annum (PG years 4–5)",
        "required_documents": "Class 12 Marksheet, Income Certificate, Aadhaar, Bank Account, College Admission Letter",
        "official_link": "https://scholarships.gov.in/",
    },
    {
        "title": "ONGC Scholarship for SC/ST Students",
        "provider": "Oil and Natural Gas Corporation (ONGC)",
        "description": "ONGC Foundation scholarship for SC/ST students pursuing professional courses such as engineering, medical, MBA, and other graduate programs.",
        "eligibility_category": "SC, ST",
        "eligibility_income_limit": 200000,
        "amount": 48000,
        "education_level": "Undergraduate (Professional Courses)",
        "state": "All India",
        "deadline": date(2026, 5, 31),
        "benefits": "₹48,000 per annum for professional courses, ₹24,000 for graduate courses",
        "required_documents": "Caste Certificate, Income Certificate, Admission Proof, Previous Marksheets, Aadhaar",
        "official_link": "https://ongcscholar.org/",
    },
    {
        "title": "Tata Trusts Scholarship",
        "provider": "Tata Trusts",
        "description": "Need-based scholarship for Indian students pursuing undergraduate and postgraduate studies in select institutions. Focused on students from low-income families.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 600000,
        "amount": 75000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "All India",
        "deadline": date(2026, 8, 15),
        "benefits": "75% of tuition and living expenses covered, mentorship program",
        "required_documents": "Income Proof, Academic Records, Admission Letter, Aadhaar, Recommendation Letters",
        "official_link": "https://www.tatatrusts.org/",
    },
    {
        "title": "Sitaram Jindal Foundation Scholarship",
        "provider": "Sitaram Jindal Foundation",
        "description": "Financial assistance for meritorious students from economically weaker backgrounds to pursue studies from Class 9 to postgraduate level.",
        "eligibility_category": "General, SC, ST, OBC, EWS",
        "eligibility_income_limit": 250000,
        "amount": 60000,
        "education_level": "Secondary, Senior Secondary, Undergraduate, Postgraduate",
        "state": "All India",
        "deadline": date(2026, 6, 15),
        "benefits": "₹1,500–₹6,000 per month depending on course level",
        "required_documents": "Marksheet, Income Certificate, Aadhaar, BPL Certificate, College ID",
        "official_link": "https://www.sitaramjindalfoundation.org/",
    },
    {
        "title": "HDFC Bank Parivartan ECS Scholarship",
        "provider": "HDFC Bank",
        "description": "Supports students from disadvantaged communities pursuing education from school level to postgraduate level. Covers tuition and hostel expenses.",
        "eligibility_category": "General, SC, ST, OBC, EWS, Minority",
        "eligibility_income_limit": 800000,
        "amount": 75000,
        "education_level": "School, Undergraduate, Postgraduate, Professional",
        "state": "All India",
        "deadline": date(2026, 7, 15),
        "benefits": "Up to ₹75,000 per annum based on course and need",
        "required_documents": "Aadhaar, Income Certificate, Previous Marksheets, Fee Receipt, Bank Details",
        "official_link": "https://www.hdfcbank.com/",
    },
    {
        "title": "Rajasthan Chief Minister Higher Education Scholarship",
        "provider": "Government of Rajasthan",
        "description": "Scholarship for Rajasthan domicile students from economically weaker families who have scored well in Class 12 and are pursuing higher education.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 250000,
        "amount": 5000,
        "education_level": "Undergraduate",
        "state": "Rajasthan",
        "deadline": date(2026, 4, 30),
        "benefits": "₹5,000 per annum for 5 years (minimum)",
        "required_documents": "Domicile Certificate, BPL Card, Marksheets, Bhamashah/Jan Aadhaar, Bank Details",
        "official_link": "https://hte.rajasthan.gov.in/",
    },
    {
        "title": "Karnataka Vidyasiri Scholarship",
        "provider": "Government of Karnataka",
        "description": "Post-matric scholarship for SC, ST, OBC, and minority students domiciled in Karnataka pursuing higher education in recognized institutions.",
        "eligibility_category": "SC, ST, OBC, Minority",
        "eligibility_income_limit": 250000,
        "amount": 15000,
        "education_level": "Post Matric to Postgraduate",
        "state": "Karnataka",
        "deadline": date(2026, 5, 15),
        "benefits": "Tuition fees reimbursement, maintenance allowance for hostelers",
        "required_documents": "Caste/Income Certificate, SSLC/PUC Marks Card, Aadhaar, Bank Details, College Admission",
        "official_link": "https://sw.kar.nic.in/",
    },
    {
        "title": "Maharashtra Rajarshi Chhatrapati Shahu Maharaj Scholarship",
        "provider": "Government of Maharashtra",
        "description": "Fee reimbursement scholarship for economically backward class students from Maharashtra pursuing professional and non-professional courses.",
        "eligibility_category": "EWS, OBC",
        "eligibility_income_limit": 800000,
        "amount": 40000,
        "education_level": "Undergraduate, Postgraduate (Professional & Non-Professional)",
        "state": "Maharashtra",
        "deadline": date(2026, 6, 30),
        "benefits": "50% tuition fee reimbursement, exam fees covered",
        "required_documents": "Domicile Certificate, Caste Certificate, Income Certificate, Marksheets, Non-Creamy Layer Certificate",
        "official_link": "https://mahadbt.maharashtra.gov.in/",
    },
    {
        "title": "Ishan Uday Scholarship for North-Eastern Students",
        "provider": "University Grants Commission (UGC)",
        "description": "Special scholarship for students from North-Eastern states pursuing higher education to promote educational development in the region.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 450000,
        "amount": 64800,
        "education_level": "Undergraduate",
        "state": "North-Eastern States",
        "deadline": date(2026, 8, 31),
        "benefits": "₹5,400 per month for professional courses, ₹3,800 for general courses",
        "required_documents": "Domicile Certificate of NE State, Marksheets, Admission Letter, Income Certificate, Aadhaar",
        "official_link": "https://ishanudayugc.in/",
    },
    {
        "title": "Indira Gandhi Single Girl Child Scholarship",
        "provider": "University Grants Commission (UGC)",
        "description": "Scholarship for single girl children pursuing postgraduate education in non-professional courses at recognized universities.",
        "eligibility_category": "General (Single Girl Child)",
        "eligibility_income_limit": 0,
        "amount": 36200,
        "education_level": "Postgraduate",
        "state": "All India",
        "deadline": date(2026, 9, 15),
        "benefits": "₹36,200 per annum for 2 years",
        "required_documents": "Affidavit (Single Girl Child), PG Admission Proof, UG Marksheet, Aadhaar, Bank Details",
        "official_link": "https://scholarships.gov.in/",
    },
    {
        "title": "Post Matric Scholarship for Minorities",
        "provider": "Ministry of Minority Affairs",
        "description": "Scholarship for students belonging to minority communities pursuing higher education from class 11 to Ph.D.",
        "eligibility_category": "Minority",
        "eligibility_income_limit": 200000,
        "amount": 30000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "All India",
        "deadline": date(2026, 10, 31),
        "benefits": "Admission and tuition fee, Maintenance allowance",
        "required_documents": "Income certificate, Minority certificate, Aadhaar, Bank details",
        "official_link": "https://scholarships.gov.in/",
    },
    {
        "title": "Swami Vivekananda Merit Cum Means Scholarship",
        "provider": "Government of West Bengal",
        "description": "Assists meritorious students from economically backward families in West Bengal.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 250000,
        "amount": 12000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "West Bengal",
        "deadline": date(2026, 12, 15),
        "benefits": "₹1,000 to ₹8,000 per month based on the course.",
        "required_documents": "Domicile, Income certificate, Marksheet, Aadhaar",
        "official_link": "https://svmcm.wbhed.gov.in/",
    },
    {
        "title": "Chief Minister's Scholarship Scheme (Assam)",
        "provider": "Government of Assam",
        "description": "Financial assistance to meritorious students of Assam who secured high marks.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 0,
        "amount": 10000,
        "education_level": "Undergraduate",
        "state": "Assam",
        "deadline": date(2026, 8, 30),
        "benefits": "One-time financial assistance",
        "required_documents": "Domicile, Marksheet, Bank details",
        "official_link": "https://directorateofhighereducation.assam.gov.in/",
    },
    {
        "title": "Kerala State Higher Education Council Scholarship",
        "provider": "Government of Kerala",
        "description": "Scholarship for first-year degree students in Science, Humanities, Social Sciences, and Business Studies in Kerala.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 0,
        "amount": 24000,
        "education_level": "Undergraduate",
        "state": "Kerala",
        "deadline": date(2026, 10, 15),
        "benefits": "₹12,000 to ₹60,000 distributed over the course duration.",
        "required_documents": "Marksheet, Domicile certificate",
        "official_link": "https://kshec.kerala.gov.in/",
    },
    {
        "title": "State Scholarship Portal (SSP) — Post-Matric",
        "provider": "Government of Karnataka",
        "description": "A unified platform for Karnataka students to apply for various post-matric scholarships offered by state departments. Aimed at SC, ST, OBC, and minority students.",
        "eligibility_category": "SC, ST, OBC, Minority",
        "eligibility_income_limit": 250000,
        "amount": 20000,
        "education_level": "Post Matric (Class 11 to Ph.D.)",
        "state": "Karnataka",
        "deadline": date(2026, 3, 31),
        "benefits": "Tuition fee reimbursement, maintenance allowance, and hostel fees support.",
        "required_documents": "Aadhaar, Caste Certificate, Income Certificate, SSLC/PUC Marks Card, College Fee Receipt",
        "official_link": "https://ssp.postmatric.karnataka.gov.in/",
    },
    {
        "title": "MGR Merit Scholarship Scheme",
        "provider": "Government of Tamil Nadu",
        "description": "Merit-based scholarship for students from economically weaker sections in Tamil Nadu pursuing professional and non-professional higher education.",
        "eligibility_category": "General, SC, ST, OBC",
        "eligibility_income_limit": 200000,
        "amount": 15000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "Tamil Nadu",
        "deadline": date(2026, 4, 15),
        "benefits": "Annual grant of ₹10,000 to ₹25,000 based on merit and course.",
        "required_documents": "Domicile, Marksheets, Income Certificate, Community Certificate",
        "official_link": "https://www.tn.gov.in/scholarships",
    },
    {
        "title": "CM Merit-cum-Means (Telangana)",
        "provider": "Government of Telangana",
        "description": "Scholarship for meritorious students from minority communities and EWS families in Telangana for higher education studies.",
        "eligibility_category": "Minority, EWS",
        "eligibility_income_limit": 150000,
        "amount": 12000,
        "education_level": "Undergraduate",
        "state": "Telangana",
        "deadline": date(2026, 5, 10),
        "benefits": "Reimbursement of tuition fees and a monthly maintenance stipend.",
        "required_documents": "Meeseeva Income/Caste Certificates, Domicile, Marksheets",
        "official_link": "https://telangana.gov.in/",
    },
    {
        "title": "e-Kalyan Post Matric Scholarship",
        "provider": "Government of Jharkhand",
        "description": "Post-matric scholarship for SC, ST, and Backward Class (BC) students of Jharkhand state pursuing higher education.",
        "eligibility_category": "SC, ST, OBC",
        "eligibility_income_limit": 250000,
        "amount": 20000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "Jharkhand",
        "deadline": date(2026, 9, 20),
        "benefits": "Tuition fee and maintenance allowance",
        "required_documents": "Caste certificate, Income certificate, Domicile, Marksheets",
        "official_link": "https://ekalyan.cgg.gov.in/",
    },
    {
        "title": "Dr. Ambedkar Post Matric Scholarship (Punjab)",
        "provider": "Government of Punjab",
        "description": "Financial assistance to SC students for pursuing post-matriculation courses. Covers tuition fees and maintenance allowance.",
        "eligibility_category": "SC",
        "eligibility_income_limit": 250000,
        "amount": 30000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "Punjab",
        "deadline": date(2026, 11, 30),
        "benefits": "Full fee waiver and monthly stipend.",
        "required_documents": "Caste certificate, Income certificate, Domicile, Marksheets",
        "official_link": "https://scholarships.punjab.gov.in/",
    },
    {
        "title": "Post Matric Scholarship (Haryana)",
        "provider": "Government of Haryana",
        "description": "Scholarship for SC/BC students of Haryana pursuing higher education in various disciplines.",
        "eligibility_category": "SC, OBC",
        "eligibility_income_limit": 250000,
        "amount": 25000,
        "education_level": "Undergraduate, Postgraduate",
        "state": "Haryana",
        "deadline": date(2026, 12, 10),
        "benefits": "Maintenance allowance and fee reimbursement.",
        "required_documents": "Caste certificate, PPP (Parivar Pehchan Patra), Domicile, Marksheets",
        "official_link": "https://harchhatravratti.highereduhry.ac.in/",
    }
]

# Update/Insert scholarships
added_count = 0
updated_count = 0
for data in scholarships_data:
    exists = db.query(Scholarship).filter(Scholarship.title == data["title"]).first()
    if not exists:
        db.add(Scholarship(**data))
        added_count += 1
    else:
        # Update existing fields
        for key, value in data.items():
            setattr(exists, key, value)
        updated_count += 1

db.commit()
db.close()
if added_count > 0:
    print(f"[OK] Seeded {added_count} new scholarships")
if updated_count > 0:
    print(f"[OK] Updated {updated_count} scholarships")
print("[SUCCESS] Database seeding complete!")
