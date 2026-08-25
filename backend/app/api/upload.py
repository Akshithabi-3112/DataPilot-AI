from fastapi import APIRouter, UploadFile, File, HTTPException, Request
from modules.data_loader import load_dataset
import logging

logger = logging.getLogger("datapilot.api")
from backend.app.core.rate_limit import limiter

router = APIRouter()

@router.post("/upload")
@limiter.limit("10/minute")
async def upload_dataset(request: Request, file: UploadFile = File(...)):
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
            raise ValueError("Input dataset is empty or has no columns.")
        
        return {
            "filename": file.filename,
            "rows": df.shape[0],
            "columns": df.shape[1],
            "column_names": df.columns.tolist()
        }
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error("Error processing file", exc_info=True)
        raise HTTPException(status_code=500, detail="An internal server error occurred.")

