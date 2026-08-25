from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Request
import pandas as pd
import io
import logging

logger = logging.getLogger("datapilot.api")
from backend.app.services.prediction_service import perform_prediction
from backend.app.schemas.prediction import PredictionResponse
from backend.app.core.rate_limit import limiter

router = APIRouter()

@router.post("/predict", response_model=PredictionResponse)
@limiter.limit("20/minute")
async def predict(
    request: Request,
    model_id: str = Form(...),
    file: UploadFile = File(...)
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
        content = await file.read()
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content))
        else:
            df = pd.read_excel(io.BytesIO(content))
            
        if df.empty or len(df.columns) == 0:
            raise ValueError("Input dataset is empty or has no columns.")
            
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error("Failed to read input file for prediction", exc_info=True)
        raise HTTPException(status_code=500, detail="An internal server error occurred.")
        
    try:
        result = perform_prediction(model_id, df)
        return result
    except ValueError as ve:
        if "not found" in str(ve).lower():
            raise HTTPException(status_code=404, detail=str(ve))
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error("Internal prediction error", exc_info=True)
        raise HTTPException(status_code=500, detail="An internal server error occurred.")
