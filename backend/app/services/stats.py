from sqlalchemy.orm import Session
from ..models import models
from sqlalchemy import func
from typing import Optional

def calculate_real_hourly_rate(db: Session, user_id: str, project_id: Optional[str] = None):
    # 1. Base Query for Projects
    query = db.query(models.Project).filter(models.Project.user_id == user_id)
    if project_id:
        query = query.filter(models.Project.id == project_id)
    
    projects = query.all()
    
    gross_income = 0.0
    platform_fees = 0.0
    
    project_ids = [p.id for p in projects]
    
    # Calculate Gross and Fees
    for p in projects:
        val = p.contract_value * p.exchange_rate
        gross_income += val
        platform_fees += val * (p.platform_fee_percent / 100.0)

    # 2. Get User Tax Rate
    user = db.query(models.User).filter(models.User.id == user_id).first()
    tax_rate = user.tax_bracket_percent if user else 0.0
    
    taxes = gross_income * (tax_rate / 100.0)
    net_income = gross_income - platform_fees - taxes

    # 3. Total Hours (Billable + Non-Billable)
    hours_query = db.query(func.sum(models.TimeLog.hours_logged)).filter(
        models.TimeLog.project_id.in_(project_ids)
    )
    total_hours = hours_query.scalar() or 0.0
    
    # 4. Unpaid Hours (Non-billable)
    unpaid_query = db.query(func.sum(models.TimeLog.hours_logged)).filter(
        models.TimeLog.project_id.in_(project_ids),
        models.TimeLog.is_billable == False
    )
    unpaid_hours = unpaid_query.scalar() or 0.0
    
    # Rates
    nominal_rate = 0.0
    real_rate = 0.0
    
    if total_hours > 0:
        real_rate = net_income / total_hours
        
    # Nominal could be defined as Contract Value / Billable Hours? 
    # Or just sum of hourly rates if they were hourly projects?
    # For fixed price, it's Contract / Billable.
    billable_hours = total_hours - unpaid_hours
    if billable_hours > 0:
        nominal_rate = gross_income / billable_hours

    return {
        "nominal_hourly_rate": round(nominal_rate, 2),
        "real_hourly_rate": round(real_rate, 2),
        "total_hours_logged": total_hours,
        "unpaid_hours": unpaid_hours,
        "effective_tax_rate": tax_rate,
        "currency": user.currency if user else "USD"
    }
