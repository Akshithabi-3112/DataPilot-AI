from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Request
from typing import Optional
import logging

logger = logging.getLogger("datapilot.api")
from modules.data_loader import load_dataset
from backend.app.services.analysis_service import perform_analysis
from backend.app.schemas.analysis import AnalysisResponse
from backend.app.core.rate_limit import limiter

router = APIRouter()

import asyncio

def _run_analysis(file_obj, filename: str, target_column: Optional[str]):
    class _DummyUploadedFile:
        def __init__(self, f, name):
            self.file = f
            self.filename = name
            
    df, _, _ = load_dataset(_DummyUploadedFile(file_obj, filename))
    if df.empty or len(df.columns) == 0:
        raise ValueError("Dataset is empty or has no columns.")
    return perform_analysis(df, filename, target_column)

@router.post("/analyze", response_model=AnalysisResponse)
@limiter.limit("10/minute")
async def analyze_dataset(
    request: Request,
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
        # Offload synchronous CPU-bound pandas loading and analysis to a worker thread
        # This prevents the FastAPI event loop from being blocked for other clients.
        result = await asyncio.to_thread(_run_analysis, file.file, file.filename, target_column)
        return result
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error("Error analyzing dataset", exc_info=True)
        raise HTTPException(status_code=500, detail="An internal server error occurred.")
