from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from schemas import AttendanceCreate, BiometricData, AttendanceToggle, BulkAttendanceUpdate, LeaveCreate, SelfAttendanceRequest
from database import get_db, DBAttendance, DBStudent, DBLeave, DBNotification
from auth_utils import require_admin, get_current_user, PermissionChecker
import uuid
from typing import Optional
from datetime import datetime, timezone
import calendar

router = APIRouter(prefix="/api", tags=["records"])

# ATTENDANCE
@router.get("/attendance")
async def get_attendance(student_id: Optional[str] = None, date: Optional[str] = None, current_user: dict = Depends(PermissionChecker("view_attendance")), db: Session = Depends(get_db)):
    query = db.query(DBAttendance)
    if student_id: query = query.filter(DBAttendance.student_id == student_id)
    if date: query = query.filter(DBAttendance.date == date)
    return [{c.name: getattr(a, c.name) for c in a.__table__.columns} for a in query.all()]

@router.post("/attendance")
async def create_attendance(att_data: AttendanceCreate, current_user: dict = Depends(PermissionChecker("mark_attendance")), db: Session = Depends(get_db)):
    att = DBAttendance(id=str(uuid.uuid4()), created_at=datetime.now(timezone.utc), **att_data.model_dump())
    db.add(att)
    db.commit()
    return {c.name: getattr(att, c.name) for c in att.__table__.columns}

@router.post("/attendance/bulk")
async def bulk_attendance(data: BulkAttendanceUpdate, current_user: dict = Depends(PermissionChecker("mark_attendance")), db: Session = Depends(get_db)):
    for item in data.attendance_list:
        existing = db.query(DBAttendance).filter(DBAttendance.student_id == item.student_id, DBAttendance.date == data.date).first()
        status = "present" if item.is_present else "absent"
        if existing:
            existing.status = status
        else:
            db.add(DBAttendance(id=str(uuid.uuid4()), student_id=item.student_id, date=data.date, status=status, created_at=datetime.now(timezone.utc)))
    db.commit()
    return {"message": "Bulk updated"}

@router.post("/attendance/toggle")
async def toggle_attendance(data: AttendanceToggle, current_user: dict = Depends(PermissionChecker("mark_attendance")), db: Session = Depends(get_db)):
    existing = db.query(DBAttendance).filter(DBAttendance.student_id == data.student_id, DBAttendance.date == data.date).first()
    status = "present" if data.is_present else "absent"
    
    if existing:
        existing.status = status
    else:
        db.add(DBAttendance(
            id=str(uuid.uuid4()),
            student_id=data.student_id,
            date=data.date,
            status=status,
            created_at=datetime.now(timezone.utc)
        ))
    db.commit()
    return {"message": f"Marked as {status}"}

@router.get("/attendance/daily/{date}")
async def daily_attendance(date: str, current_user: dict = Depends(PermissionChecker("view_attendance")), db: Session = Depends(get_db)):
    students = db.query(DBStudent).filter(DBStudent.is_active == True).all()
    atts = db.query(DBAttendance).filter(DBAttendance.date == date).all()
    att_map = {a.student_id: a for a in atts}
    
    result = []
    for s in students:
        a = att_map.get(s.id)
        result.append({
            "student_id": s.id, "student_name": s.name, "email": s.email, "mobile": s.mobile,
            "room_id": s.room_id, "is_present": a.status == "present" if a else False,
            "check_in_time": a.check_in_time if a else None, "check_out_time": a.check_out_time if a else None
        })
    return result

