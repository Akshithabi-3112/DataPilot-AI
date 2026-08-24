from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class PredictionItem(BaseModel):
    prediction: Any
    probability: Optional[Dict[str, float]] = None

class PredictionResponse(BaseModel):
    model_id: str
    task_type: str
    predictions: List[PredictionItem]
