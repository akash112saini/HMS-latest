from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from schemas import BuildingCreate, FloorCreate, RoomCreate, MessMenuCreate
from database import get_db, DBBuilding, DBFloor, DBRoom, DBStudent, DBMessMenu
from auth_utils import require_admin, get_current_user, PermissionChecker
import uuid
from typing import Optional
from datetime import datetime, timezone

router = APIRouter(prefix="/api", tags=["facilities"])

# BUILDINGS
@router.get("/buildings")
async def get_buildings(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if not any(p in current_user.get("permissions", []) for p in ["view_rooms", "manage_rooms", "allocate_rooms"]) and current_user["role"] != "admin":
        raise HTTPException(403, "Access denied")
    buildings = db.query(DBBuilding).all()
    return [{c.name: getattr(b, c.name) for c in b.__table__.columns} for b in buildings]

@router.post("/buildings")
async def create_building(building_data: BuildingCreate, current_user: dict = Depends(PermissionChecker("manage_rooms")), db: Session = Depends(get_db)):
    building_id = str(uuid.uuid4())
    building = DBBuilding(id=building_id, created_at=datetime.now(timezone.utc), **building_data.model_dump())
    db.add(building)
    db.commit()
    return {c.name: getattr(building, c.name) for c in building.__table__.columns}

@router.put("/buildings/{building_id}")
async def update_building(building_id: str, b_data: BuildingCreate, current_user: dict = Depends(PermissionChecker("manage_rooms")), db: Session = Depends(get_db)):
    b = db.query(DBBuilding).filter(DBBuilding.id == building_id).first()
    if not b: raise HTTPException(404, "Not found")
    for k, v in b_data.model_dump().items(): setattr(b, k, v)
    db.commit()
    return {"message": "Updated"}

@router.delete("/buildings/{building_id}")
async def delete_building(building_id: str, current_user: dict = Depends(PermissionChecker("manage_rooms")), db: Session = Depends(get_db)):
    b = db.query(DBBuilding).filter(DBBuilding.id == building_id).first()
    if not b: raise HTTPException(404, "Not found")
    db.delete(b)
    db.commit()
    return {"message": "Deleted"}

# FLOORS
@router.get("/floors")
async def get_floors(building_id: Optional[str] = None, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if not any(p in current_user.get("permissions", []) for p in ["view_rooms", "manage_rooms", "allocate_rooms"]) and current_user["role"] != "admin":
        raise HTTPException(403, "Access denied")
    query = db.query(DBFloor)
    if building_id:
        query = query.filter(DBFloor.building_id == building_id)
    return [{c.name: getattr(f, c.name) for c in f.__table__.columns} for f in query.all()]

@router.post("/floors")
async def create_floor(floor_data: FloorCreate, current_user: dict = Depends(PermissionChecker("manage_rooms")), db: Session = Depends(get_db)):
    floor = DBFloor(id=str(uuid.uuid4()), **floor_data.model_dump())
    db.add(floor)
    db.commit()
    return {c.name: getattr(floor, c.name) for c in floor.__table__.columns}

# ROOMS
@router.get("/rooms")
async def get_rooms(building_id: Optional[str] = None, floor_id: Optional[str] = None, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if not any(p in current_user.get("permissions", []) for p in ["view_rooms", "manage_rooms", "allocate_rooms"]) and current_user["role"] != "admin":
        raise HTTPException(403, "Access denied")
    query = db.query(DBRoom)
    if building_id: query = query.filter(DBRoom.building_id == building_id)
    if floor_id: query = query.filter(DBRoom.floor_id == floor_id)
    return [{c.name: getattr(r, c.name) for c in r.__table__.columns} for r in query.all()]

@router.post("/rooms")
async def create_room(room_data: RoomCreate, current_user: dict = Depends(PermissionChecker("manage_rooms")), db: Session = Depends(get_db)):
    room = DBRoom(id=str(uuid.uuid4()), **room_data.model_dump())
    db.add(room)
    db.commit()
    return {c.name: getattr(room, c.name) for c in room.__table__.columns}

@router.put("/rooms/{room_id}")
async def update_room(room_id: str, room_data: RoomCreate, current_user: dict = Depends(PermissionChecker("manage_rooms")), db: Session = Depends(get_db)):
    r = db.query(DBRoom).filter(DBRoom.id == room_id).first()
    if not r: raise HTTPException(404, "Not found")
    for k, v in room_data.model_dump().items(): setattr(r, k, v)
    db.commit()
    return {"message": "Updated"}

@router.post("/rooms/{room_id}/allocate")
async def allocate_room(room_id: str, student_id: str, current_user: dict = Depends(PermissionChecker("allocate_rooms")), db: Session = Depends(get_db)):
    r = db.query(DBRoom).filter(DBRoom.id == room_id).first()
    s = db.query(DBStudent).filter(DBStudent.id == student_id).first()
    if not r or not s: raise HTTPException(404, "Not found")
    if r.current_occupancy >= r.capacity: raise HTTPException(400, "Full")
    
    s.room_id = room_id
    r.current_occupancy += 1
    db.commit()
    return {"message": "Allocated"}

@router.post("/rooms/{room_id}/deallocate")
async def deallocate_room(room_id: str, student_id: str, current_user: dict = Depends(PermissionChecker("allocate_rooms")), db: Session = Depends(get_db)):
    r = db.query(DBRoom).filter(DBRoom.id == room_id).first()
    s = db.query(DBStudent).filter(DBStudent.id == student_id).first()
    if s: s.room_id = None
    if r: r.current_occupancy -= 1
    db.commit()
    return {"message": "Deallocated"}

# MESS MENU
@router.get("/mess-menu")
async def get_mess_menu(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    menu = db.query(DBMessMenu).all()
    return [{c.name: getattr(m, c.name) for c in m.__table__.columns} for m in menu]

@router.post("/mess-menu")
async def create_or_update_menu(menu_data: MessMenuCreate, current_user: dict = Depends(PermissionChecker("manage_rooms")), db: Session = Depends(get_db)):
    day = menu_data.day.lower()
    menu = db.query(DBMessMenu).filter(DBMessMenu.day == day).first()
    if menu:
        for k, v in menu_data.model_dump().items(): setattr(menu, k, v)
        menu.updated_at = datetime.now(timezone.utc)
    else:
        menu = DBMessMenu(id=str(uuid.uuid4()), updated_at=datetime.now(timezone.utc), **menu_data.model_dump())
        menu.day = day
        db.add(menu)
    db.commit()
    return {c.name: getattr(menu, c.name) for c in menu.__table__.columns}
