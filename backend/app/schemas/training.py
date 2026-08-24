from pydantic import BaseModel
from typing import List, Dict, Any

class DatasetInfo(BaseModel):
    filename: str
    rows: int
    columns: int

class TrainingInfo(BaseModel):
    target_column: str
    task_type: str
    train_rows: int
    test_rows: int

class ModelResult(BaseModel):
    name: str
    metrics: Dict[str, Any]

class BestModelInfo(BaseModel):
    name: str
    primary_metric: str
    score: float
    model_id: str

class TrainingResponse(BaseModel):
    dataset: DatasetInfo
    training: TrainingInfo
    models: List[ModelResult]
    best_model: BestModelInfo
