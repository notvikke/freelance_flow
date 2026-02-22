from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import models
from ..schemas import schemas
from ..services import forecast
from typing import List

router = APIRouter(
    prefix="/projects",
    tags=["projects"]
)

@router.post("/", response_model=schemas.Project)
def create_project(project: schemas.ProjectCreate, user_id: str, db: Session = Depends(get_db)):
    # Simple check if user exists
    db_project = models.Project(**project.dict(), user_id=user_id)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

@router.get("/", response_model=List[schemas.Project])
def read_projects(user_id: str, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    projects = db.query(models.Project).filter(models.Project.user_id == user_id).offset(skip).limit(limit).all()
    return projects

@router.post("/{project_id}/time-logs", response_model=schemas.TimeLog)
def create_time_log(project_id: str, time_log: schemas.TimeLogCreate, db: Session = Depends(get_db)):
    # Verify exact project exists
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    db_time_log = models.TimeLog(**time_log.dict(exclude={'project_id'}), project_id=project_id)
    db.add(db_time_log)
    db.commit()
    db.refresh(db_time_log)
    return db_time_log

@router.post("/forecast", response_model=schemas.ForecastResponse)
def get_forecast(request: schemas.ForecastRequest, user_id: str, db: Session = Depends(get_db)):
    result = forecast.generate_forecast(db, user_id, request.months_history, request.include_pipeline)
    if not result:
        raise HTTPException(status_code=404, detail="User not found or insufficient data")
    return result
