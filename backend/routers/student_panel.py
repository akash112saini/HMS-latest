from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from schemas import LeaveCreate, SelfAttendanceRequest
from database import get_db, DBStudent, DBRoom, DBFee, DBPayment, DBAttendance, DBLeave, DBMessMenu, DBFloor, DBBuilding
from auth_utils import get_current_user
from datetime import datetime, timezone, date
import uuid

router = APIRouter(prefix="/api/student", tags=["student_panel"])

def get_current_student(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.get("role") != "student":
        raise HTTPException(status_code=403, detail="Only students can access this panel")
    student = db.query(DBStudent).filter(DBStudent.email == current_user["email"]).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    return student

@router.get("/profile")
async def get_profile(student: DBStudent = Depends(get_current_student), db: Session = Depends(get_db)):
    room = db.query(DBRoom).filter(DBRoom.id == student.room_id).first() if student.room_id else None
    floor = db.query(DBFloor).filter(DBFloor.id == room.floor_id).first() if room else None
    building = db.query(DBBuilding).filter(DBBuilding.id == floor.building_id).first() if floor else None
    
    fees = db.query(DBFee).filter(DBFee.student_id == student.id).all()
    payments = db.query(DBPayment).filter(DBPayment.student_id == student.id).all()
    
    outstanding = sum(f.amount for f in fees if f.status in ['pending', 'overdue'])
    total_paid = sum(p.amount for p in payments if p.status == 'successful')
    
    return {
        "student": {c.name: getattr(student, c.name) for c in student.__table__.columns},
        "room": {c.name: getattr(room, c.name) for c in room.__table__.columns} if room else None,
        "floor": {c.name: getattr(floor, c.name) for c in floor.__table__.columns} if floor else None,
        "building": {c.name: getattr(building, c.name) for c in building.__table__.columns} if building else None,
        "fees": [{c.name: getattr(f, c.name) for c in f.__table__.columns} for f in fees],
        "payments": [{c.name: getattr(p, c.name) for c in p.__table__.columns} for p in payments],
        "outstanding_balance": outstanding,
        "total_paid": total_paid
    }

@router.get("/mess-menu")
async def get_mess_menu(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    menu = db.query(DBMessMenu).all()
    today_str = datetime.now(timezone.utc).strftime("%A").lower()
    return {
        "menu": [{c.name: getattr(m, c.name) for c in m.__table__.columns} for m in menu],
        "today": today_str
    }

@router.get("/attendance")
async def get_attendance(student: DBStudent = Depends(get_current_student), db: Session = Depends(get_db)):
    records = db.query(DBAttendance).filter(DBAttendance.student_id == student.id).order_by(DBAttendance.date.desc()).all()
    
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_record = next((r for r in records if r.date == today_str), None)
    
    total = len(records)
    present = sum(1 for r in records if r.status == 'present')
    absent = sum(1 for r in records if r.status == 'absent')
    pct = round((present / total * 100), 2) if total > 0 else 0.0
    
    return {
        "attendance": [{c.name: getattr(r, c.name) for c in r.__table__.columns} for r in records],
        "stats": {
            "total_records": total,
            "present": present,
            "absent": absent,
            "attendance_percentage": pct
        },
        "today_marked": today_record is not None,
        "today_status": today_record.status if today_record else None
    }

@router.get("/leaves")
async def get_leaves(student: DBStudent = Depends(get_current_student), db: Session = Depends(get_db)):
    leaves = db.query(DBLeave).filter(DBLeave.student_id == student.id).order_by(DBLeave.created_at.desc()).all()
    
    return {
        "leaves": [{c.name: getattr(L, c.name) for c in L.__table__.columns} for L in leaves],
        "stats": {
            "total": len(leaves),
            "pending": sum(1 for l in leaves if l.status == 'pending'),
            "approved": sum(1 for l in leaves if l.status == 'approved'),
            "rejected": sum(1 for l in leaves if l.status == 'rejected')
        }
    }

@router.post("/leaves")
async def create_leave(leave_data: LeaveCreate, student: DBStudent = Depends(get_current_student), db: Session = Depends(get_db)):
    leave = DBLeave(
        id=str(uuid.uuid4()),
        student_id=student.id,
        start_date=leave_data.start_date,
        end_date=leave_data.end_date,
        reason=leave_data.reason,
        leave_type=leave_data.leave_type,
        destination_address=leave_data.destination_address,
        status="pending",
        created_at=datetime.now(timezone.utc)
    )
    db.add(leave)
    db.commit()
    return {c.name: getattr(leave, c.name) for c in leave.__table__.columns}

@router.get("/payments")
async def get_payments(student: DBStudent = Depends(get_current_student), db: Session = Depends(get_db)):
    fees = db.query(DBFee).filter(DBFee.student_id == student.id).order_by(DBFee.due_date.desc()).all()
    payments = db.query(DBPayment).filter(DBPayment.student_id == student.id).order_by(DBPayment.payment_date.desc()).all()
    
    total_paid = sum(p.amount for p in payments if p.status == 'successful')
    
    now = datetime.now()
    month_name = now.strftime("%B")
    year = now.year
    
    current_fee = next((f for f in fees if f.status == 'paid' and f.due_date.startswith(f"{year}-{now.month:02d}")), None)
    
    current_month = {
        "month_name": month_name,
        "year": year,
        "is_paid": current_fee is not None,
        "amount_paid": current_fee.amount if current_fee else 0,
        "payment_date": current_fee.due_date if current_fee else None
    }
    
    next_due_fee = next((f for f in fees if f.status in ['pending', 'overdue']), None)
    
    days_rem = 0
    if next_due_fee:
        due_date = datetime.strptime(next_due_fee.due_date, "%Y-%m-%d")
        days_rem = (due_date - now).days
    
    next_due = {
        "date": next_due_fee.due_date if next_due_fee else None,
        "days_remaining": days_rem,
        "message": f"Due in {days_rem} days" if days_rem > 0 else (f"{abs(days_rem)} days overdue" if days_rem < 0 else "Due today")
    }
    
    # Actually frontend expects `payment.for_month` and `payment.for_year` which we don't have exactly in DBPayment,
    # but I can just append it for UI purposes: map from payment_date
    processed_payments = []
    for p in payments:
        p_date = datetime.strptime(p.payment_date[:10], "%Y-%m-%d") if p.payment_date else now
        p_dict = {c.name: getattr(p, c.name) for c in p.__table__.columns}
        p_dict['for_month'] = p_date.month
        p_dict['for_year'] = p_date.year
        processed_payments.append(p_dict)
    
    due_payments = [{c.name: getattr(f, c.name) for f in f.__table__.columns} for f in fees if f.status in ['pending', 'overdue']]
    outstanding_balance = sum(f.amount for f in fees if f.status in ['pending', 'overdue'])

    return {
        "current_month": current_month,
        "next_due": next_due,
        "payment_history": processed_payments,
        "due_payments": due_payments,
        "outstanding_balance": outstanding_balance,
        "total_paid": total_paid,
        "monthly_fee": student.monthly_fee,
        "due_day": 5 
    }