@router.get("/attendance/report")
async def get_attendance_report(date: Optional[str] = None, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if not date:
        date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    total_students = db.query(DBStudent).filter(DBStudent.is_active == True).count()
    present_count = db.query(DBAttendance).filter(DBAttendance.date == date, DBAttendance.status == 'present').count()
    absent_count = db.query(DBAttendance).filter(DBAttendance.date == date, DBAttendance.status == 'absent').count()
    leaves_count = db.query(DBLeave).filter(DBLeave.start_date <= date, DBLeave.end_date >= date, DBLeave.status == 'approved').count()
    
    unmarked = total_students - present_count - absent_count - leaves_count
    total_absent = absent_count + (unmarked if unmarked > 0 else 0)
    
    if total_students > 0:
        val = (present_count / total_students) * 100.0
        percentage = round(val, 2)
    else:
        percentage = 0.0
    
    return {
        "present": present_count,
        "absent": total_absent,
        "on_leave": leaves_count,
        "attendance_percentage": percentage
    }

@router.get("/attendance/student/{student_id}/monthly")
async def get_student_monthly_attendance(student_id: str, year: int, month: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    _, num_days = calendar.monthrange(year, month)
    month_str = f"{year}-{month:02d}"
    
    records = db.query(DBAttendance).filter(
        DBAttendance.student_id == student_id,
        DBAttendance.date.startswith(month_str)
    ).all()
    record_map = {r.date: r for r in records}
    
    calendar_data = []
    present_cnt = 0
    absent_cnt = 0
    leave_cnt = 0
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    for day in range(1, num_days + 1):
        date_str = f"{year}-{month:02d}-{day:02d}"
        status = "absent"
        
        leave = db.query(DBLeave).filter(DBLeave.student_id == student_id, DBLeave.start_date <= date_str, DBLeave.end_date >= date_str, DBLeave.status == 'approved').first()
        if leave:
            status = 'leave'
            leave_cnt += 1
        elif date_str in record_map:
            status = record_map[date_str].status
            if status == 'present': present_cnt += 1
            else: absent_cnt += 1
        elif date_str < today_str:
            absent_cnt += 1
            
        calendar_data.append({
            "day": day, "date": date_str, "status": status,
            "check_in_time": record_map[date_str].check_in_time if date_str in record_map else None
        })
        
    if num_days > 0:
        val = (present_cnt / num_days) * 100.0
        pct = round(val, 2)
    else:
        pct = 0.0
        
    return {
        "summary": {
            "total_days": num_days, "present": present_cnt, "absent": absent_cnt, "on_leave": leave_cnt,
            "attendance_percentage": pct
        },
        "calendar": calendar_data
    }

# LEAVES
@router.get("/leaves")
async def get_leaves(student_id: Optional[str] = None, status: Optional[str] = None, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    # If not staff, can only see own leaves
    if current_user["role"] == "student":
        student_id = current_user.get("student_id")
    elif "view_students" not in current_user.get("permissions", []) and current_user["role"] != "admin":
        raise HTTPException(403, "Access denied")
    query = db.query(DBLeave)
    if student_id: query = query.filter(DBLeave.student_id == student_id)
    if status: query = query.filter(DBLeave.status == status)
    return [{c.name: getattr(L, c.name) for c in L.__table__.columns} for L in query.all()]

@router.post("/leaves")
async def create_leave(leave_data: LeaveCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    leave = DBLeave(id=str(uuid.uuid4()), created_at=datetime.now(timezone.utc), **leave_data.model_dump())
    db.add(leave)
    db.commit()
    return {c.name: getattr(leave, c.name) for c in leave.__table__.columns}

@router.put("/leaves/{leave_id}/approve")
async def approve_leave(leave_id: str, current_user: dict = Depends(PermissionChecker("edit_students")), db: Session = Depends(get_db)):
    leave = db.query(DBLeave).filter(DBLeave.id == leave_id).first()
    if not leave: raise HTTPException(404, "Not found")
    leave.status = "approved"
    leave.approved_by = current_user.get("id")
    
    n = DBNotification(
        id=str(uuid.uuid4()), recipient_type="student", recipient_id=leave.student_id,
        message=f"Leave approved", notification_type="leave", created_at=datetime.now(timezone.utc)
    )
    db.add(n)
    db.commit()
    return {"message": "Approved"}

@router.put("/leaves/{leave_id}/reject")
async def reject_leave(leave_id: str, current_user: dict = Depends(PermissionChecker("edit_students")), db: Session = Depends(get_db)):
    leave = db.query(DBLeave).filter(DBLeave.id == leave_id).first()
    if not leave: raise HTTPException(404, "Not found")
    leave.status = "rejected"
    leave.approved_by = current_user.get("id")
    db.commit()
    return {"message": "Rejected"}

# NOTIFICATIONS
@router.get("/notifications")
async def get_notifications(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    notifs = db.query(DBNotification).order_by(DBNotification.created_at.desc()).all()
    return [{c.name: getattr(n, c.name) for c in n.__table__.columns} for n in notifs]
