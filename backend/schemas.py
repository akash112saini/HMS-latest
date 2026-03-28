from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

class UserBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: EmailStr
    name: str
    role: str = "student"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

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
    admission_date: Optional[str] = None
    monthly_fee: Optional[float] = 5000.0
    gov_id_url: Optional[str] = None

class StudentCreate(StudentBase):
    pass

class BuildingBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    total_floors: int
    address: Optional[str] = None

class BuildingCreate(BuildingBase):
    pass

class FloorBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    building_id: str
    floor_number: int
    name: Optional[str] = None

class FloorCreate(FloorBase):
    pass

class RoomBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    building_id: str
    floor_id: str
    room_number: str
    capacity: int = 2
    room_type: str = "shared"
    rent_amount: float = 5000.0
    is_available: bool = True

class RoomCreate(RoomBase):
    pass

class FeeBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    fee_type: str
    amount: float
    due_date: str
    description: Optional[str] = None

class FeeCreate(FeeBase):
    pass

class FeePayment(BaseModel):
    fee_id: str
    payment_method: str = "cash"

class AttendanceBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    date: str
    check_in_time: Optional[str] = None
    check_out_time: Optional[str] = None
    status: str = "present"

class AttendanceCreate(AttendanceBase):
    pass

class BiometricData(BaseModel):
    device_id: str
    employee_id: str
    timestamp: str
    event_type: str = "check_in"

class AttendanceToggle(BaseModel):
    student_id: str
    date: str
    is_present: bool

class BulkAttendanceUpdate(BaseModel):
    date: str
    attendance_list: List[AttendanceToggle]

class MessMenuBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    day: str
    breakfast: str
    lunch: str
    snacks: str
    dinner: str

class MessMenuCreate(MessMenuBase):
    pass

class LeaveBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    start_date: str
    end_date: str
    reason: str
    leave_type: str = "casual"
    destination_address: Optional[str] = None

class LeaveCreate(LeaveBase):
    pass

class PaymentBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    amount: float
    payment_method: str = "cash"
    transaction_id: Optional[str] = None
    remarks: Optional[str] = None
    fee_id: Optional[str] = None

class PaymentCreate(PaymentBase):
    for_month: int
    for_year: int

class MonthlyPaymentRecord(BaseModel):
    student_id: str
    amount: float
    for_month: int
    for_year: int
    payment_method: str = "cash"
    remarks: Optional[str] = None

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str

class SelfAttendanceRequest(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    wifi_ssid: Optional[str] = None

class NotificationBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    recipient_type: str
    recipient_id: str
    message: str
    notification_type: str

class NotificationCreate(NotificationBase):
    pass

class RoleBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    description: Optional[str] = None
    permissions: List[str] = []

class RoleCreate(RoleBase):
    pass

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    permissions: Optional[List[str]] = None

class TermsAndConditionsUpdate(BaseModel):
    content: str
