import os
from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime, timezone

from urllib.parse import quote_plus

db_user = os.environ.get("DB_USER", "root")
db_pass = quote_plus(os.environ.get("DB_PASS", ""))
db_host = os.environ.get("DB_HOST", "localhost")
db_name = os.environ.get("DB_NAME", "hms_db")
db_port = os.environ.get("DB_PORT", "3306")

DATABASE_URL = f"mysql+pymysql://{db_user}:{db_pass}@{db_host}:{db_port}/{db_name}"

# Fallback for legacy configuration
if os.environ.get("MONGO_URL"):
    DATABASE_URL = os.environ.get("MONGO_URL").replace("mongodb://", "mysql+pymysql://")

engine = create_engine(DATABASE_URL, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class DBUser(Base):
    __tablename__ = "users"
    id = Column(String(50), primary_key=True)
    email = Column(String(100), unique=True, index=True)
    name = Column(String(100))
    role = Column(String(20))
    password_hash = Column(String(255))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    is_active = Column(Boolean, default=True)
    force_password_change = Column(Boolean, default=False)
    student_id = Column(String(50), nullable=True)

class DBRole(Base):
    __tablename__ = "roles"
    id = Column(String(50), primary_key=True)
    name = Column(String(100), unique=True)
    description = Column(Text, nullable=True)
    permissions = Column(JSON, default=list)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class DBStudent(Base):
    __tablename__ = "students"
    id = Column(String(50), primary_key=True)
    name = Column(String(100))
    email = Column(String(100), unique=True)
    mobile = Column(String(20))
    parent_name = Column(String(100))
    parent_mobile = Column(String(20))
    address = Column(Text)
    aadhar_number = Column(String(30), nullable=True)
    college_id = Column(String(50), nullable=True)
    room_id = Column(String(50), nullable=True)
    admission_date = Column(String(20), nullable=True)
    monthly_fee = Column(Float, default=5000.0)
    user_id = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    is_active = Column(Boolean, default=True)
    registration_day = Column(Integer, nullable=True)
    gov_id_url = Column(String(255), nullable=True)

class DBBuilding(Base):
    __tablename__ = "buildings"
    id = Column(String(50), primary_key=True)
    name = Column(String(100))
    total_floors = Column(Integer)
    address = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class DBFloor(Base):
    __tablename__ = "floors"
    id = Column(String(50), primary_key=True)
    building_id = Column(String(50))
    floor_number = Column(Integer)
    name = Column(String(100), nullable=True)

class DBRoom(Base):
    __tablename__ = "rooms"
    id = Column(String(50), primary_key=True)
    building_id = Column(String(50))
    floor_id = Column(String(50))
    room_number = Column(String(20))
    capacity = Column(Integer, default=2)
    room_type = Column(String(20), default="shared")
    rent_amount = Column(Float, default=5000.0)
    is_available = Column(Boolean, default=True)
    current_occupancy = Column(Integer, default=0)

class DBFee(Base):
    __tablename__ = "fees"
    id = Column(String(50), primary_key=True)
    student_id = Column(String(50))
    fee_type = Column(String(50))
    amount = Column(Float)
    due_date = Column(String(20))
    description = Column(Text, nullable=True)
    status = Column(String(20), default="pending")
    paid_date = Column(String(20), nullable=True)
    electricity_units = Column(Float, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class DBPayment(Base):
    __tablename__ = "payments"
    id = Column(String(50), primary_key=True)
    student_id = Column(String(50))
    amount = Column(Float)
    payment_method = Column(String(30), default="cash")
    transaction_id = Column(String(100), nullable=True)
    remarks = Column(Text, nullable=True)
    fee_id = Column(String(50), nullable=True)
    for_month = Column(Integer)
    for_year = Column(Integer)
    payment_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    status = Column(String(20), default="completed")

class DBAttendance(Base):
    __tablename__ = "attendance"
    id = Column(String(50), primary_key=True)
    student_id = Column(String(50))
    date = Column(String(20))
    check_in_time = Column(String(20), nullable=True)
    check_out_time = Column(String(20), nullable=True)
    status = Column(String(20), default="present")
    biometric_id = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    self_marked = Column(Boolean, default=False)

class DBMessMenu(Base):
    __tablename__ = "mess_menu"
    id = Column(String(50), primary_key=True)
    day = Column(String(20), unique=True)
    breakfast = Column(Text)
    lunch = Column(Text)
    snacks = Column(Text)
    dinner = Column(Text)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class DBLeave(Base):
    __tablename__ = "leaves"
    id = Column(String(50), primary_key=True)
    student_id = Column(String(50))
    start_date = Column(String(20))
    end_date = Column(String(20))
    reason = Column(Text)
    leave_type = Column(String(30), default="casual")
    destination_address = Column(Text, nullable=True)
    status = Column(String(20), default="pending")
    approved_by = Column(String(50), nullable=True)
    admin_remarks = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class DBNotification(Base):
    __tablename__ = "notifications"
    id = Column(String(50), primary_key=True)
    recipient_type = Column(String(20))
    recipient_id = Column(String(50))
    message = Column(Text)
    notification_type = Column(String(30))
    status = Column(String(20), default="sent")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class DBTermsAndConditions(Base):
    __tablename__ = "terms_and_conditions"
    id = Column(String(50), primary_key=True)
    content = Column(Text)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
