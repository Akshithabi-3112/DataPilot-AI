from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks, Request
from typing import Optional, Any
import logging

logger = logging.getLogger("datapilot.api")
from modules.data_loader import load_dataset
from backend.app.services.training_service import perform_training
from backend.app.schemas.training import TrainingResponse
from backend.app.services.job_store import create_job, update_job, get_job
from backend.app.core.rate_limit import limiter

router = APIRouter()

def background_training_task(job_id: str, df: Any, filename: str, target_column: Optional[str]):
    try:
        result = perform_training(df, filename, target_column)
        update_job(job_id, "completed", result=result.model_dump())
    except ValueError as ve:
        update_job(job_id, "failed", error=str(ve))
    except Exception as e:
        logger.error("Error during training pipeline for job %s", job_id, exc_info=True)
        update_job(job_id, "failed", error="An internal error occurred during training.")

@router.post("/train")
@limiter.limit("10/minute")
async def train_model(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    target_column: Optional[str] = Form(None)
):
    filename = getattr(file, "filename", "").lower()
    if not (filename.endswith(".csv") or filename.endswith(".xlsx")):
        raise HTTPException(
            status_code=400, 
            detail="Unsupported file format. Please upload a CSV or XLSX file."
        )
    if file.size is not None and file.size > 50 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File too large. Maximum allowed size is 50MB."
        )
    
    try:
        df, _, _ = load_dataset(file)
        
        if df.empty or len(df.columns) == 0:
            raise ValueError("Dataset is empty or has no columns.")
            
        job_id = create_job()
        background_tasks.add_task(background_training_task, job_id, df, file.filename, target_column)
        
        return {"job_id": job_id, "status": "pending"}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error("Error initiating training pipeline", exc_info=True)
        raise HTTPException(status_code=500, detail="An internal server error occurred.")

@router.get("/train/status/{job_id}")
async def get_train_status(job_id: str):
    try:
        job = get_job(job_id)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except RuntimeError:
        raise HTTPException(status_code=503, detail="Job status is temporarily unavailable.")
        
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job
