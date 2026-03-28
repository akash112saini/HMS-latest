from fastapi import FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware
import os
import logging
from dotenv import load_dotenv
from pathlib import Path

# Load env variables before importing database
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env', override=True)

from database import engine, Base
from routers.auth import router as auth_router
from routers.students import router as students_router
from routers.facilities import router as facilities_router
from routers.finance import router as finance_router
from routers.records import router as records_router
from routers.dashboard import router as dashboard_router
from routers.seed import router as seed_router
from routers.student_panel import router as student_panel_router
from routers.users import router as users_router
from routers.roles import router as roles_router
from routers.terms import router as terms_router
import time

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Hostel Management System API (MySQL Version)")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(students_router)
app.include_router(facilities_router)
app.include_router(finance_router)
app.include_router(records_router)
app.include_router(dashboard_router)
app.include_router(seed_router)
app.include_router(student_panel_router)
app.include_router(users_router)
app.include_router(roles_router)
app.include_router(terms_router)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
