from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from schemas import UserCreate, UserLogin, ChangePasswordRequest
from database import get_db, DBUser, DBStudent, DBRole
from auth_utils import hash_password, verify_password, create_token, get_current_user
import uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register")
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(DBUser).filter(DBUser.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    db_user = DBUser(
        id=user_id,
        email=user_data.email,
        name=user_data.name,
        role=user_data.role,
        password_hash=hash_password(user_data.password),
        created_at=datetime.now(timezone.utc)
    )
    db.add(db_user)
    db.commit()
    
    token = create_token(user_id, db_user.role)
    return {"token": token, "user": {"id": user_id, "email": db_user.email, "name": db_user.name, "role": db_user.role}}

@router.post("/login")
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = db.query(DBUser).filter(DBUser.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user.id, user.role)
    
    # Get student_id if user is a student
    student_id = user.student_id
    if not student_id and user.role == "student":
        student = db.query(DBStudent).filter(DBStudent.email == user.email).first()
        if student:
            student_id = student.id
            user.student_id = student_id
            db.commit()
            
    return {
        "token": token, 
        "user": {
            "id": user.id, 
            "email": user.email, 
            "name": user.name, 
            "role": user.role,
            "force_password_change": user.force_password_change,
            "student_id": student_id,
            "permissions": db.query(DBRole).filter(DBRole.name == user.role).first().permissions if db.query(DBRole).filter(DBRole.name == user.role).first() else []
        }
    }

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    student_id = current_user.get("student_id")
    if not student_id and current_user["role"] == "student":
        student = db.query(DBStudent).filter(DBStudent.email == current_user["email"]).first()
        if student:
            student_id = student.id
            db_user = db.query(DBUser).filter(DBUser.id == current_user["id"]).first()
            if db_user:
                db_user.student_id = student_id
                db.commit()
    
    return {
        "id": current_user["id"], 
        "email": current_user["email"], 
        "name": current_user["name"], 
        "role": current_user["role"],
        "force_password_change": current_user.get("force_password_change", False),
        "student_id": student_id,
        "permissions": current_user.get("permissions", [])
    }

@router.post("/change-password")
async def change_password(data: ChangePasswordRequest, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="New password and confirm password do not match")
    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    
    if not verify_password(data.current_password, current_user.get("password_hash", "")):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    db_user = db.query(DBUser).filter(DBUser.id == current_user["id"]).first()
    if db_user:
        db_user.password_hash = hash_password(data.new_password)
        db_user.force_password_change = False
        db.commit()
    
    return {"message": "Password changed successfully"}
