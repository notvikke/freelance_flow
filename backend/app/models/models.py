from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Float, DECIMAL, Date, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    currency = Column(String, default="USD")
    tax_bracket_percent = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    projects = relationship("Project", back_populates="user")
    tax_rules = relationship("TaxRule", back_populates="user")


class TaxRule(Base):
    __tablename__ = "tax_rules"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    name = Column(String, nullable=False)
    rate_percent = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="tax_rules")


class Project(Base):
    __tablename__ = "projects"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    name = Column(String, nullable=False)
    contract_value = Column(Float, nullable=False)
    currency = Column(String, default="USD", nullable=False)
    exchange_rate = Column(Float, default=1.0)
    platform_fee_percent = Column(Float, default=0.0)
    probability_score = Column(Float, default=1.0)
    status = Column(String, default="active") # pipeline, active, completed, cancelled
    start_date = Column(Date)
    end_date = Column(Date)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="projects")
    time_logs = relationship("TimeLog", back_populates="project")


class TimeLog(Base):
    __tablename__ = "time_logs"

    id = Column(String, primary_key=True, default=generate_uuid)
    project_id = Column(String, ForeignKey("projects.id"))
    hours_logged = Column(Float, nullable=False)
    is_billable = Column(Boolean, default=True)
    log_date = Column(Date, server_default=func.current_date())
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", back_populates="time_logs")
