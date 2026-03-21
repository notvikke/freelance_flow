from typing import Optional, List
from datetime import date, datetime
from pydantic import BaseModel, EmailStr, ConfigDict, Field

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: str
    user_name: str

class TokenData(BaseModel):
    email: Optional[str] = None

class TimeLogBase(BaseModel):
    hours_logged: float
    is_billable: bool = True
    description: Optional[str] = None
    log_date: Optional[date] = None

class TimeLogCreate(TimeLogBase):
    project_id: str

class TimeLog(TimeLogBase):
    id: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ProjectBase(BaseModel):
    name: str
    contract_value: float
    currency: str = "USD"
    exchange_rate: float = 1.0
    platform_fee_percent: float = 0.0
    probability_score: float = 1.0
    status: str = "active"
    start_date: Optional[date] = None
    end_date: Optional[date] = None

class ProjectCreate(ProjectBase):
    pass

class Project(ProjectBase):
    id: str
    user_id: str
    created_at: datetime
    # time_logs: List[TimeLog] = [] # potential circular dependency if not careful
    model_config = ConfigDict(from_attributes=True)

class TaxRuleBase(BaseModel):
    name: str
    rate_percent: float

class TaxRuleCreate(TaxRuleBase):
    pass

class TaxRule(TaxRuleBase):
    id: str
    user_id: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    currency: str = "USD"
    tax_bracket_percent: float = 0.0

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: str
    created_at: datetime
    projects: List[Project] = Field(default_factory=list)
    tax_rules: List[TaxRule] = Field(default_factory=list)
    model_config = ConfigDict(from_attributes=True)

# Forecast Schemas
class ForecastRequest(BaseModel):
    months_history: int = 6
    include_pipeline: bool = True

class ForecastResponse(BaseModel):
    forecasted_revenue_q1: float
    predicted_tax_bill: float
    confidence_score: float

# Stats Schemas
class RealHourlyRateResponse(BaseModel):
    nominal_hourly_rate: float
    real_hourly_rate: float
    total_hours_logged: float
    unpaid_hours: float
    effective_tax_rate: float
    currency: str
