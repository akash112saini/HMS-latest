from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_, func, desc
from schemas import FeeCreate, FeePayment, MonthlyPaymentRecord
from database import get_db, DBFee, DBPayment, DBStudent, DBNotification, DBRoom
from auth_utils import require_admin, get_current_user, PermissionChecker
import uuid
from typing import Optional
from datetime import datetime, timezone
import calendar

router = APIRouter(prefix="/api", tags=["finance"])

ELECTRICITY_RATE = 13

@router.get("/fees")
async def get_fees(student_id: Optional[str] = None, status: Optional[str] = None, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user["role"] == "student":
        student_id = current_user.get("student_id")
    elif not any(p in current_user.get("permissions", []) for p in ["view_finance", "manage_fees", "record_payments"]) and current_user["role"] != "admin":
        raise HTTPException(403, "Access denied")
    query = db.query(DBFee)
    if student_id: query = query.filter(DBFee.student_id == student_id)
    if status: query = query.filter(DBFee.status == status)
    return [{c.name: getattr(f, c.name) for c in f.__table__.columns} for f in query.all()]

@router.post("/fees")
async def create_fee(fee_data: FeeCreate, current_user: dict = Depends(PermissionChecker("manage_fees")), db: Session = Depends(get_db)):
    fee = DBFee(id=str(uuid.uuid4()), created_at=datetime.now(timezone.utc), **fee_data.model_dump())
    db.add(fee)
    db.commit()
    return {c.name: getattr(fee, c.name) for c in fee.__table__.columns}

@router.post("/fees/electricity")
async def create_electricity_bill(student_id: str, units: float, due_date: str, current_user: dict = Depends(PermissionChecker("manage_fees")), db: Session = Depends(get_db)):
    fee = DBFee(
        id=str(uuid.uuid4()),
        student_id=student_id,
        fee_type="electricity",
        amount=units * ELECTRICITY_RATE,
        due_date=due_date,
        description=f"Electricity bill for {units} units",
        electricity_units=units,
        created_at=datetime.now(timezone.utc)
    )
    db.add(fee)
    db.commit()
    return {c.name: getattr(fee, c.name) for c in fee.__table__.columns}

@router.post("/fees/{fee_id}/pay")
async def pay_fee(fee_id: str, payment: FeePayment, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    fee = db.query(DBFee).filter(DBFee.id == fee_id).first()
    if not fee: raise HTTPException(404, "Not found")
    fee.status = "paid"
    fee.paid_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    n = DBNotification(
        id=str(uuid.uuid4()), recipient_type="parent", recipient_id=fee.student_id,
        message=f"Payment received: {fee.amount}", notification_type="payment", created_at=datetime.now(timezone.utc)
    )
    db.add(n)
    db.commit()
    return {"message": "Paid"}

@router.get("/fees/dues")
async def get_fee_dues(current_user: dict = Depends(PermissionChecker("view_finance")), db: Session = Depends(get_db)):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    fees = db.query(DBFee).filter(DBFee.status == "pending", DBFee.due_date < today).all()
    for f in fees: f.status = "overdue"
    if fees: db.commit()
    
    pending = db.query(DBFee).filter(DBFee.status.in_(["pending", "overdue"])).all()
    total_pending = sum(f.amount for f in pending if f.status == "pending")
    total_overdue = sum(f.amount for f in pending if f.status == "overdue")
    return {
        "pending_count": len([f for f in pending if f.status == "pending"]),
        "overdue_count": len([f for f in pending if f.status == "overdue"]),
        "total_pending": total_pending,
        "total_overdue": total_overdue,
        "fees": [{c.name: getattr(f, c.name) for c in f.__table__.columns} for f in pending]
    }

def calculate_payment_status(student, has_paid, current_date):
    due_day = student.registration_day
    if due_day is None and student.admission_date:
        try:
            # Handle both YYYY-MM-DD and DD-MM-YYYY if needed, but normally frontend sends YYYY-MM-DD
            parts = student.admission_date.split('-')
            if len(parts[0]) == 4: # YYYY-MM-DD
                due_day = int(parts[2])
            else: # DD-MM-YYYY
                due_day = int(parts[0])
        except (IndexError, ValueError):
            due_day = 5
    
    due_day = due_day or 5
    current_day = current_date.day
    
    if has_paid:
        return {"status": "paid", "days_until_due": 0, "due_day": due_day, "message": "Paid"}
    
    # Calculate days relative to due day of current month
    days_until_due = due_day - current_day
    
    if days_until_due < 0:
        status = "overdue"
        msg = f"{abs(days_until_due)} days overdue"
    elif days_until_due == 0:
        status = "upcoming"
        msg = "Due today"
    elif days_until_due <= 5:
        status = "upcoming"
        msg = f"Due in {days_until_due} days"
    else:
        status = "pending"
        msg = f"Due in {days_until_due} days"
        
    return {"status": status, "days_until_due": days_until_due, "due_day": due_day, "message": msg}

@router.get("/payments/dashboard")
async def get_payment_dashboard(current_user: dict = Depends(PermissionChecker("view_finance")), db: Session = Depends(get_db)):
    current_date = datetime.now()
    mon, yr = current_date.month, current_date.year
    students = db.query(DBStudent).filter(DBStudent.is_active == True).all()
    
    # Get all successful payments for the current month/year
    payments = db.query(DBPayment).filter(
        DBPayment.for_month == mon, 
        DBPayment.for_year == yr, 
        DBPayment.status == "completed"
    ).all()
    
    paid_map = {p.student_id: p for p in payments}
    
    student_status_list = []
    overdue_count = 0
    upcoming_count = 0
    paid_count = 0
    total_collected = sum(p.amount for p in payments)
    total_expected = sum(s.monthly_fee for s in students)
    
    for s in students:
        payment_record = paid_map.get(s.id)
        has_paid = payment_record is not None
        status_info = calculate_payment_status(s, has_paid, current_date)
        
        if status_info["status"] == "overdue": overdue_count += 1
        elif status_info["status"] == "paid": paid_count += 1
        else: upcoming_count += 1
        
        room = db.query(DBRoom).filter(DBRoom.id == s.room_id).first() if s.room_id else None
        
        student_data = {
            "student_id": s.id, 
            "student_name": s.name, 
            "email": s.email, 
            "mobile": s.mobile,
            "room_number": room.room_number if room else "N/A",
            "registration_date": s.admission_date, 
            "due_day": status_info["due_day"],
            "monthly_fee": s.monthly_fee, 
            "status": status_info["status"],
            "days_until_due": status_info["days_until_due"], 
            "status_message": status_info["message"],
            "payment_date": payment_record.payment_date.strftime("%Y-%m-%d") if payment_record else None,
            "amount_paid": payment_record.amount if payment_record else 0,
            "due_amount": 0 if has_paid else s.monthly_fee
        }
        student_status_list.append(student_data)
            
    # Sort for better UX: Overdue first, then upcoming, then paid
    status_order = {"overdue": 0, "upcoming": 1, "pending": 2, "paid": 3}
    student_status_list.sort(key=lambda x: (status_order.get(x["status"], 4), x["days_until_due"]))
    
    import calendar
    month_name = calendar.month_name[mon]
    
    return {
        "students": student_status_list,
        "current_month": mon, 
        "month_name": month_name,
        "current_year": yr, 
        "summary": {
            "total_students": len(students),
            "paid": paid_count,
            "upcoming": upcoming_count,
            "overdue": overdue_count,
            "total_collected": total_collected,
            "total_expected": total_expected,
            "collection_rate": round((total_collected / total_expected * 100), 2) if total_expected > 0 else 0
        }
    }

@router.post("/payments/record")
async def record_payment(payment_data: MonthlyPaymentRecord, current_user: dict = Depends(PermissionChecker("record_payments")), db: Session = Depends(get_db)):
    student = db.query(DBStudent).filter(DBStudent.id == payment_data.student_id).first()
    if not student: raise HTTPException(404, "Not found")
    
    existing = db.query(DBPayment).filter(DBPayment.student_id == student.id, DBPayment.for_month == payment_data.for_month, DBPayment.for_year == payment_data.for_year).first()
    if existing: raise HTTPException(400, "Already recorded")
    
    payment = DBPayment(
        id=str(uuid.uuid4()), student_id=student.id, amount=payment_data.amount,
        for_month=payment_data.for_month, for_year=payment_data.for_year,
        payment_method=payment_data.payment_method, remarks=payment_data.remarks,
        transaction_id=f"TXN_{uuid.uuid4().hex[:8]}", payment_date=datetime.now(timezone.utc)
    )
    db.add(payment)
    db.commit()
    return {"message": "Recorded", "payment": {c.name: getattr(payment, c.name) for c in payment.__table__.columns}}
