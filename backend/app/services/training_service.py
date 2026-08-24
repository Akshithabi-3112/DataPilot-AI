import pandas as pd
import math
from backend.app.schemas.training import TrainingResponse, DatasetInfo, TrainingInfo, ModelResult, BestModelInfo
from modules.column_detection import detect_column_types
from modules.ml_task import suggest_ml_task
from modules.ml_trainer import train_baseline_model
from backend.app.services.model_storage import save_model

def perform_training(df: pd.DataFrame, filename: str, target_column: str = None) -> TrainingResponse:
    if not target_column:
        raise ValueError("Missing target_column parameter.")
        
    numeric_cols, categorical_cols, id_cols = detect_column_types(df)
    
    if target_column not in df.columns:
        raise ValueError(f"Target column '{target_column}' not found in dataset.")
        
    if target_column in id_cols:
        raise ValueError(f"Target column '{target_column}' is an ID-like column and cannot be used for training.")

    # Drop NA targets to determine effective dataset size
    df_valid = df.dropna(subset=[target_column])
    if len(df_valid) < 5:
        raise ValueError("Dataset too small for a valid train/test split. At least 5 rows with a non-missing target are required.")

    task_info = suggest_ml_task(df, target_column, numeric_cols, categorical_cols, id_cols)
    
    try:
        results = train_baseline_model(df, target_column, task_info, numeric_cols, categorical_cols, id_cols)
    except Exception as e:
        raise ValueError(f"Training failed: {str(e)}")

    comparison_df = results["comparison_table"]
    
    models = []
    for _, row in comparison_df.iterrows():
        row_dict = row.to_dict()
        name = row_dict.pop("Model")
        
        cleaned_metrics = {}
        for k, v in row_dict.items():
            if isinstance(v, float) and math.isnan(v):
                cleaned_metrics[k] = None
            else:
                cleaned_metrics[k] = v
        
        models.append(ModelResult(name=name, metrics=cleaned_metrics))

    best_model_name = results["best_model_name"]
    best_metric_name = results.get("best_metric_name", "Unknown")
    
    best_score = 0.0
    for m in models:
        if m.name == best_model_name:
            if best_metric_name == "Weighted F1-score":
                best_score = m.metrics.get("F1-score", 0.0)
            else:
                best_score = m.metrics.get(best_metric_name, 0.0)

    # Save the model
    try:
        model_id = save_model(results)
    except Exception as e:
        raise ValueError(f"Model trained successfully but persistence failed: {str(e)}")

    test_rows = int(len(df_valid) * 0.2)
    train_rows = len(df_valid) - test_rows

    return TrainingResponse(
        dataset=DatasetInfo(
            filename=filename,
            rows=df.shape[0],
            columns=df.shape[1]
        ),
        training=TrainingInfo(
            target_column=target_column,
            task_type=task_info["task_type"],
            train_rows=train_rows,
            test_rows=test_rows
        ),
        models=models,
        best_model=BestModelInfo(
            name=best_model_name,
            primary_metric=best_metric_name,
            score=best_score,
            model_id=model_id
        )
    )
