# Hostel Management System (HMS) - Product Requirements Document

## Original Problem Statement
Build a full-stack Hostel Management System with modules for:
1. Automated Student Onboarding & Credential Generation (Gmail SMTP)
2. Admin Dashboard & Room/Fee/Attendance/Leave Management
3. Enhanced Attendance System (Live, Historical, Student views)
4. Dedicated Student Panel (Profile, Mess Menu, Self-Attendance, Leave application)
5. Payment & Leave Management module (Registration Date as monthly Due Date with Red/Yellow/Green status)

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Shadcn UI, Phosphor Icons, Recharts
- **Backend**: FastAPI, Motor (Async MongoDB), JWT Auth, Python smtplib
- **Database**: MongoDB (environment constraint - user originally requested MySQL)

## Architecture
```
/app/
├── backend/
│   ├── server.py              # Monolithic FastAPI (all routes, models, auth, SMTP)
│   ├── requirements.txt
│   ├── tests/test_payments.py
│   └── .env                   # JWT_SECRET, MONGO_URL, EMAIL_APP_PASSWORD
├── frontend/
│   ├── src/
│   │   ├── App.js             # All routes (admin + student)
│   │   ├── lib/api.js         # Axios API layer
│   │   ├── context/AuthContext.js
│   │   ├── components/Layout.js        # Admin sidebar
│   │   ├── components/StudentLayout.js # Student sidebar
│   │   ├── pages/             # Admin pages
│   │   │   ├── Dashboard.js, Students.js, Rooms.js, Fees.js
│   │   │   ├── Attendance.js, MessMenu.js, Leaves.js, Buildings.js
│   │   │   └── PaymentDashboard.js
│   │   └── pages/student/     # Student pages
│   │       ├── StudentProfile.js, StudentMessMenu.js
│   │       ├── StudentAttendance.js, StudentLeaves.js
│   │       └── StudentPayments.js
│   └── .env                   # REACT_APP_BACKEND_URL
```

## Completed Features (as of March 23, 2026)

### Phase 1: Core HMS MVP
- JWT authentication with admin/student roles
- CRUD for Students, Rooms, Buildings, Floors, Fees
- Dashboard with stats overview
- Admin sidebar navigation

### Phase 2: Enhanced Attendance
- Daily attendance view with toggle per student
- Bulk attendance update
- Monthly calendar view per student
- Attendance reports with stats

### Phase 3: Student Onboarding & Dashboard
- Automated credential generation (email=login, mobile=password)
- Gmail SMTP welcome emails with credentials
- Force password change on first login
- Student Portal: Profile, Mess Menu (read-only), Self-Attendance, Leave Application

### Phase 4: Payment & Leave Management (COMPLETED)
- Admin Payment Dashboard (`/payments`) with:
  - Summary cards: Total Students, Overdue (Red), Upcoming (Yellow), Paid (Green), Collected
  - Collection rate progress bar
  - Student table with color-coded status badges
  - Search by name/email, filter by status
  - Record Payment modal (student, month, year, amount, method)
  - Student payment history drill-down modal
  - Archive view with year/month filter
- Student Payments page (`/student/payments`) with:
  - Payment countdown card showing days remaining/overdue
  - Monthly Fee, Due Day, Next Due Date, Total Paid info cards
  - Payment history table
- Backend payment logic based on registration date as monthly due day

## Credentials
- **Admin**: admin@hms.com / admin123
- **Student**: rahul@student.com / student123

## Key API Endpoints
- POST `/api/auth/login` - Authentication
- GET/POST `/api/students` - Student CRUD
- POST `/api/attendance/toggle` - Toggle attendance
- GET `/api/payments/dashboard` - Admin payment overview
- POST `/api/payments/record` - Record monthly payment
- GET `/api/student/payments` - Student payment countdown view
- GET `/api/payments/student/{id}/history` - Payment history drill-down
- GET `/api/payments/archive` - Archived payment records

## Upcoming Tasks (P1)
- Export functionality (PDF/Excel attendance reports)
- Real-time notifications for leave approval
- Payment receipt download

## Future/Backlog Tasks (P2)
- Geofence/WiFi validation for self-attendance
- Real biometric device sync (ZKTeco/eSSL)
- Attendance notifications for absent students (WhatsApp integration)

## Refactoring Notes
- `server.py` is 1800+ lines - consider splitting into route modules as app grows
