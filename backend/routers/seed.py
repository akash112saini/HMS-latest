from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db, DBUser, DBBuilding, DBFloor, DBRoom, DBStudent, DBMessMenu, DBRole
from auth_utils import hash_password
import uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/api", tags=["seed"])

@router.post("/seed")
async def seed_data(db: Session = Depends(get_db)):
    existing_admin = db.query(DBUser).filter(DBUser.email == "admin@hms.com").first()
    if not existing_admin:
        admin_id = str(uuid.uuid4())
        admin = DBUser(
            id=admin_id, email="admin@hms.com", name="Admin User", role="admin",
            password_hash=hash_password("admin123"), created_at=datetime.now(timezone.utc)
        )
        db.add(admin)
        db.commit()
    
    # Seed standard roles if not present
    roles_data = [
        {"name": "admin", "description": "Full system access", "permissions": ["all"]},
        {"name": "manager", "description": "Manage financial records and reports", "permissions": [
            "view_finance", "manage_fees", "record_payments", "view_reports", "view_students", "view_rooms"
        ]},
        {"name": "warden", "description": "Manage hostel operations and attendance", "permissions": [
            "view_attendance", "mark_attendance", 
            "view_students", "create_students", "edit_students", 
            "view_rooms", "allocate_rooms"
        ]},
        {"name": "student", "description": "Basic student portal access", "permissions": ["view_profile", "mark_attendance"]}
    ]
    
    for r in roles_data:
        existing_role = db.query(DBRole).filter(DBRole.name == r["name"]).first()
        if not existing_role:
            db.add(DBRole(id=str(uuid.uuid4()), created_at=datetime.now(timezone.utc), **r))
        
    db.commit()
    
    buildings_data = [
        {"name": "Block A - Boys Hostel", "total_floors": 4, "address": "North Campus"},
        {"name": "Block B - Girls Hostel", "total_floors": 4, "address": "South Campus"}
    ]
    
    b_ids = []
    for b in buildings_data:
        bid = str(uuid.uuid4())
        b_ids.append(bid)
        db.add(DBBuilding(id=bid, created_at=datetime.now(timezone.utc), **b))
    db.commit()
    
    for i, bid in enumerate(b_ids):
        for floor_num in range(1, 5):
            fid = str(uuid.uuid4())
            db.add(DBFloor(id=fid, building_id=bid, floor_number=floor_num, name=f"Floor {floor_num}"))
            db.commit()
            
            for room_num in range(1, 6):
                db.add(DBRoom(
                    id=str(uuid.uuid4()), building_id=bid, floor_id=fid,
                    room_number=f"{floor_num}0{room_num}", capacity=2, room_type="shared", rent_amount=5000.0
                ))
            db.commit()
            
    students_data = [
        {"name": "Rahul Sharma", "email": "rahul@student.com", "mobile": "9876543210", "parent_name": "Mr. Sharma", "parent_mobile": "9876543211", "address": "Delhi", "college_id": "STU001"},
        {"name": "Priya Patel", "email": "priya@student.com", "mobile": "9876543212", "parent_name": "Mr. Patel", "parent_mobile": "9876543213", "address": "Mumbai", "college_id": "STU002"}
    ]
    
    for s in students_data:
        sid = str(uuid.uuid4())
        uid = str(uuid.uuid4())
        
        db.add(DBStudent(id=sid, user_id=uid, created_at=datetime.now(timezone.utc), **s))
        db.add(DBUser(
            id=uid, email=s["email"], name=s["name"], role="student",
            password_hash=hash_password("student123"), created_at=datetime.now(timezone.utc),
            student_id=sid
        ))
    db.commit()
    
    menu_data = [
        {"day": "monday", "breakfast": "Poha, Tea", "lunch": "Dal, Rice, Roti, Sabzi", "snacks": "Samosa, Tea", "dinner": "Paneer Curry, Roti, Rice"},
        {"day": "tuesday", "breakfast": "Idli, Sambar", "lunch": "Rajma, Rice, Roti", "snacks": "Pakora, Coffee", "dinner": "Dal Makhani, Naan"}
    ]
    
    for m in menu_data:
        db.add(DBMessMenu(id=str(uuid.uuid4()), updated_at=datetime.now(timezone.utc), **m))
    db.commit()
    
    return {"message": "Demo data seeded successfully", "admin_credentials": {"email": "admin@hms.com", "password": "admin123"}}

@router.get("/reset-admin")
async def reset_admin_get(db: Session = Depends(get_db)):
    """Emergency GET route to reset admin password from a browser"""
    user = db.query(DBUser).filter(DBUser.email == "admin@hms.com").first()
    if user:
        user.password_hash = hash_password("admin123")
        db.commit()
        return {"success": True, "message": "Password for admin@hms.com has been reset to: admin123"}
    else:
        # Create it if it doesn't exist
        admin_id = str(uuid.uuid4())
        admin = DBUser(
            id=admin_id, email="admin@hms.com", name="Admin User", role="admin",
            password_hash=hash_password("admin123"), created_at=datetime.now(timezone.utc)
        )
        db.add(admin)
        db.commit()
        return {"success": True, "message": "Admin user was missing and has now been created with password: admin123"}
