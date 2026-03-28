from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db, DBRole
from schemas import RoleCreate, RoleUpdate
from auth_utils import require_admin, get_current_user, PermissionChecker
import uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/api/roles", tags=["roles"])

@router.get("")
async def get_roles(current_user: dict = Depends(PermissionChecker("view_roles")), db: Session = Depends(get_db)):
    # Any authenticated user should probably be able to see roles, or at least admin/staff
    # For simplicity, returning all roles
    roles = db.query(DBRole).all()
    return roles

@router.post("")
async def create_role(role_data: RoleCreate, current_user: dict = Depends(PermissionChecker("manage_roles")), db: Session = Depends(get_db)):
    existing = db.query(DBRole).filter(DBRole.name == role_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Role with this name already exists")
    
    role = DBRole(
        id=str(uuid.uuid4()),
        name=role_data.name,
        description=role_data.description,
        permissions=role_data.permissions,
        created_at=datetime.now(timezone.utc)
    )
    db.add(role)
    db.commit()
    db.refresh(role)
    return role

@router.put("/{role_id}")
async def update_role(role_id: str, role_data: RoleUpdate, current_user: dict = Depends(PermissionChecker("manage_roles")), db: Session = Depends(get_db)):
    role = db.query(DBRole).filter(DBRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    if role_data.name is not None:
        if role_data.name != role.name:
            existing = db.query(DBRole).filter(DBRole.name == role_data.name).first()
            if existing:
                raise HTTPException(status_code=400, detail="Role name already in use")
        role.name = role_data.name
    
    if role_data.description is not None:
        role.description = role_data.description
    
    if role_data.permissions is not None:
        role.permissions = role_data.permissions
        
    db.commit()
    return {"message": "Role updated successfully"}

@router.delete("/{role_id}")
async def delete_role(role_id: str, current_user: dict = Depends(PermissionChecker("manage_roles")), db: Session = Depends(get_db)):
    role = db.query(DBRole).filter(DBRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
        
    # Prevent deleting critical roles if necessary, e.g., 'admin'
    if role.name.lower() in ["admin", "manager", "warden", "student"]:
        raise HTTPException(status_code=400, detail="Cannot delete default system roles")

    db.delete(role)
    db.commit()
    return {"message": "Role deleted successfully"}
