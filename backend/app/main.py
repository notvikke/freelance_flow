from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import projects, stats, auth
from .database import engine, Base
from .models import models # Must import models for Base to know about them

# Create tables (for MVP only - use Alembic for production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FreelanceFlow API",
    description="Tax and profitability forecaster for freelancers",
    version="0.1.0"
)

# CORS (Allow everything for MVP local dev)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router)
app.include_router(stats.router)
app.include_router(auth.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to FreelanceFlow API"}
