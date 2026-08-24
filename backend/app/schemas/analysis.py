from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class DatasetInfo(BaseModel):
    filename: str
    rows: int
    columns: int

class ColumnTypes(BaseModel):
    numerical: List[str]
    categorical: List[str]
    id_like: List[str]

class DataQuality(BaseModel):
    score: int
    missing_values: int
    duplicate_rows: int

class MLTask(BaseModel):
    target: str
    task_type: str
    reason: str

class AnalysisResponse(BaseModel):
    dataset: DatasetInfo
    column_types: ColumnTypes
    data_quality: DataQuality
    statistics: Dict[str, Any]
    correlation: Optional[Dict[str, Any]]
    ml_task: Optional[MLTask]
