from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db, DBTermsAndConditions
from schemas import TermsAndConditionsUpdate
from auth_utils import require_admin, PermissionChecker
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/api/terms", tags=["terms"])

@router.get("")
async def get_terms(db: Session = Depends(get_db)):
    terms = db.query(DBTermsAndConditions).first()
    if not terms:
        # Create default if not exists
        terms = DBTermsAndConditions(
            id=str(uuid.uuid4()),
            content="Standard Terms and Conditions for HMS.",
            updated_at=datetime.now(timezone.utc)
        )
        db.add(terms)
        db.commit()
        db.refresh(terms)
    return {
        "id": terms.id,
        "content": terms.content,
        "updated_at": terms.updated_at
    }

@router.put("")
async def update_terms(data: TermsAndConditionsUpdate, current_user: dict = Depends(PermissionChecker("manage_settings")), db: Session = Depends(get_db)):
    terms = db.query(DBTermsAndConditions).first()
    if not terms:
        terms = DBTermsAndConditions(id=str(uuid.uuid4()))
        db.add(terms)
    
    terms.content = data.content
    terms.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"message": "Terms updated successfully"}
