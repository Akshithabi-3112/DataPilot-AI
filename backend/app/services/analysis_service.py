import pandas as pd
import numpy as np
from modules.column_detection import detect_column_types
from modules.data_quality import calculate_data_quality_score
from modules.correlation import analyze_correlations
from modules.ml_task import suggest_ml_task
from backend.app.schemas.analysis import AnalysisResponse, DatasetInfo, ColumnTypes, DataQuality, MLTask

def perform_analysis(df: pd.DataFrame, filename: str, target_column: str = None) -> AnalysisResponse:
    # 1. Column detection
    numeric_cols, categorical_cols, id_cols = detect_column_types(df)
    
    # 2. Data quality
    score, _ = calculate_data_quality_score(df)
    missing_values = int(df.isnull().sum().sum())
    duplicate_rows = int(df.duplicated().sum())
    
    # 3. Descriptive statistics
    stats = {}
    if numeric_cols:
        stats_df = df[numeric_cols].describe()
        stats_df = stats_df.replace({np.nan: None})
        stats = stats_df.to_dict()

    # 4. Correlation analysis
    correlation = None
    corr_summary = analyze_correlations(df, numeric_cols)
    if corr_summary is not None:
        corr_matrix = corr_summary["corr_matrix"].replace({np.nan: None}).to_dict()
        correlation = {
            "matrix": corr_matrix,
            "top_correlations": corr_summary["top_correlations"]
        }
        
    # 5. ML Task Suggestion
    target_options = [col for col in df.columns if col not in id_cols]
    selected_target = None
    if target_column and target_column in target_options:
        selected_target = target_column
    elif target_options:
        if "Churn" in target_options:
            selected_target = "Churn"
        else:
            selected_target = target_options[0]
            
    ml_task_data = None
    if selected_target:
        task_info = suggest_ml_task(df, selected_target, numeric_cols, categorical_cols, id_cols)
        ml_task_data = MLTask(
            target=task_info.get("target_column", selected_target),
            task_type=task_info.get("task_type", "Unknown"),
            reason=task_info.get("reason", "")
        )
        
    return AnalysisResponse(
        dataset=DatasetInfo(
            filename=filename,
            rows=df.shape[0],
            columns=df.shape[1]
        ),
        column_types=ColumnTypes(
            numerical=numeric_cols,
            categorical=categorical_cols,
            id_like=id_cols
        ),
        data_quality=DataQuality(
            score=score,
            missing_values=missing_values,
            duplicate_rows=duplicate_rows
        ),
        statistics=stats,
        correlation=correlation,
        ml_task=ml_task_data
    )
