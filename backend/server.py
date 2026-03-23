from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'hms-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Email Configuration
EMAIL_SENDER = os.environ.get('EMAIL_SENDER', 'akash109saini@gmail.com')
EMAIL_APP_PASSWORD = os.environ.get('EMAIL_APP_PASSWORD', 'ijra owin nuew snjb')
HOSTEL_NAME = os.environ.get('HOSTEL_NAME', 'HMS Hostel')
APP_URL = os.environ.get('APP_URL', 'https://hostel-mgmt-hub.preview.emergentagent.com')

# Create the main app
app = FastAPI(title="Hostel Management System API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ============== MODELS ==============

class UserBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: EmailStr
    name: str
    role: str = "student"  # admin, student, mess_manager

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True
    force_password_change: bool = False
    student_id: Optional[str] = None  # Link to student profile

class StudentBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    email: EmailStr
    mobile: str
    parent_name: str
    parent_mobile: str
    address: str
    aadhar_number: Optional[str] = None
    college_id: Optional[str] = None
    room_id: Optional[str] = None
    admission_date: Optional[str] = None  # Registration date - determines monthly due date
    monthly_fee: Optional[float] = 5000.0  # Default monthly hostel fee

class StudentCreate(StudentBase):
    pass

class Student(StudentBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True
    registration_day: Optional[int] = None  # Day of month for due date (1-31)

class BuildingBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    total_floors: int
    address: Optional[str] = None

class BuildingCreate(BuildingBase):
    pass

class Building(BuildingBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FloorBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    building_id: str
    floor_number: int
    name: Optional[str] = None

class FloorCreate(FloorBase):
    pass

class Floor(FloorBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

class RoomBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    building_id: str
    floor_id: str
    room_number: str
    capacity: int = 2
    room_type: str = "shared"  # single, shared, dormitory
    rent_amount: float = 5000.0
    is_available: bool = True

class RoomCreate(RoomBase):
    pass

class Room(RoomBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    current_occupancy: int = 0

class FeeBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    fee_type: str  # rent, electricity, mess, security_deposit
    amount: float
    due_date: str
    description: Optional[str] = None

class FeeCreate(FeeBase):
    pass

class Fee(FeeBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"  # pending, paid, overdue
    paid_date: Optional[str] = None
    electricity_units: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FeePayment(BaseModel):
    fee_id: str
    payment_method: str = "cash"  # cash, upi, bank_transfer

class AttendanceBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    date: str
    check_in_time: Optional[str] = None
    check_out_time: Optional[str] = None
    status: str = "present"  # present, absent, leave

class AttendanceCreate(AttendanceBase):
    pass

class Attendance(AttendanceBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    biometric_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BiometricData(BaseModel):
    device_id: str
    employee_id: str
    timestamp: str
    event_type: str = "check_in"  # check_in, check_out

class AttendanceToggle(BaseModel):
    student_id: str
    date: str
    is_present: bool

class BulkAttendanceUpdate(BaseModel):
    date: str
    attendance_list: List[AttendanceToggle]

class MessMenuBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    day: str  # monday, tuesday, etc.
    breakfast: str
    lunch: str
    snacks: str
    dinner: str

class MessMenuCreate(MessMenuBase):
    pass

class MessMenu(MessMenuBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LeaveBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    start_date: str
    end_date: str
    reason: str
    leave_type: str = "casual"  # casual, medical, emergency
    destination_address: Optional[str] = None  # Where student is going

class LeaveCreate(LeaveBase):
    pass

class Leave(LeaveBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"  # pending, approved, rejected
    approved_by: Optional[str] = None
    admin_remarks: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Payment/Transaction Model - Enhanced with Monthly Tracking
class PaymentBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    amount: float
    payment_method: str = "cash"  # cash, upi, bank_transfer, card
    transaction_id: Optional[str] = None
    remarks: Optional[str] = None
    fee_id: Optional[str] = None

class PaymentCreate(PaymentBase):
    for_month: int  # 1-12
    for_year: int   # e.g., 2026

class Payment(PaymentBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    for_month: int = Field(default_factory=lambda: datetime.now(timezone.utc).month)
    for_year: int = Field(default_factory=lambda: datetime.now(timezone.utc).year)
    payment_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "completed"  # completed, pending, failed

class MonthlyPaymentRecord(BaseModel):
    student_id: str
    amount: float
    for_month: int
    for_year: int
    payment_method: str = "cash"
    remarks: Optional[str] = None

# Change Password Model
class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str

# Student Self Attendance
class SelfAttendanceRequest(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    wifi_ssid: Optional[str] = None

class NotificationBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    recipient_type: str  # student, parent
    recipient_id: str
    message: str
    notification_type: str  # payment, attendance, leave, general

class NotificationCreate(NotificationBase):
    pass

class Notification(NotificationBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "sent"  # sent, delivered, failed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============== HELPER FUNCTIONS ==============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ============== PAYMENT STATUS CALCULATION ==============

import calendar

def get_registration_day(student: dict) -> int:
    """Extract the day of month from student's registration/admission date"""
    admission_date = student.get("admission_date")
    if admission_date:
        try:
            # Parse date string (YYYY-MM-DD format)
            date_obj = datetime.strptime(admission_date, "%Y-%m-%d")
            return date_obj.day
        except ValueError:
            pass
    
    # If no admission date, use created_at
    created_at = student.get("created_at")
    if created_at:
        if isinstance(created_at, str):
            try:
                date_obj = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
                return date_obj.day
            except ValueError:
                pass
        elif isinstance(created_at, datetime):
            return created_at.day
    
    # Default to 1st of month
    return 1

def calculate_payment_status(student: dict, payment_exists: bool, current_date: datetime = None) -> dict:
    """
    Calculate payment status based on registration day logic.
    Returns: {status: 'overdue'|'upcoming'|'paid', days_until_due: int, due_day: int}
    """
    if current_date is None:
        current_date = datetime.now(timezone.utc)
    
    current_day = current_date.day
    current_month = current_date.month
    current_year = current_date.year
    
    # Get the registration day (due day)
    due_day = student.get("registration_day") or get_registration_day(student)
    
    # Handle months with fewer days (e.g., February)
    _, last_day_of_month = calendar.monthrange(current_year, current_month)
    if due_day > last_day_of_month:
        due_day = last_day_of_month
    
    # If payment exists for current month, status is PAID
    if payment_exists:
        return {
            "status": "paid",
            "days_until_due": 0,
            "due_day": due_day,
            "message": "Payment completed for this month"
        }
    
    # Calculate days until due
    if current_day < due_day:
        days_until_due = due_day - current_day
    elif current_day == due_day:
        days_until_due = 0
    else:
        # Already past due day
        days_until_due = -(current_day - due_day)
    
    # Determine status
    if days_until_due < 0 or current_day >= due_day:
        # OVERDUE: Due date is today or has passed
        status = "overdue"
        message = f"Payment overdue by {abs(days_until_due)} days" if days_until_due < 0 else "Payment due today"
    elif days_until_due <= 5:
        # UPCOMING: Due date within next 5 days
        status = "upcoming"
        message = f"Payment due in {days_until_due} days"
    else:
        # Future due date (more than 5 days away)
        status = "upcoming"
        message = f"Payment due in {days_until_due} days"
    
    return {
        "status": status,
        "days_until_due": days_until_due,
        "due_day": due_day,
        "message": message
    }

# ============== EMAIL FUNCTIONS ==============

def send_welcome_email(recipient_email: str, student_name: str, password: str) -> bool:
    """Send welcome email with login credentials to new student"""
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"Welcome to {HOSTEL_NAME} - Your Login Credentials"
        msg['From'] = EMAIL_SENDER
        msg['To'] = recipient_email

        # HTML Email Body
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px; }}
                .container {{ max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }}
                .header {{ background-color: #1a1a2e; color: #ffffff; padding: 30px; text-align: center; }}
                .header h1 {{ margin: 0; font-size: 24px; }}
                .content {{ padding: 30px; }}
                .credentials-box {{ background-color: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; margin: 20px 0; }}
                .credential-item {{ margin: 10px 0; }}
                .credential-label {{ color: #6c757d; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }}
                .credential-value {{ color: #1a1a2e; font-size: 18px; font-weight: bold; font-family: monospace; }}
                .login-btn {{ display: inline-block; background-color: #1a1a2e; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin-top: 20px; }}
                .footer {{ background-color: #f8f9fa; padding: 20px; text-align: center; color: #6c757d; font-size: 12px; }}
                .warning {{ background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin-top: 20px; color: #856404; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🏠 {HOSTEL_NAME}</h1>
                    <p style="margin: 10px 0 0 0; opacity: 0.9;">Hostel Management System</p>
                </div>
                <div class="content">
                    <h2 style="color: #1a1a2e; margin-top: 0;">Welcome, {student_name}!</h2>
                    <p style="color: #495057; line-height: 1.6;">
                        We are pleased to inform you that your account has been successfully created in our 
                        Hostel Management System. Below are your login credentials:
                    </p>
                    
                    <div class="credentials-box">
                        <div class="credential-item">
                            <div class="credential-label">Username (Email ID)</div>
                            <div class="credential-value">{recipient_email}</div>
                        </div>
                        <div class="credential-item" style="margin-top: 15px;">
                            <div class="credential-label">Password (Mobile Number)</div>
                            <div class="credential-value">{password}</div>
                        </div>
                    </div>

                    <p style="text-align: center;">
                        <a href="{APP_URL}/login" class="login-btn">Login to Your Account</a>
                    </p>

                    <div class="warning">
                        <strong>⚠️ Important:</strong> For security reasons, you will be required to change your 
                        password when you first log in. Please keep your new password safe and do not share it with anyone.
                    </div>

                    <p style="color: #495057; line-height: 1.6; margin-top: 25px;">
                        If you have any questions or need assistance, please contact the hostel administration.
                    </p>
                </div>
                <div class="footer">
                    <p>This is an automated message from {HOSTEL_NAME}</p>
                    <p>© {datetime.now().year} {HOSTEL_NAME}. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """

        # Plain text fallback
        text_body = f"""
        Welcome to {HOSTEL_NAME}!

        Dear {student_name},

        Your account has been created. Here are your login credentials:

        Username (Email): {recipient_email}
        Password (Mobile): {password}

        Login URL: {APP_URL}/login

        IMPORTANT: You will be required to change your password on first login.

        Best regards,
        {HOSTEL_NAME} Administration
        """

        msg.attach(MIMEText(text_body, 'plain'))
        msg.attach(MIMEText(html_body, 'html'))

        # Connect to Gmail SMTP
        with smtplib.SMTP_SSL('smtp.gmail.com', 465) as server:
            server.login(EMAIL_SENDER, EMAIL_APP_PASSWORD.replace(' ', ''))
            server.send_message(msg)
        
        return True
    except Exception as e:
        logging.error(f"Failed to send email: {e}")
        return False

async def send_email_async(recipient_email: str, student_name: str, password: str):
    """Async wrapper for sending email"""
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, send_welcome_email, recipient_email, student_name, password)

# ============== AUTH ROUTES ==============

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(**user_data.model_dump(exclude={"password"}))
    user_dict = user.model_dump()
    user_dict["password_hash"] = hash_password(user_data.password)
    user_dict["created_at"] = user_dict["created_at"].isoformat()
    
    await db.users.insert_one(user_dict)
    token = create_token(user.id, user.role)
    
    return {"token": token, "user": {"id": user.id, "email": user.email, "name": user.name, "role": user.role}}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["role"])
    
    # Get student_id if user is a student
    student_id = user.get("student_id")
    if not student_id and user["role"] == "student":
        student = await db.students.find_one({"email": user["email"]}, {"_id": 0})
        if student:
            student_id = student["id"]
    
    return {
        "token": token, 
        "user": {
            "id": user["id"], 
            "email": user["email"], 
            "name": user["name"], 
            "role": user["role"],
            "force_password_change": user.get("force_password_change", False),
            "student_id": student_id
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    student_id = current_user.get("student_id")
    if not student_id and current_user["role"] == "student":
        student = await db.students.find_one({"email": current_user["email"]}, {"_id": 0})
        if student:
            student_id = student["id"]
    
    return {
        "id": current_user["id"], 
        "email": current_user["email"], 
        "name": current_user["name"], 
        "role": current_user["role"],
        "force_password_change": current_user.get("force_password_change", False),
        "student_id": student_id
    }

@api_router.post("/auth/change-password")
async def change_password(data: ChangePasswordRequest, current_user: dict = Depends(get_current_user)):
    """Change user password"""
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="New password and confirm password do not match")
    
    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    
    # Verify current password
    if not verify_password(data.current_password, current_user.get("password_hash", "")):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    # Update password and clear force_password_change flag
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {
            "password_hash": hash_password(data.new_password),
            "force_password_change": False
        }}
    )
    
    return {"message": "Password changed successfully"}

# ============== STUDENT ROUTES ==============

@api_router.get("/students", response_model=List[dict])
async def get_students(current_user: dict = Depends(get_current_user)):
    students = await db.students.find({}, {"_id": 0}).to_list(1000)
    return students

@api_router.post("/students")
async def create_student(student_data: StudentCreate, current_user: dict = Depends(require_admin)):
    # Check if email already exists
    existing_user = await db.users.find_one({"email": student_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Generate credentials: Email as username, Mobile as password
    password = student_data.mobile  # Use mobile number as password
    
    # Create user account for student with force_password_change flag
    user = User(
        email=student_data.email, 
        name=student_data.name, 
        role="student",
        force_password_change=True  # Force password change on first login
    )
    user_dict = user.model_dump()
    user_dict["password_hash"] = hash_password(password)
    user_dict["created_at"] = user_dict["created_at"].isoformat()
    
    # Create student profile first to get student_id
    student = Student(**student_data.model_dump())
    student.user_id = user.id
    student_dict = student.model_dump()
    student_dict["created_at"] = student_dict["created_at"].isoformat()
    
    # Link student_id to user
    user_dict["student_id"] = student.id
    
    await db.users.insert_one(user_dict)
    await db.students.insert_one(student_dict)
    
    # Send welcome email with credentials
    email_sent = False
    try:
        email_sent = await send_email_async(student_data.email, student_data.name, password)
    except Exception as e:
        logging.error(f"Email sending failed: {e}")
    
    # Store notification (WhatsApp simulation)
    notification = Notification(
        recipient_type="student",
        recipient_id=student.id,
        message=f"Welcome to {HOSTEL_NAME}! Your login: {student_data.email}, Password: {password}",
        notification_type="general"
    )
    notif_dict = notification.model_dump()
    notif_dict["created_at"] = notif_dict["created_at"].isoformat()
    await db.notifications.insert_one(notif_dict)
    
    return {
        "student": student_dict, 
        "credentials": {
            "email": student_data.email, 
            "password": password
        }, 
        "email_sent": email_sent,
        "message": f"Student registered successfully. Credentials {'sent via email' if email_sent else 'generated (email failed to send)'}."
    }

@api_router.get("/students/{student_id}")
async def get_student(student_id: str, current_user: dict = Depends(get_current_user)):
    student = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@api_router.put("/students/{student_id}")
async def update_student(student_id: str, student_data: StudentCreate, current_user: dict = Depends(require_admin)):
    result = await db.students.update_one({"id": student_id}, {"$set": student_data.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"message": "Student updated successfully"}

@api_router.delete("/students/{student_id}")
async def delete_student(student_id: str, current_user: dict = Depends(require_admin)):
    result = await db.students.delete_one({"id": student_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"message": "Student deleted successfully"}

# ============== BUILDING ROUTES ==============

@api_router.get("/buildings", response_model=List[dict])
async def get_buildings(current_user: dict = Depends(get_current_user)):
    buildings = await db.buildings.find({}, {"_id": 0}).to_list(100)
    return buildings

@api_router.post("/buildings")
async def create_building(building_data: BuildingCreate, current_user: dict = Depends(require_admin)):
    building = Building(**building_data.model_dump())
    building_dict = building.model_dump()
    building_dict["created_at"] = building_dict["created_at"].isoformat()
    await db.buildings.insert_one(building_dict)
    return building_dict

@api_router.put("/buildings/{building_id}")
async def update_building(building_id: str, building_data: BuildingCreate, current_user: dict = Depends(require_admin)):
    result = await db.buildings.update_one({"id": building_id}, {"$set": building_data.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Building not found")
    return {"message": "Building updated successfully"}

@api_router.delete("/buildings/{building_id}")
async def delete_building(building_id: str, current_user: dict = Depends(require_admin)):
    result = await db.buildings.delete_one({"id": building_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Building not found")
    return {"message": "Building deleted successfully"}

# ============== FLOOR ROUTES ==============

@api_router.get("/floors", response_model=List[dict])
async def get_floors(building_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {"building_id": building_id} if building_id else {}
    floors = await db.floors.find(query, {"_id": 0}).to_list(500)
    return floors

@api_router.post("/floors")
async def create_floor(floor_data: FloorCreate, current_user: dict = Depends(require_admin)):
    floor = Floor(**floor_data.model_dump())
    floor_dict = floor.model_dump()
    await db.floors.insert_one(floor_dict)
    return floor_dict

# ============== ROOM ROUTES ==============

@api_router.get("/rooms", response_model=List[dict])
async def get_rooms(building_id: Optional[str] = None, floor_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if building_id:
        query["building_id"] = building_id
    if floor_id:
        query["floor_id"] = floor_id
    rooms = await db.rooms.find(query, {"_id": 0}).to_list(1000)
    return rooms

@api_router.post("/rooms")
async def create_room(room_data: RoomCreate, current_user: dict = Depends(require_admin)):
    room = Room(**room_data.model_dump())
    room_dict = room.model_dump()
    await db.rooms.insert_one(room_dict)
    return room_dict

@api_router.put("/rooms/{room_id}")
async def update_room(room_id: str, room_data: RoomCreate, current_user: dict = Depends(require_admin)):
    result = await db.rooms.update_one({"id": room_id}, {"$set": room_data.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"message": "Room updated successfully"}

@api_router.post("/rooms/{room_id}/allocate")
async def allocate_room(room_id: str, student_id: str, current_user: dict = Depends(require_admin)):
    room = await db.rooms.find_one({"id": room_id}, {"_id": 0})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room["current_occupancy"] >= room["capacity"]:
        raise HTTPException(status_code=400, detail="Room is full")
    
    await db.students.update_one({"id": student_id}, {"$set": {"room_id": room_id}})
    await db.rooms.update_one({"id": room_id}, {"$inc": {"current_occupancy": 1}})
    
    return {"message": "Room allocated successfully"}

@api_router.post("/rooms/{room_id}/deallocate")
async def deallocate_room(room_id: str, student_id: str, current_user: dict = Depends(require_admin)):
    await db.students.update_one({"id": student_id}, {"$set": {"room_id": None}})
    await db.rooms.update_one({"id": room_id}, {"$inc": {"current_occupancy": -1}})
    return {"message": "Room deallocated successfully"}

# ============== FEE ROUTES ==============

ELECTRICITY_RATE = 13  # ₹13 per unit

@api_router.get("/fees", response_model=List[dict])
async def get_fees(student_id: Optional[str] = None, status: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if student_id:
        query["student_id"] = student_id
    if status:
        query["status"] = status
    fees = await db.fees.find(query, {"_id": 0}).to_list(1000)
    return fees

@api_router.post("/fees")
async def create_fee(fee_data: FeeCreate, current_user: dict = Depends(require_admin)):
    fee = Fee(**fee_data.model_dump())
    fee_dict = fee.model_dump()
    fee_dict["created_at"] = fee_dict["created_at"].isoformat()
    await db.fees.insert_one(fee_dict)
    return fee_dict

@api_router.post("/fees/electricity")
async def create_electricity_bill(student_id: str, units: float, due_date: str, current_user: dict = Depends(require_admin)):
    amount = units * ELECTRICITY_RATE
    fee = Fee(
        student_id=student_id,
        fee_type="electricity",
        amount=amount,
        due_date=due_date,
        description=f"Electricity bill for {units} units @ ₹{ELECTRICITY_RATE}/unit",
        electricity_units=units
    )
    fee_dict = fee.model_dump()
    fee_dict["created_at"] = fee_dict["created_at"].isoformat()
    await db.fees.insert_one(fee_dict)
    return fee_dict

@api_router.post("/fees/{fee_id}/pay")
async def pay_fee(fee_id: str, payment: FeePayment, current_user: dict = Depends(get_current_user)):
    fee = await db.fees.find_one({"id": fee_id}, {"_id": 0})
    if not fee:
        raise HTTPException(status_code=404, detail="Fee not found")
    
    await db.fees.update_one(
        {"id": fee_id},
        {"$set": {"status": "paid", "paid_date": datetime.now(timezone.utc).strftime("%Y-%m-%d")}}
    )
    
    # Simulated WhatsApp notification for payment confirmation
    student = await db.students.find_one({"id": fee["student_id"]}, {"_id": 0})
    if student:
        notification = Notification(
            recipient_type="parent",
            recipient_id=student["id"],
            message=f"Payment received: ₹{fee['amount']} for {fee['fee_type']}. Thank you!",
            notification_type="payment"
        )
        notif_dict = notification.model_dump()
        notif_dict["created_at"] = notif_dict["created_at"].isoformat()
        await db.notifications.insert_one(notif_dict)
    
    return {"message": "Payment recorded successfully. Confirmation sent via WhatsApp (simulated)."}

@api_router.get("/fees/dues")
async def get_fee_dues(current_user: dict = Depends(get_current_user)):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    # Update overdue fees
    await db.fees.update_many(
        {"status": "pending", "due_date": {"$lt": today}},
        {"$set": {"status": "overdue"}}
    )
    
    pending_fees = await db.fees.find({"status": {"$in": ["pending", "overdue"]}}, {"_id": 0}).to_list(1000)
    total_pending = sum(f["amount"] for f in pending_fees if f["status"] == "pending")
    total_overdue = sum(f["amount"] for f in pending_fees if f["status"] == "overdue")
    
    return {
        "pending_count": len([f for f in pending_fees if f["status"] == "pending"]),
        "overdue_count": len([f for f in pending_fees if f["status"] == "overdue"]),
        "total_pending": total_pending,
        "total_overdue": total_overdue,
        "fees": pending_fees
    }

# ============== PAYMENT MANAGEMENT ROUTES (Monthly Tracking) ==============

@api_router.get("/payments/dashboard")
async def get_payment_dashboard(current_user: dict = Depends(require_admin)):
    """
    Admin Payment Dashboard - Shows all students with their payment status for current month.
    Color-coded: Red (Overdue), Yellow (Upcoming), Green (Paid)
    """
    current_date = datetime.now(timezone.utc)
    current_month = current_date.month
    current_year = current_date.year
    
    # Get all active students
    students = await db.students.find({"is_active": True}, {"_id": 0}).to_list(1000)
    
    # Get all payments for current month
    current_month_payments = await db.payments.find({
        "for_month": current_month,
        "for_year": current_year,
        "status": "completed"
    }, {"_id": 0}).to_list(1000)
    
    # Create a set of student IDs who have paid
    paid_student_ids = {p["student_id"] for p in current_month_payments}
    
    # Build payment status list
    payment_status_list = []
    overdue_count = 0
    upcoming_count = 0
    paid_count = 0
    total_expected = 0
    total_collected = 0
    
    for student in students:
        has_paid = student["id"] in paid_student_ids
        status_info = calculate_payment_status(student, has_paid, current_date)
        
        # Get monthly fee amount
        monthly_fee = student.get("monthly_fee", 5000.0)
        total_expected += monthly_fee
        
        # Get payment record if exists
        payment_record = next((p for p in current_month_payments if p["student_id"] == student["id"]), None)
        
        if has_paid and payment_record:
            total_collected += payment_record["amount"]
            paid_count += 1
        elif status_info["status"] == "overdue":
            overdue_count += 1
        else:
            upcoming_count += 1
        
        # Get room info
        room = None
        if student.get("room_id"):
            room = await db.rooms.find_one({"id": student["room_id"]}, {"_id": 0})
        
        payment_status_list.append({
            "student_id": student["id"],
            "student_name": student["name"],
            "email": student["email"],
            "mobile": student["mobile"],
            "room_number": room["room_number"] if room else None,
            "registration_date": student.get("admission_date") or student.get("created_at", "")[:10] if isinstance(student.get("created_at"), str) else "",
            "due_day": status_info["due_day"],
            "monthly_fee": monthly_fee,
            "status": status_info["status"],
            "days_until_due": status_info["days_until_due"],
            "status_message": status_info["message"],
            "payment_date": payment_record["payment_date"] if payment_record else None,
            "amount_paid": payment_record["amount"] if payment_record else None,
            "payment_method": payment_record.get("payment_method") if payment_record else None
        })
    
    # Sort by status priority: overdue first, then upcoming, then paid
    status_order = {"overdue": 0, "upcoming": 1, "paid": 2}
    payment_status_list.sort(key=lambda x: (status_order.get(x["status"], 3), x.get("days_until_due", 0)))
    
    return {
        "current_month": current_month,
        "current_year": current_year,
        "month_name": calendar.month_name[current_month],
        "summary": {
            "total_students": len(students),
            "overdue": overdue_count,
            "upcoming": upcoming_count,
            "paid": paid_count,
            "total_expected": total_expected,
            "total_collected": total_collected,
            "collection_rate": round((paid_count / len(students) * 100) if students else 0, 2)
        },
        "students": payment_status_list
    }

@api_router.get("/payments/student/{student_id}/history")
async def get_student_payment_history(student_id: str, current_user: dict = Depends(get_current_user)):
    """Get complete payment history for a student (drill-down view)"""
    student = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Get all payments for this student
    payments = await db.payments.find({"student_id": student_id}, {"_id": 0}).sort("payment_date", -1).to_list(1000)
    
    # Group payments by year
    payments_by_year = {}
    for payment in payments:
        year = payment.get("for_year", datetime.now().year)
        if year not in payments_by_year:
            payments_by_year[year] = []
        payments_by_year[year].append(payment)
    
    # Calculate totals
    total_paid = sum(p["amount"] for p in payments if p["status"] == "completed")
    
    # Get current status
    current_date = datetime.now(timezone.utc)
    current_month_payment = await db.payments.find_one({
        "student_id": student_id,
        "for_month": current_date.month,
        "for_year": current_date.year,
        "status": "completed"
    }, {"_id": 0})
    
    status_info = calculate_payment_status(student, current_month_payment is not None, current_date)
    
    return {
        "student": {
            "id": student["id"],
            "name": student["name"],
            "email": student["email"],
            "registration_date": student.get("admission_date"),
            "due_day": status_info["due_day"],
            "monthly_fee": student.get("monthly_fee", 5000.0)
        },
        "current_status": status_info,
        "total_paid": total_paid,
        "payment_count": len(payments),
        "payments": payments,
        "payments_by_year": payments_by_year
    }

@api_router.get("/payments/archive")
async def get_payments_archive(
    year: Optional[int] = None, 
    month: Optional[int] = None,
    current_user: dict = Depends(require_admin)
):
    """Get archived payments with optional year/month filter"""
    query = {}
    if year:
        query["for_year"] = year
    if month:
        query["for_month"] = month
    
    payments = await db.payments.find(query, {"_id": 0}).sort("payment_date", -1).to_list(5000)
    
    # Get student names
    student_ids = list(set(p["student_id"] for p in payments))
    students = await db.students.find({"id": {"$in": student_ids}}, {"_id": 0}).to_list(len(student_ids))
    student_map = {s["id"]: s for s in students}
    
    # Enrich payments with student info
    for payment in payments:
        student = student_map.get(payment["student_id"], {})
        payment["student_name"] = student.get("name", "Unknown")
        payment["student_email"] = student.get("email", "")
    
    # Group by month/year for summary
    monthly_summary = {}
    for p in payments:
        key = f"{p['for_year']}-{p['for_month']:02d}"
        if key not in monthly_summary:
            monthly_summary[key] = {"count": 0, "total": 0}
        monthly_summary[key]["count"] += 1
        monthly_summary[key]["total"] += p["amount"]
    
    return {
        "total_payments": len(payments),
        "total_amount": sum(p["amount"] for p in payments),
        "monthly_summary": monthly_summary,
        "payments": payments
    }

@api_router.post("/payments/record")
async def record_payment(payment_data: MonthlyPaymentRecord, current_user: dict = Depends(require_admin)):
    """Record a monthly payment for a student"""
    # Verify student exists
    student = await db.students.find_one({"id": payment_data.student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Check if payment already exists for this month
    existing = await db.payments.find_one({
        "student_id": payment_data.student_id,
        "for_month": payment_data.for_month,
        "for_year": payment_data.for_year,
        "status": "completed"
    }, {"_id": 0})
    
    if existing:
        raise HTTPException(status_code=400, detail="Payment already recorded for this month")
    
    # Create payment record
    payment = Payment(
        student_id=payment_data.student_id,
        amount=payment_data.amount,
        for_month=payment_data.for_month,
        for_year=payment_data.for_year,
        payment_method=payment_data.payment_method,
        remarks=payment_data.remarks,
        transaction_id=f"TXN{datetime.now().strftime('%Y%m%d%H%M%S')}{student['id'][:8]}"
    )
    payment_dict = payment.model_dump()
    payment_dict["payment_date"] = payment_dict["payment_date"].isoformat()
    
    await db.payments.insert_one(payment_dict)
    
    # Send notification
    notification = Notification(
        recipient_type="student",
        recipient_id=student["id"],
        message=f"Payment of ₹{payment_data.amount} received for {calendar.month_name[payment_data.for_month]} {payment_data.for_year}. Thank you!",
        notification_type="payment"
    )
    notif_dict = notification.model_dump()
    notif_dict["created_at"] = notif_dict["created_at"].isoformat()
    await db.notifications.insert_one(notif_dict)
    
    return {"message": "Payment recorded successfully", "payment": payment_dict}

# ============== STUDENT PAYMENT VIEW ==============

@api_router.get("/student/payments")
async def get_student_payment_view(current_user: dict = Depends(get_current_user)):
    """Student's read-only view of their payment status and history"""
    student = await db.students.find_one({"email": current_user["email"]}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    
    current_date = datetime.now(timezone.utc)
    current_month = current_date.month
    current_year = current_date.year
    
    # Get current month payment
    current_month_payment = await db.payments.find_one({
        "student_id": student["id"],
        "for_month": current_month,
        "for_year": current_year,
        "status": "completed"
    }, {"_id": 0})
    
    # Calculate status
    status_info = calculate_payment_status(student, current_month_payment is not None, current_date)
    
    # Get payment history
    payments = await db.payments.find({"student_id": student["id"]}, {"_id": 0}).sort("payment_date", -1).to_list(100)
    
    # Calculate next due date
    due_day = status_info["due_day"]
    if current_month_payment or current_date.day > due_day:
        # Next due is next month
        next_month = current_month + 1 if current_month < 12 else 1
        next_year = current_year if current_month < 12 else current_year + 1
        _, last_day = calendar.monthrange(next_year, next_month)
        actual_due_day = min(due_day, last_day)
        next_due_date = f"{next_year}-{next_month:02d}-{actual_due_day:02d}"
        days_remaining = (datetime.strptime(next_due_date, "%Y-%m-%d") - current_date.replace(tzinfo=None)).days
    else:
        # Due this month
        _, last_day = calendar.monthrange(current_year, current_month)
        actual_due_day = min(due_day, last_day)
        next_due_date = f"{current_year}-{current_month:02d}-{actual_due_day:02d}"
        days_remaining = status_info["days_until_due"]
    
    return {
        "student_name": student["name"],
        "monthly_fee": student.get("monthly_fee", 5000.0),
        "registration_date": student.get("admission_date"),
        "due_day": due_day,
        "current_month": {
            "month": current_month,
            "year": current_year,
            "month_name": calendar.month_name[current_month],
            "status": status_info["status"],
            "is_paid": current_month_payment is not None,
            "payment_date": current_month_payment["payment_date"] if current_month_payment else None,
            "amount_paid": current_month_payment["amount"] if current_month_payment else None
        },
        "next_due": {
            "date": next_due_date,
            "days_remaining": days_remaining,
            "message": f"Payment due in {days_remaining} days" if days_remaining > 0 else "Payment due today" if days_remaining == 0 else f"Payment overdue by {abs(days_remaining)} days"
        },
        "payment_history": payments,
        "total_paid": sum(p["amount"] for p in payments if p["status"] == "completed")
    }

# ============== ATTENDANCE ROUTES ==============

@api_router.get("/attendance", response_model=List[dict])
async def get_attendance(student_id: Optional[str] = None, date: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if student_id:
        query["student_id"] = student_id
    if date:
        query["date"] = date
    attendance = await db.attendance.find(query, {"_id": 0}).to_list(1000)
    return attendance

@api_router.post("/attendance")
async def create_attendance(attendance_data: AttendanceCreate, current_user: dict = Depends(require_admin)):
    attendance = Attendance(**attendance_data.model_dump())
    attendance_dict = attendance.model_dump()
    attendance_dict["created_at"] = attendance_dict["created_at"].isoformat()
    await db.attendance.insert_one(attendance_dict)
    return attendance_dict

@api_router.post("/attendance/biometric")
async def biometric_attendance(data: BiometricData):
    """API endpoint for biometric device integration (ZKTeco, eSSL)"""
    # Find student by biometric/employee ID
    student = await db.students.find_one({"college_id": data.employee_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found for this biometric ID")
    
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    existing = await db.attendance.find_one({"student_id": student["id"], "date": today}, {"_id": 0})
    
    if existing:
        # Update check-out time
        await db.attendance.update_one(
            {"id": existing["id"]},
            {"$set": {"check_out_time": data.timestamp}}
        )
    else:
        # Create new attendance record
        attendance = Attendance(
            student_id=student["id"],
            date=today,
            check_in_time=data.timestamp,
            status="present",
            biometric_id=data.employee_id
        )
        attendance_dict = attendance.model_dump()
        attendance_dict["created_at"] = attendance_dict["created_at"].isoformat()
        await db.attendance.insert_one(attendance_dict)
    
    return {"message": "Attendance recorded", "student_id": student["id"]}

@api_router.get("/attendance/report")
async def attendance_report(date: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    if not date:
        date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    total_students = await db.students.count_documents({"is_active": True})
    attendance_records = await db.attendance.find({"date": date}, {"_id": 0}).to_list(1000)
    
    present = len([a for a in attendance_records if a["status"] == "present"])
    absent = total_students - present
    on_leave = len([a for a in attendance_records if a["status"] == "leave"])
    
    return {
        "date": date,
        "total_students": total_students,
        "present": present,
        "absent": absent,
        "on_leave": on_leave,
        "attendance_percentage": round((present / total_students * 100) if total_students > 0 else 0, 2)
    }

# ============== ENHANCED ATTENDANCE ROUTES ==============

@api_router.get("/attendance/daily/{date}")
async def get_daily_attendance(date: str, current_user: dict = Depends(get_current_user)):
    """Get all students with their attendance status for a specific date"""
    # Get all active students
    students = await db.students.find({"is_active": True}, {"_id": 0}).to_list(1000)
    
    # Get attendance records for the date
    attendance_records = await db.attendance.find({"date": date}, {"_id": 0}).to_list(1000)
    attendance_map = {a["student_id"]: a for a in attendance_records}
    
    # Combine students with attendance status
    result = []
    for student in students:
        attendance = attendance_map.get(student["id"])
        result.append({
            "student_id": student["id"],
            "student_name": student["name"],
            "email": student["email"],
            "mobile": student["mobile"],
            "room_id": student.get("room_id"),
            "is_present": attendance["status"] == "present" if attendance else False,
            "check_in_time": attendance.get("check_in_time") if attendance else None,
            "check_out_time": attendance.get("check_out_time") if attendance else None,
            "attendance_id": attendance.get("id") if attendance else None
        })
    
    return result

@api_router.post("/attendance/toggle")
async def toggle_attendance(data: AttendanceToggle, current_user: dict = Depends(require_admin)):
    """Toggle a single student's attendance for a specific date"""
    existing = await db.attendance.find_one({"student_id": data.student_id, "date": data.date}, {"_id": 0})
    
    current_time = datetime.now(timezone.utc).strftime("%H:%M:%S")
    
    if existing:
        # Update existing record
        new_status = "present" if data.is_present else "absent"
        update_data = {"status": new_status}
        if data.is_present and not existing.get("check_in_time"):
            update_data["check_in_time"] = current_time
        await db.attendance.update_one(
            {"id": existing["id"]},
            {"$set": update_data}
        )
        return {"message": f"Attendance updated to {new_status}", "attendance_id": existing["id"]}
    else:
        # Create new record
        status = "present" if data.is_present else "absent"
        attendance = Attendance(
            student_id=data.student_id,
            date=data.date,
            status=status,
            check_in_time=current_time if data.is_present else None
        )
        attendance_dict = attendance.model_dump()
        attendance_dict["created_at"] = attendance_dict["created_at"].isoformat()
        await db.attendance.insert_one(attendance_dict)
        return {"message": f"Attendance recorded as {status}", "attendance_id": attendance.id}

@api_router.post("/attendance/bulk")
async def bulk_update_attendance(data: BulkAttendanceUpdate, current_user: dict = Depends(require_admin)):
    """Update attendance for multiple students at once"""
    updated = 0
    created = 0
    current_time = datetime.now(timezone.utc).strftime("%H:%M:%S")
    
    for item in data.attendance_list:
        existing = await db.attendance.find_one(
            {"student_id": item.student_id, "date": data.date}, 
            {"_id": 0}
        )
        
        status = "present" if item.is_present else "absent"
        
        if existing:
            await db.attendance.update_one(
                {"id": existing["id"]},
                {"$set": {"status": status}}
            )
            updated += 1
        else:
            attendance = Attendance(
                student_id=item.student_id,
                date=data.date,
                status=status,
                check_in_time=current_time if item.is_present else None
            )
            attendance_dict = attendance.model_dump()
            attendance_dict["created_at"] = attendance_dict["created_at"].isoformat()
            await db.attendance.insert_one(attendance_dict)
            created += 1
    
    return {"message": f"Bulk update complete", "updated": updated, "created": created}

@api_router.get("/attendance/student/{student_id}/monthly")
async def get_student_monthly_attendance(
    student_id: str, 
    year: int, 
    month: int, 
    current_user: dict = Depends(get_current_user)
):
    """Get a student's attendance for an entire month (calendar view data)"""
    # Verify student exists
    student = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Build date range for the month
    import calendar
    _, last_day = calendar.monthrange(year, month)
    start_date = f"{year}-{month:02d}-01"
    end_date = f"{year}-{month:02d}-{last_day:02d}"
    
    # Get all attendance records for this student in the month
    attendance_records = await db.attendance.find({
        "student_id": student_id,
        "date": {"$gte": start_date, "$lte": end_date}
    }, {"_id": 0}).to_list(31)
    
    # Create a map of date -> attendance
    attendance_map = {a["date"]: a for a in attendance_records}
    
    # Build calendar data
    calendar_data = []
    for day in range(1, last_day + 1):
        date_str = f"{year}-{month:02d}-{day:02d}"
        attendance = attendance_map.get(date_str)
        calendar_data.append({
            "date": date_str,
            "day": day,
            "status": attendance.get("status") if attendance else None,
            "check_in_time": attendance.get("check_in_time") if attendance else None,
            "check_out_time": attendance.get("check_out_time") if attendance else None
        })
    
    # Calculate summary
    present_days = len([a for a in attendance_records if a["status"] == "present"])
    absent_days = len([a for a in attendance_records if a["status"] == "absent"])
    leave_days = len([a for a in attendance_records if a["status"] == "leave"])
    
    return {
        "student": {
            "id": student["id"],
            "name": student["name"],
            "email": student["email"]
        },
        "year": year,
        "month": month,
        "calendar": calendar_data,
        "summary": {
            "total_days": last_day,
            "present": present_days,
            "absent": absent_days,
            "on_leave": leave_days,
            "attendance_percentage": round((present_days / last_day * 100) if last_day > 0 else 0, 2)
        }
    }

# ============== MESS MENU ROUTES ==============

@api_router.get("/mess-menu", response_model=List[dict])
async def get_mess_menu(current_user: dict = Depends(get_current_user)):
    menu = await db.mess_menu.find({}, {"_id": 0}).to_list(7)
    return menu

@api_router.post("/mess-menu")
async def create_or_update_menu(menu_data: MessMenuCreate, current_user: dict = Depends(require_admin)):
    existing = await db.mess_menu.find_one({"day": menu_data.day.lower()})
    
    menu = MessMenu(**menu_data.model_dump())
    menu.day = menu.day.lower()
    menu_dict = menu.model_dump()
    menu_dict["updated_at"] = menu_dict["updated_at"].isoformat()
    
    if existing:
        await db.mess_menu.update_one({"day": menu_data.day.lower()}, {"$set": menu_dict})
    else:
        await db.mess_menu.insert_one(menu_dict)
    
    return menu_dict

@api_router.delete("/mess-menu/{day}")
async def delete_menu(day: str, current_user: dict = Depends(require_admin)):
    result = await db.mess_menu.delete_one({"day": day.lower()})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Menu not found")
    return {"message": "Menu deleted successfully"}

# ============== LEAVE ROUTES ==============

@api_router.get("/leaves", response_model=List[dict])
async def get_leaves(student_id: Optional[str] = None, status: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if student_id:
        query["student_id"] = student_id
    if status:
        query["status"] = status
    leaves = await db.leaves.find(query, {"_id": 0}).to_list(1000)
    return leaves

@api_router.post("/leaves")
async def create_leave(leave_data: LeaveCreate, current_user: dict = Depends(get_current_user)):
    leave = Leave(**leave_data.model_dump())
    leave_dict = leave.model_dump()
    leave_dict["created_at"] = leave_dict["created_at"].isoformat()
    await db.leaves.insert_one(leave_dict)
    return leave_dict

@api_router.put("/leaves/{leave_id}/approve")
async def approve_leave(leave_id: str, current_user: dict = Depends(require_admin)):
    leave = await db.leaves.find_one({"id": leave_id}, {"_id": 0})
    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found")
    
    await db.leaves.update_one(
        {"id": leave_id},
        {"$set": {"status": "approved", "approved_by": current_user["id"]}}
    )
    
    # Simulated WhatsApp notification to parent
    student = await db.students.find_one({"id": leave["student_id"]}, {"_id": 0})
    if student:
        notification = Notification(
            recipient_type="parent",
            recipient_id=student["id"],
            message=f"Leave approved for {student['name']} from {leave['start_date']} to {leave['end_date']}",
            notification_type="leave"
        )
        notif_dict = notification.model_dump()
        notif_dict["created_at"] = notif_dict["created_at"].isoformat()
        await db.notifications.insert_one(notif_dict)
    
    return {"message": "Leave approved. Notification sent to parent (simulated)."}

@api_router.put("/leaves/{leave_id}/reject")
async def reject_leave(leave_id: str, current_user: dict = Depends(require_admin)):
    result = await db.leaves.update_one(
        {"id": leave_id},
        {"$set": {"status": "rejected", "approved_by": current_user["id"]}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Leave not found")
    return {"message": "Leave rejected"}

# ============== NOTIFICATION ROUTES ==============

@api_router.get("/notifications", response_model=List[dict])
async def get_notifications(current_user: dict = Depends(get_current_user)):
    notifications = await db.notifications.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return notifications

# ============== DASHBOARD ROUTES ==============

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    total_students = await db.students.count_documents({"is_active": True})
    total_rooms = await db.rooms.count_documents({})
    occupied_rooms = await db.rooms.count_documents({"current_occupancy": {"$gt": 0}})
    available_rooms = await db.rooms.count_documents({"is_available": True, "current_occupancy": 0})
    
    # Fee stats
    pending_fees = await db.fees.find({"status": "pending"}, {"_id": 0}).to_list(1000)
    overdue_fees = await db.fees.find({"status": "overdue"}, {"_id": 0}).to_list(1000)
    total_pending = sum(f["amount"] for f in pending_fees)
    total_overdue = sum(f["amount"] for f in overdue_fees)
    
    # Today's attendance
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    present_today = await db.attendance.count_documents({"date": today, "status": "present"})
    
    # Pending leaves
    pending_leaves = await db.leaves.count_documents({"status": "pending"})
    
    return {
        "total_students": total_students,
        "total_rooms": total_rooms,
        "occupied_rooms": occupied_rooms,
        "available_rooms": available_rooms,
        "occupancy_rate": round((occupied_rooms / total_rooms * 100) if total_rooms > 0 else 0, 2),
        "present_today": present_today,
        "attendance_rate": round((present_today / total_students * 100) if total_students > 0 else 0, 2),
        "pending_fees_count": len(pending_fees),
        "overdue_fees_count": len(overdue_fees),
        "total_pending_amount": total_pending,
        "total_overdue_amount": total_overdue,
        "pending_leaves": pending_leaves
    }

@api_router.get("/dashboard/recent-activities")
async def get_recent_activities(current_user: dict = Depends(get_current_user)):
    activities = []
    
    # Recent students
    recent_students = await db.students.find({}, {"_id": 0}).sort("created_at", -1).to_list(5)
    for s in recent_students:
        activities.append({"type": "student_registered", "message": f"New student: {s['name']}", "timestamp": s.get("created_at", "")})
    
    # Recent payments
    recent_payments = await db.fees.find({"status": "paid"}, {"_id": 0}).sort("paid_date", -1).to_list(5)
    for p in recent_payments:
        activities.append({"type": "payment", "message": f"Payment received: ₹{p['amount']}", "timestamp": p.get("paid_date", "")})
    
    # Recent leaves
    recent_leaves = await db.leaves.find({}, {"_id": 0}).sort("created_at", -1).to_list(5)
    for l in recent_leaves:
        activities.append({"type": "leave", "message": f"Leave request: {l['status']}", "timestamp": l.get("created_at", "")})
    
    return sorted(activities, key=lambda x: x.get("timestamp", ""), reverse=True)[:10]

# ============== STUDENT DASHBOARD ROUTES ==============

@api_router.get("/student/profile")
async def get_student_profile(current_user: dict = Depends(get_current_user)):
    """Get complete student profile with room and payment details"""
    # Get student record
    student = await db.students.find_one({"email": current_user["email"]}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    
    # Get room details if allocated
    room_details = None
    building_details = None
    floor_details = None
    if student.get("room_id"):
        room = await db.rooms.find_one({"id": student["room_id"]}, {"_id": 0})
        if room:
            room_details = room
            building = await db.buildings.find_one({"id": room["building_id"]}, {"_id": 0})
            floor = await db.floors.find_one({"id": room["floor_id"]}, {"_id": 0})
            if building:
                building_details = building
            if floor:
                floor_details = floor
    
    # Get fee history
    fees = await db.fees.find({"student_id": student["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Calculate outstanding balance
    outstanding_balance = sum(f["amount"] for f in fees if f["status"] in ["pending", "overdue"])
    total_paid = sum(f["amount"] for f in fees if f["status"] == "paid")
    
    # Get payment history
    payments = await db.payments.find({"student_id": student["id"]}, {"_id": 0}).sort("payment_date", -1).to_list(50)
    
    return {
        "student": student,
        "room": room_details,
        "building": building_details,
        "floor": floor_details,
        "fees": fees,
        "payments": payments,
        "outstanding_balance": outstanding_balance,
        "total_paid": total_paid,
        "force_password_change": current_user.get("force_password_change", False)
    }

@api_router.get("/student/mess-menu")
async def get_student_mess_menu(current_user: dict = Depends(get_current_user)):
    """Get mess menu for student view (read-only)"""
    menu = await db.mess_menu.find({}, {"_id": 0}).to_list(7)
    
    # Sort by day order
    day_order = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    menu_sorted = sorted(menu, key=lambda x: day_order.index(x['day'].lower()) if x['day'].lower() in day_order else 7)
    
    # Get today's day name
    today = datetime.now(timezone.utc).strftime('%A').lower()
    
    return {
        "menu": menu_sorted,
        "today": today
    }

@api_router.get("/student/attendance")
async def get_student_attendance(current_user: dict = Depends(get_current_user)):
    """Get student's own attendance history"""
    student = await db.students.find_one({"email": current_user["email"]}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    
    # Get attendance records for this student
    attendance = await db.attendance.find(
        {"student_id": student["id"]}, 
        {"_id": 0}
    ).sort("date", -1).to_list(100)
    
    # Calculate stats
    total_records = len(attendance)
    present_count = len([a for a in attendance if a["status"] == "present"])
    absent_count = len([a for a in attendance if a["status"] == "absent"])
    leave_count = len([a for a in attendance if a["status"] == "leave"])
    
    # Check if already marked today
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_attendance = next((a for a in attendance if a["date"] == today), None)
    
    return {
        "attendance": attendance,
        "stats": {
            "total_records": total_records,
            "present": present_count,
            "absent": absent_count,
            "on_leave": leave_count,
            "attendance_percentage": round((present_count / total_records * 100) if total_records > 0 else 0, 2)
        },
        "today_marked": today_attendance is not None,
        "today_status": today_attendance["status"] if today_attendance else None
    }

@api_router.post("/student/attendance/mark")
async def mark_self_attendance(data: SelfAttendanceRequest, current_user: dict = Depends(get_current_user)):
    """Allow student to mark their own attendance (with optional geofence/WiFi check)"""
    student = await db.students.find_one({"email": current_user["email"]}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    current_time = datetime.now(timezone.utc).strftime("%H:%M:%S")
    
    # Check if already marked today
    existing = await db.attendance.find_one({"student_id": student["id"], "date": today}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Attendance already marked for today")
    
    # TODO: Add geofence/WiFi validation here
    # For now, we accept all self-attendance marking
    # In production, validate data.latitude, data.longitude against hostel coordinates
    # Or validate data.wifi_ssid against hostel WiFi network name
    
    attendance = Attendance(
        student_id=student["id"],
        date=today,
        status="present",
        check_in_time=current_time
    )
    attendance_dict = attendance.model_dump()
    attendance_dict["created_at"] = attendance_dict["created_at"].isoformat()
    attendance_dict["self_marked"] = True  # Flag to indicate self-marked attendance
    
    await db.attendance.insert_one(attendance_dict)
    
    return {"message": "Attendance marked successfully", "date": today, "time": current_time}

@api_router.get("/student/leaves")
async def get_student_leaves(current_user: dict = Depends(get_current_user)):
    """Get student's own leave applications"""
    student = await db.students.find_one({"email": current_user["email"]}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    
    leaves = await db.leaves.find({"student_id": student["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Count by status
    pending_count = len([l for l in leaves if l["status"] == "pending"])
    approved_count = len([l for l in leaves if l["status"] == "approved"])
    rejected_count = len([l for l in leaves if l["status"] == "rejected"])
    
    return {
        "leaves": leaves,
        "stats": {
            "total": len(leaves),
            "pending": pending_count,
            "approved": approved_count,
            "rejected": rejected_count
        }
    }

@api_router.post("/student/leaves")
async def create_student_leave(leave_data: LeaveCreate, current_user: dict = Depends(get_current_user)):
    """Submit a leave application"""
    student = await db.students.find_one({"email": current_user["email"]}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    
    # Ensure leave is for this student
    if leave_data.student_id != student["id"]:
        leave_data.student_id = student["id"]
    
    # Validate dates
    try:
        start = datetime.strptime(leave_data.start_date, "%Y-%m-%d")
        end = datetime.strptime(leave_data.end_date, "%Y-%m-%d")
        if end < start:
            raise HTTPException(status_code=400, detail="End date cannot be before start date")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
    
    leave = Leave(**leave_data.model_dump())
    leave_dict = leave.model_dump()
    leave_dict["created_at"] = leave_dict["created_at"].isoformat()
    
    await db.leaves.insert_one(leave_dict)
    
    return {"message": "Leave application submitted successfully", "leave": leave_dict}

# ============== SEED DATA ==============

@api_router.post("/seed")
async def seed_data():
    """Seed initial data for demo"""
    # Check if already seeded
    existing_admin = await db.users.find_one({"email": "admin@hms.com"})
    if existing_admin:
        return {"message": "Data already seeded"}
    
    # Create admin user
    admin = User(email="admin@hms.com", name="Admin User", role="admin")
    admin_dict = admin.model_dump()
    admin_dict["password_hash"] = hash_password("admin123")
    admin_dict["created_at"] = admin_dict["created_at"].isoformat()
    await db.users.insert_one(admin_dict)
    
    # Create buildings
    buildings_data = [
        {"name": "Block A - Boys Hostel", "total_floors": 4, "address": "North Campus"},
        {"name": "Block B - Girls Hostel", "total_floors": 4, "address": "South Campus"}
    ]
    buildings = []
    for b in buildings_data:
        building = Building(**b)
        building_dict = building.model_dump()
        building_dict["created_at"] = building_dict["created_at"].isoformat()
        await db.buildings.insert_one(building_dict)
        buildings.append(building_dict)
    
    # Create floors and rooms
    for building in buildings:
        for floor_num in range(1, building["total_floors"] + 1):
            floor = Floor(building_id=building["id"], floor_number=floor_num, name=f"Floor {floor_num}")
            floor_dict = floor.model_dump()
            await db.floors.insert_one(floor_dict)
            
            # Create 5 rooms per floor
            for room_num in range(1, 6):
                room = Room(
                    building_id=building["id"],
                    floor_id=floor_dict["id"],
                    room_number=f"{floor_num}0{room_num}",
                    capacity=2,
                    room_type="shared",
                    rent_amount=5000.0
                )
                room_dict = room.model_dump()
                await db.rooms.insert_one(room_dict)
    
    # Create sample students
    students_data = [
        {"name": "Rahul Sharma", "email": "rahul@student.com", "mobile": "9876543210", "parent_name": "Mr. Sharma", "parent_mobile": "9876543211", "address": "Delhi", "college_id": "STU001"},
        {"name": "Priya Patel", "email": "priya@student.com", "mobile": "9876543212", "parent_name": "Mr. Patel", "parent_mobile": "9876543213", "address": "Mumbai", "college_id": "STU002"},
        {"name": "Amit Kumar", "email": "amit@student.com", "mobile": "9876543214", "parent_name": "Mr. Kumar", "parent_mobile": "9876543215", "address": "Bangalore", "college_id": "STU003"}
    ]
    
    for s in students_data:
        student = Student(**s)
        student_dict = student.model_dump()
        student_dict["created_at"] = student_dict["created_at"].isoformat()
        await db.students.insert_one(student_dict)
        
        # Create user for student
        user = User(email=s["email"], name=s["name"], role="student")
        user_dict = user.model_dump()
        user_dict["password_hash"] = hash_password("student123")
        user_dict["created_at"] = user_dict["created_at"].isoformat()
        await db.users.insert_one(user_dict)
    
    # Create mess menu
    menu_data = [
        {"day": "monday", "breakfast": "Poha, Tea", "lunch": "Dal, Rice, Roti, Sabzi", "snacks": "Samosa, Tea", "dinner": "Paneer Curry, Roti, Rice"},
        {"day": "tuesday", "breakfast": "Idli, Sambar", "lunch": "Rajma, Rice, Roti", "snacks": "Pakora, Coffee", "dinner": "Dal Makhani, Naan"},
        {"day": "wednesday", "breakfast": "Paratha, Curd", "lunch": "Chole, Rice, Roti", "snacks": "Bread Pakora", "dinner": "Mix Veg, Roti, Rice"},
        {"day": "thursday", "breakfast": "Upma, Tea", "lunch": "Kadhi, Rice, Roti", "snacks": "Vada Pav", "dinner": "Aloo Gobi, Roti"},
        {"day": "friday", "breakfast": "Dosa, Chutney", "lunch": "Dal Fry, Rice, Roti", "snacks": "Cutlet, Tea", "dinner": "Palak Paneer, Roti"},
        {"day": "saturday", "breakfast": "Chole Bhature", "lunch": "Biryani, Raita", "snacks": "Pav Bhaji", "dinner": "Malai Kofta, Naan"},
        {"day": "sunday", "breakfast": "Puri, Aloo", "lunch": "Special Thali", "snacks": "Ice Cream", "dinner": "Shahi Paneer, Butter Naan"}
    ]
    
    for m in menu_data:
        menu = MessMenu(**m)
        menu_dict = menu.model_dump()
        menu_dict["updated_at"] = menu_dict["updated_at"].isoformat()
        await db.mess_menu.insert_one(menu_dict)
    
    return {"message": "Demo data seeded successfully", "admin_credentials": {"email": "admin@hms.com", "password": "admin123"}}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
