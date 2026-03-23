# Enhanced Attendance System - Technical Documentation

## Overview
The enhanced attendance system provides three core features:
1. **Daily Live Attendance** - Real-time checkbox-based attendance marking
2. **Historical Attendance** - Date picker for viewing/editing past records
3. **Individual Student View** - Monthly calendar view per student

---

## Database Schema (MongoDB Collections)

### 1. Students Collection
```javascript
{
  "_id": ObjectId,
  "id": "uuid-string",           // Unique student ID
  "name": "Rahul Sharma",
  "email": "rahul@student.com",
  "mobile": "9876543210",
  "parent_name": "Mr. Sharma",
  "parent_mobile": "9876543211",
  "address": "Delhi",
  "college_id": "STU001",        // Biometric device employee_id
  "room_id": "uuid-room-ref",    // Reference to room
  "is_active": true,
  "created_at": ISODate
}
```

### 2. Attendance Collection
```javascript
{
  "_id": ObjectId,
  "id": "uuid-string",           // Unique attendance record ID
  "student_id": "uuid-student",  // Reference to student
  "date": "2026-01-23",          // Date in YYYY-MM-DD format
  "status": "present",           // "present" | "absent" | "leave"
  "check_in_time": "08:30:00",   // HH:MM:SS format
  "check_out_time": "18:00:00",  // HH:MM:SS format
  "biometric_id": "STU001",      // From biometric device (optional)
  "created_at": ISODate
}

// Indexes for performance
db.attendance.createIndex({ "student_id": 1, "date": 1 }, { unique: true })
db.attendance.createIndex({ "date": 1 })
```

### SQL Equivalent Schema (for reference)
```sql
-- Students Table
CREATE TABLE students (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    parent_name VARCHAR(100),
    parent_mobile VARCHAR(15),
    address TEXT,
    college_id VARCHAR(50),  -- Biometric ID
    room_id VARCHAR(36) REFERENCES rooms(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance Table
CREATE TABLE attendance (
    id VARCHAR(36) PRIMARY KEY,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id),
    date DATE NOT NULL,
    status ENUM('present', 'absent', 'leave') NOT NULL DEFAULT 'absent',
    check_in_time TIME,
    check_out_time TIME,
    biometric_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_attendance (student_id, date)
);

-- Index for faster queries
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_attendance_student ON attendance(student_id);
```

---

## Backend API Endpoints (FastAPI)

### 1. Get Daily Attendance
```
GET /api/attendance/daily/{date}
Authorization: Bearer {token}

Response:
[
  {
    "student_id": "uuid",
    "student_name": "Rahul Sharma",
    "email": "rahul@student.com",
    "mobile": "9876543210",
    "room_id": "uuid",
    "is_present": true,
    "check_in_time": "08:30:00",
    "check_out_time": null,
    "attendance_id": "uuid"
  }
]
```

### 2. Toggle Single Attendance
```
POST /api/attendance/toggle
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "student_id": "uuid",
  "date": "2026-01-23",
  "is_present": true
}

Response:
{
  "message": "Attendance recorded as present",
  "attendance_id": "uuid"
}
```

### 3. Bulk Update Attendance
```
POST /api/attendance/bulk
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "date": "2026-01-23",
  "attendance_list": [
    {"student_id": "uuid1", "date": "2026-01-23", "is_present": true},
    {"student_id": "uuid2", "date": "2026-01-23", "is_present": false}
  ]
}

Response:
{
  "message": "Bulk update complete",
  "updated": 5,
  "created": 3
}
```

### 4. Get Student Monthly Attendance
```
GET /api/attendance/student/{student_id}/monthly?year=2026&month=1
Authorization: Bearer {token}

Response:
{
  "student": {"id": "uuid", "name": "Rahul", "email": "..."},
  "year": 2026,
  "month": 1,
  "calendar": [
    {"date": "2026-01-01", "day": 1, "status": "present", "check_in_time": "08:30"},
    {"date": "2026-01-02", "day": 2, "status": "absent", "check_in_time": null},
    ...
  ],
  "summary": {
    "total_days": 31,
    "present": 20,
    "absent": 8,
    "on_leave": 3,
    "attendance_percentage": 64.52
  }
}
```

---

## Frontend State Management (React)

### Component State
```javascript
// Attendance.js State
const [students, setStudents] = useState([]);           // All students with attendance
const [report, setReport] = useState(null);             // Summary stats
const [loading, setLoading] = useState(true);
const [selectedDate, setSelectedDate] = useState(today); // Date picker value
const [isToday, setIsToday] = useState(true);           // Live mode indicator

// Modal State
const [showStudentModal, setShowStudentModal] = useState(false);
const [selectedStudent, setSelectedStudent] = useState(null);
const [monthlyData, setMonthlyData] = useState(null);
const [modalYear, setModalYear] = useState(currentYear);
const [modalMonth, setModalMonth] = useState(currentMonth);
```

