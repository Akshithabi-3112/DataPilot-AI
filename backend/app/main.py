import os
import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Response
import json
from backend.app.services.job_store import JOBS_DIR, get_job, update_job
from backend.app.services.model_storage import MODELS_DIR
from fastapi.middleware.cors import CORSMiddleware
from backend.app.api.upload import router as upload_router
from backend.app.api.analyze import router as analyze_router
from backend.app.api.train import router as train_router
from backend.app.api.predict import router as predict_router
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from backend.app.core.rate_limit import limiter

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("datapilot.api")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Model cleanup has been disabled to preserve sessionStorage persistence safely.
    logger.info("DataPilot AI API started.")
    
    # Restart recovery for abandoned jobs
    if JOBS_DIR.exists():
        for job_file in JOBS_DIR.glob("*.json"):
            job_id = job_file.stem
            try:
                job = get_job(job_id)
                if job and job.get("status") in ["pending", "running"]:
                    logger.info(f"Recovering abandoned job {job_id}")
                    update_job(job_id, "failed", error="Server process interrupted during execution")
            except Exception as e:
                logger.error(f"Skipping job {job_id} during recovery: {str(e)}")
                
    yield
    logger.info("DataPilot AI API shutting down.")

app = FastAPI(
    title="DataPilot AI API",
    version="0.1.0",
    description="Backend API for DataPilot AI",
    lifespan=lifespan
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Configure CORS
origins_str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000")
origins = [origin.strip() for origin in origins_str.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router, prefix="/api/v1")
app.include_router(analyze_router, prefix="/api/v1")
app.include_router(train_router, prefix="/api/v1")
app.include_router(predict_router, prefix="/api/v1")

@app.get("/")
def read_root():
    logger.info("Root endpoint accessed")
    return {"message": "Welcome to DataPilot AI API"}

@app.get("/health")
def health_check(response: Response):
    jobs_ok = os.access(JOBS_DIR, os.W_OK) if JOBS_DIR.exists() else False
    models_ok = os.access(MODELS_DIR, os.W_OK) if MODELS_DIR.exists() else False
    
    if jobs_ok and models_ok:
        return {
            "status": "healthy",
            "service": "DataPilot AI API"
        }
    else:
        response.status_code = 503
        return {
            "status": "not_ready",
            "service": "DataPilot AI API",
            "details": {
                "jobs_writable": jobs_ok,
                "models_writable": models_ok
            }
        }
