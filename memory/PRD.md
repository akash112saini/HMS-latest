# Hostel Management System (HMS) - PRD

## Original Problem Statement
Build a comprehensive Hostel Management System (HMS) - a web-based application for managing hostel operations including:
- Student Registration & Onboarding
- Advanced Fee Collection with electricity billing at ₹13/unit
- Room Management (buildings, floors, rooms)
- Mess Menu Management (weekly CRUD)
- Biometric Attendance Integration API
- Leave Management with WhatsApp notifications (simulated)

## Architecture
- **Frontend**: React with Shadcn UI components, TailwindCSS
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: JWT-based with admin/student roles
- **Design**: Swiss & High-Contrast with Chivo/IBM Plex Sans fonts

## User Personas
1. **Admin/Warden**: Full access to all modules, can manage students, rooms, fees, attendance
2. **Student**: Can view own profile, fees, attendance, submit leave requests
3. **Mess Manager**: Can update weekly mess menu (future role expansion)
4. **Parents**: Receive notifications (WhatsApp - simulated)

## Core Requirements (Static)
- [x] User authentication with JWT tokens
- [x] Role-based access control (admin/student)
- [x] Student CRUD operations with auto-generated credentials
- [x] Building/Floor/Room hierarchy management
- [x] Room allocation to students
- [x] Fee management (rent, mess, electricity, security deposit)
- [x] Electricity billing at ₹13/unit
- [x] Manual attendance entry
- [x] Biometric API endpoint (ready for device integration)
- [x] Weekly mess menu CRUD
- [x] Leave request submission and approval
- [x] Dashboard with stats and alerts

## What's Been Implemented (Jan 2026)

### Backend APIs
- Auth: `/api/auth/login`, `/api/auth/register`, `/api/auth/me`
- Students: Full CRUD at `/api/students`
- Buildings: Full CRUD at `/api/buildings`
- Floors: CRUD at `/api/floors`
- Rooms: CRUD + allocation at `/api/rooms`
- Fees: CRUD + electricity billing at `/api/fees`
- Attendance: CRUD + biometric endpoint at `/api/attendance`
- Mess Menu: CRUD at `/api/mess-menu`
- Leaves: CRUD + approve/reject at `/api/leaves`
- Dashboard: Stats + activities at `/api/dashboard`
- Seed data: `/api/seed`

### Frontend Pages
- Login page with demo credentials
- Dashboard with stats cards, alerts, quick actions
- Students management (list, add, edit, view, delete)
- Rooms management (grid view, allocation, building/floor filters)
- Fees management (invoices, electricity bills, payments)
- Attendance tracking (manual entry, date filter, biometric info)
- Mess Menu (weekly view, today highlight, edit per day)
- Leave Management (request, approve, reject)
- Buildings management (accordion view with floors)

### Demo Data
- 1 Admin user (admin@hms.com / admin123)
- 3 Sample students (Rahul, Priya, Amit)
- 2 Buildings (Boys & Girls Hostel, 4 floors each)
- 40 Rooms (5 per floor)
- 7-day mess menu

## Prioritized Backlog

### P0 (Critical)
- None remaining

### P1 (High Priority)
- [ ] Real WhatsApp API integration (Twilio)
- [ ] Real biometric device integration (ZKTeco/eSSL)
- [ ] Email notifications for credentials

### P2 (Medium Priority)
- [ ] Student self-service portal
- [ ] Parent login and view access
- [ ] Payment gateway integration
- [ ] Reports and analytics dashboard
- [ ] Export to PDF/Excel

### P3 (Nice to Have)
- [ ] Mobile app
- [ ] Dark mode toggle
- [ ] Mess feedback system
- [ ] Complaint management
- [ ] Visitor management

## Next Tasks
1. Integrate real WhatsApp API for notifications
2. Add payment gateway (Razorpay/Stripe)
3. Build student self-service portal
4. Add reports/analytics with charts
5. Implement real biometric device sync

---

## Update: Student Onboarding & Dashboard (Jan 2026)

### Automated Credential Generation
- Email used as username
- Mobile number used as initial password
- force_password_change flag set to true on creation
- Welcome email sent via Gmail SMTP with:
  - Professional HTML email template
  - Login credentials (email/mobile)
  - Login URL
  - Security warning about password change

### Force Password Change
- Users with force_password_change=true redirected to /change-password
- Cannot access any other page until password changed
- Flag cleared after successful password change

### Student Dashboard Features

1. **Student Profile**
   - Personal details (name, email, mobile, address)
   - Guardian information (parent name, mobile)
   - Room allocation details (room number, floor, building, rent)
   - Payment history with outstanding balance
   - Change password modal

2. **Mess Menu (Read-Only)**
   - Weekly menu table format
   - Today's menu highlighted
   - No edit buttons for students
   - Info notice about read-only access

3. **Self Attendance**
   - Mark daily attendance (with optional geolocation)
   - View attendance history
   - Attendance stats (present/absent/percentage)
   - Progress bar for attendance rate

4. **Leave Application**
   - Apply for leave with:
     - Leave type (casual/medical/emergency)
     - Date range (from-to)
     - Reason
     - Destination address
   - Status tracker (pending/approved/rejected)
   - Leave history table
   - Status guide for students

### Email Configuration
- Sender: akash109saini@gmail.com
- Gmail SMTP with app password
- Professional HTML template with hostel branding
