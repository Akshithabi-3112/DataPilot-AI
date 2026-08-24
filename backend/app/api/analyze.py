from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from modules.data_loader import load_dataset
from backend.app.services.analysis_service import perform_analysis
from backend.app.schemas.analysis import AnalysisResponse

router = APIRouter()

@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_dataset(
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
            
        result = perform_analysis(df, file.filename, target_column)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error analyzing dataset: {str(e)}")
