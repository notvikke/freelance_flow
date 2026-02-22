from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas import schemas
from ..services import stats

router = APIRouter(
    prefix="/stats",
    tags=["stats"]
)

@router.get("/real-hourly-rate", response_model=schemas.RealHourlyRateResponse)
def get_real_hourly_rate(user_id: str, project_id: str = None, db: Session = Depends(get_db)):
    # Ideally user_id comes from Auth token, passing as query param for MVP simplicity
    result = stats.calculate_real_hourly_rate(db, user_id, project_id)
    if not result:
         raise HTTPException(status_code=404, detail="Stats could not be calculated")
    return result