### Optimistic Update Pattern
```javascript
const handleToggleAttendance = async (studentId, currentStatus) => {
  const newStatus = !currentStatus;
  
  // 1. Optimistic update (instant UI feedback)
  setStudents(prev => 
    prev.map(s => 
      s.student_id === studentId 
        ? { ...s, is_present: newStatus }
        : s
    )
  );

  try {
    // 2. API call
    await attendanceAPI.toggle({
      student_id: studentId,
      date: selectedDate,
      is_present: newStatus
    });
    
    // 3. Show success toast
    toast.success(`Marked as ${newStatus ? 'Present' : 'Absent'}`);
    
    // 4. Refresh report stats
    const reportRes = await attendanceAPI.getReport(selectedDate);
    setReport(reportRes.data);
  } catch (error) {
    // 5. Revert on error
    setStudents(prev => 
      prev.map(s => 
        s.student_id === studentId 
          ? { ...s, is_present: currentStatus }
          : s
      )
    );
    toast.error('Failed to update attendance');
  }
};
```

---

## Backend Logic (Python/FastAPI)

### Toggle Attendance Endpoint
```python
@api_router.post("/attendance/toggle")
async def toggle_attendance(data: AttendanceToggle, current_user: dict = Depends(require_admin)):
    """Toggle a single student's attendance for a specific date"""
    
    # Check for existing record
    existing = await db.attendance.find_one(
        {"student_id": data.student_id, "date": data.date}, 
        {"_id": 0}
    )
    
    current_time = datetime.now(timezone.utc).strftime("%H:%M:%S")
    
    if existing:
        # UPDATE existing record
        new_status = "present" if data.is_present else "absent"
        update_data = {"status": new_status}
        
        # Add check-in time if marking present and not already set
        if data.is_present and not existing.get("check_in_time"):
            update_data["check_in_time"] = current_time
            
        await db.attendance.update_one(
            {"id": existing["id"]},
            {"$set": update_data}
        )
        return {"message": f"Attendance updated to {new_status}", "attendance_id": existing["id"]}
    else:
        # CREATE new record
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
```

### Monthly Calendar Endpoint
```python
@api_router.get("/attendance/student/{student_id}/monthly")
async def get_student_monthly_attendance(
    student_id: str, 
    year: int, 
    month: int, 
    current_user: dict = Depends(get_current_user)
):
    import calendar
    
    # Get days in month
    _, last_day = calendar.monthrange(year, month)
    start_date = f"{year}-{month:02d}-01"
    end_date = f"{year}-{month:02d}-{last_day:02d}"
    
    # Query attendance records for the month
    attendance_records = await db.attendance.find({
        "student_id": student_id,
        "date": {"$gte": start_date, "$lte": end_date}
    }, {"_id": 0}).to_list(31)
    
    # Build calendar data
    attendance_map = {a["date"]: a for a in attendance_records}
    calendar_data = []
    
    for day in range(1, last_day + 1):
        date_str = f"{year}-{month:02d}-{day:02d}"
        attendance = attendance_map.get(date_str)
        calendar_data.append({
            "date": date_str,
            "day": day,
            "status": attendance.get("status") if attendance else None,
            "check_in_time": attendance.get("check_in_time") if attendance else None
        })
    
    # Calculate summary
    present_days = len([a for a in attendance_records if a["status"] == "present"])
    
    return {
        "calendar": calendar_data,
        "summary": {
            "total_days": last_day,
            "present": present_days,
            "attendance_percentage": round((present_days / last_day * 100), 2)
        }
    }
```

---

## Features Summary

| Feature | Description | Implementation |
|---------|-------------|----------------|
| Live Attendance | Real-time checkbox marking | Optimistic updates with API sync |
| Date Picker | Historical record access | Query by date parameter |
| Checkbox Toggle | Instant mark present/absent | Toggle API endpoint |
| Mark All Present | Bulk operation | Bulk update API |
| Student Click | Open monthly calendar | Modal with calendar view |
| Month Navigation | Browse attendance history | Year/month parameter |
| Attendance Stats | Present/Absent/Leave counts | Aggregation query |
| Biometric Ready | API for device integration | Separate biometric endpoint |

---

## Files Modified/Created

1. `/app/backend/server.py` - Added enhanced attendance APIs
2. `/app/frontend/src/lib/api.js` - Added new API methods
3. `/app/frontend/src/pages/Attendance.js` - Complete UI rewrite
