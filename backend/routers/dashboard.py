from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db, DBStudent, DBRoom, DBFee, DBAttendance, DBLeave
from auth_utils import get_current_user
from datetime import datetime, timezone

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    total_students = db.query(DBStudent).filter(DBStudent.is_active == True).count()
    total_rooms = db.query(DBRoom).count()
    occupied_rooms = db.query(DBRoom).filter(DBRoom.current_occupancy > 0).count()
    available_rooms = db.query(DBRoom).filter(DBRoom.is_available == True, DBRoom.current_occupancy == 0).count()
    
    pending_fees = db.query(DBFee).filter(DBFee.status == "pending").all()
    overdue_fees = db.query(DBFee).filter(DBFee.status == "overdue").all()
    total_pending = sum(f.amount for f in pending_fees)
    total_overdue = sum(f.amount for f in overdue_fees)
    
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    present_today = db.query(DBAttendance).filter(DBAttendance.date == today, DBAttendance.status == "present").count()
    
    pending_leaves = db.query(DBLeave).filter(DBLeave.status == "pending").count()
    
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

@router.get("/recent-activities")
async def get_recent_activities(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    activities = []
    
    recent_students = db.query(DBStudent).order_by(DBStudent.created_at.desc()).limit(5).all()
    for s in recent_students:
        activities.append({"type": "student_registered", "message": f"New student: {s.name}", "timestamp": s.created_at.isoformat() if s.created_at else ""})
    
    recent_fees = db.query(DBFee).filter(DBFee.status == "paid").order_by(DBFee.paid_date.desc()).limit(5).all()
    for f in recent_fees:
        activities.append({"type": "payment", "message": f"Payment received: ₹{f.amount}", "timestamp": f.paid_date or ""})
        
    recent_leaves = db.query(DBLeave).order_by(DBLeave.created_at.desc()).limit(5).all()
    for l in recent_leaves:
        activities.append({"type": "leave", "message": f"Leave request: {l.status}", "timestamp": l.created_at.isoformat() if l.created_at else ""})
        
    return sorted(activities, key=lambda x: x.get("timestamp", ""), reverse=True)[:10]

@router.get("/student-profile")
async def get_student_profile(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    student = db.query(DBStudent).filter(DBStudent.email == current_user["email"]).first()
    if not student: return {}
    
    room = db.query(DBRoom).filter(DBRoom.id == student.room_id).first() if student.room_id else None
    fees = db.query(DBFee).filter(DBFee.student_id == student.id).all()
    
    return {
        "student": {c.name: getattr(student, c.name) for c in student.__table__.columns},
        "room": {c.name: getattr(room, c.name) for c in room.__table__.columns} if room else None,
        "fees": [{c.name: getattr(f, c.name) for c in f.__table__.columns} for f in fees]
    }
