import os
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from database import get_db, DBUser, DBStudent, DBRole

JWT_SECRET = os.environ.get('JWT_SECRET', 'hms-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24
security = HTTPBearer()

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = db.query(DBUser).filter(DBUser.id == payload["user_id"]).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        # Fetch role permissions
        role_data = db.query(DBRole).filter(DBRole.name == user.role).first()
        permissions = role_data.permissions if role_data else []
        
        # Return user as dictionary to match original format
        user_dict = {
            "id": user.id, "email": user.email, "name": user.name, 
            "role": user.role, "force_password_change": user.force_password_change,
            "student_id": user.student_id, "password_hash": user.password_hash,
            "permissions": permissions
        }
        return user_dict
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

class PermissionChecker:
    def __init__(self, required_permission: str):
        self.required_permission = required_permission

    def __call__(self, current_user: dict = Depends(get_current_user)):
        # Admin bypasses all checks
        if current_user.get("role") == "admin" or "all" in current_user.get("permissions", []):
            return current_user
            
        if self.required_permission not in current_user.get("permissions", []):
            raise HTTPException(
                status_code=403, 
                detail=f"Missing required permission: {self.required_permission}"
            )
        return current_user
