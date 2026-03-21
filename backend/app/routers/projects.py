from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import models
from ..schemas import schemas
from ..services import forecast
from .. import auth
from typing import List

router = APIRouter(
    prefix="/projects",
    tags=["projects"]
)

@router.post("/", response_model=schemas.Project)
def create_project(
    project: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    db_project = models.Project(**project.model_dump(), user_id=current_user.id)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

@router.get("/", response_model=List[schemas.Project])
def read_projects(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    projects = db.query(models.Project).filter(models.Project.user_id == current_user.id).offset(skip).limit(limit).all()
    return projects

@router.post("/{project_id}/time-logs", response_model=schemas.TimeLog)
def create_time_log(
    project_id: str,
    time_log: schemas.TimeLogCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    # Verify exact project exists
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")
    if db_project.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to log time for this project")
        
    db_time_log = models.TimeLog(**time_log.model_dump(exclude={'project_id'}), project_id=project_id)
    db.add(db_time_log)
    db.commit()
    db.refresh(db_time_log)
    return db_time_log

@router.post("/forecast", response_model=schemas.ForecastResponse)
def get_forecast(
    request: schemas.ForecastRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    result = forecast.generate_forecast(db, current_user.id, request.months_history, request.include_pipeline)
    if not result:
         raise HTTPException(status_code=404, detail="User not found or insufficient data")
    return result
