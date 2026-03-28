from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db, DBUser
from auth_utils import require_admin, PermissionChecker
from schemas import UserCreate, UserBase
from typing import List
import uuid
import bcrypt
from datetime import datetime, timezone

router = APIRouter(prefix="/api/users", tags=["users"])

@router.get("/", response_model=List[dict])
async def get_users(current_user: dict = Depends(PermissionChecker("view_staff")), db: Session = Depends(get_db)):
    users = db.query(DBUser).all()
    return [{
        "id": u.id,
        "email": u.email,
        "name": u.name,
        "role": u.role,
        "is_active": u.is_active,
        "created_at": u.created_at
    } for u in users]

@router.post("/")
async def create_user(user_data: UserCreate, current_user: dict = Depends(PermissionChecker("manage_staff")), db: Session = Depends(get_db)):
    existing = db.query(DBUser).filter(DBUser.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")
    
    hashed_password = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    new_user = DBUser(
        id=str(uuid.uuid4()),
        email=user_data.email,
        name=user_data.name,
        role=user_data.role,
        password_hash=hashed_password,
        created_at=datetime.now(timezone.utc)
    )
    db.add(new_user)
    db.commit()
    return {"message": "User created successfully", "id": new_user.id}

@router.put("/{user_id}")
async def update_user(user_id: str, user_data: dict, current_user: dict = Depends(PermissionChecker("manage_staff")), db: Session = Depends(get_db)):
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if "name" in user_data: user.name = user_data["name"]
    if "role" in user_data: user.role = user_data["role"]
    if "is_active" in user_data: user.is_active = user_data["is_active"]
    
    if "password" in user_data and user_data["password"]:
        user.password_hash = bcrypt.hashpw(user_data["password"].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    db.commit()
    return {"message": "User updated successfully"}

@router.delete("/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(PermissionChecker("manage_staff")), db: Session = Depends(get_db)):
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.id == current_user["id"]:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
        
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}
