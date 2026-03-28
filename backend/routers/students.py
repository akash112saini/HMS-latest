from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import desc
from schemas import StudentCreate
from database import get_db, DBUser, DBStudent, DBNotification, DBRoom, DBBuilding, DBFloor, DBPayment, DBAttendance
from auth_utils import hash_password, require_admin, get_current_user, PermissionChecker
import uuid
import logging
from datetime import datetime, timezone
from email_utils import send_welcome_email

router = APIRouter(prefix="/api/students", tags=["students"])

@router.get("")
async def get_students(current_user: dict = Depends(PermissionChecker("view_students")), db: Session = Depends(get_db)):
    students = db.query(DBStudent).all()
    return students

@router.post("")
async def create_student(student_data: StudentCreate, background_tasks: BackgroundTasks, current_user: dict = Depends(PermissionChecker("create_students")), db: Session = Depends(get_db)):
    existing_user = db.query(DBUser).filter(DBUser.email == student_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password = student_data.mobile
    
    user_id = str(uuid.uuid4())
    student_id = str(uuid.uuid4())
    
    user = DBUser(
        id=user_id,
        email=student_data.email, 
        name=student_data.name, 
        role="student",
        force_password_change=True,
        password_hash=hash_password(password),
        student_id=student_id,
        created_at=datetime.now(timezone.utc)
    )
    
    # Calculate registration_day from admission_date
    reg_day = 5
    if student_data.admission_date:
        try:
            parts = student_data.admission_date.split('-')
            if len(parts[0]) == 4: reg_day = int(parts[2])
            else: reg_day = int(parts[0])
        except (IndexError, ValueError):
            pass

    student = DBStudent(
        id=student_id,
        name=student_data.name,
        email=student_data.email,
        mobile=student_data.mobile,
        parent_name=student_data.parent_name,
        parent_mobile=student_data.parent_mobile,
        address=student_data.address,
        aadhar_number=student_data.aadhar_number,
        college_id=student_data.college_id,
        room_id=student_data.room_id,
        admission_date=student_data.admission_date,
        registration_day=reg_day,
        monthly_fee=student_data.monthly_fee,
        gov_id_url=student_data.gov_id_url,
        user_id=user_id,
        created_at=datetime.now(timezone.utc)
    )
    
    db.add(user)
    db.add(student)
    
    notification = DBNotification(
        id=str(uuid.uuid4()),
        recipient_type="student",
        recipient_id=student_id,
        message=f"Welcome! Your login: {student_data.email}, Password: {password}",
        notification_type="general",
        created_at=datetime.now(timezone.utc)
    )
    db.add(notification)
    
    db.commit()
    
    background_tasks.add_task(send_welcome_email, student_data.email, student_data.name, password)
    
    return {
        "student": {"id": student_id, "email": student_data.email, "name": student_data.name},
        "credentials": {"email": student_data.email, "password": password}, 
        "message": "Student registered successfully. Notification created."
    }

@router.get("/{student_id}")
async def get_student(student_id: str, current_user: dict = Depends(PermissionChecker("view_students")), db: Session = Depends(get_db)):
    student = db.query(DBStudent).filter(DBStudent.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    result = {c.name: getattr(student, c.name) for c in student.__table__.columns}
    if "created_at" in result and result["created_at"]:
        result["created_at"] = result["created_at"].strftime("%Y-%m-%d %H:%M:%S")
    
    # Get room details
    if student.room_id:
        room = db.query(DBRoom).filter(DBRoom.id == student.room_id).first()
        if room:
            result["room_number"] = room.room_number
            result["rent_amount"] = room.rent_amount
            # Get building and floor
            building = db.query(DBBuilding).filter(DBBuilding.id == room.building_id).first()
            if building: result["building_name"] = building.name
            floor = db.query(DBFloor).filter(DBFloor.id == room.floor_id).first()
            if floor: result["floor_no"] = floor.floor_number

    # Get last payment
    last_payment = db.query(DBPayment).filter(DBPayment.student_id == student_id)\
        .order_by(desc(DBPayment.payment_date)).first()
    result["last_payment_date"] = last_payment.payment_date.strftime("%Y-%m-%d") if last_payment else "-"

    # Get last absent date
    last_absent = db.query(DBAttendance).filter(DBAttendance.student_id == student_id, DBAttendance.status == "absent")\
        .order_by(desc(DBAttendance.date)).first()
    result["last_absent_date"] = last_absent.date if last_absent else "-"
    
    return result

@router.put("/{student_id}")
async def update_student(student_id: str, student_data: StudentCreate, current_user: dict = Depends(PermissionChecker("edit_students")), db: Session = Depends(get_db)):
    student = db.query(DBStudent).filter(DBStudent.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    for key, value in student_data.model_dump().items():
        setattr(student, key, value)
    
    # Recalculate registration_day
    if student_data.admission_date:
        try:
            parts = student_data.admission_date.split('-')
            if len(parts[0]) == 4: student.registration_day = int(parts[2])
            else: student.registration_day = int(parts[0])
        except (IndexError, ValueError):
            student.registration_day = 5
    
    db.commit()
    return {"message": "Student updated successfully"}

@router.delete("/{student_id}")
async def delete_student(student_id: str, current_user: dict = Depends(PermissionChecker("delete_students")), db: Session = Depends(get_db)):
    student = db.query(DBStudent).filter(DBStudent.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    db.delete(student)
    db.commit()
    return {"message": "Student deleted successfully"}
