from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..models import models
from ..schemas import schemas
from ..services import stats
from .. import auth

router = APIRouter(
    prefix="/stats",
    tags=["stats"]
)

@router.get("/real-hourly-rate", response_model=schemas.RealHourlyRateResponse)
def get_real_hourly_rate(
    project_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    result = stats.calculate_real_hourly_rate(db, current_user.id, project_id)
    if not result:
         raise HTTPException(status_code=404, detail="Stats could not be calculated")
    return result
