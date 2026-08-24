import pandas as pd
from typing import List, Dict, Any
from backend.app.schemas.prediction import PredictionResponse, PredictionItem
from backend.app.services.model_storage import load_model
from modules.prediction import make_single_prediction

def perform_prediction(model_id: str, input_df: pd.DataFrame) -> PredictionResponse:
    try:
        model_package = load_model(model_id)
    except FileNotFoundError:
        raise ValueError(f"Model {model_id} not found.")
    except Exception as e:
        raise ValueError(f"Failed to load model package: {str(e)}")
    
    # Alias the model key to match what make_single_prediction expects internally
    if "best_pipeline" not in model_package:
        model_package["best_pipeline"] = model_package.get("model")
        
    feature_columns = model_package.get("feature_columns", [])
    target_column = model_package.get("target_column")
    
    if target_column and target_column in input_df.columns:
        raise ValueError(f"Prediction input must not contain target column '{target_column}'.")
        
    # Check for missing features
    missing_features = [col for col in feature_columns if col not in input_df.columns]
    if missing_features:
        raise ValueError(f"Missing required feature columns: {missing_features}")
        
    # Keep only the required features in the correct order to match training
    input_df = input_df[feature_columns]
    
    predictions_list = []
    
    for i in range(len(input_df)):
        single_row_df = input_df.iloc[[i]]
        
        try:
            pred_val, prob_df = make_single_prediction(model_package, single_row_df)
        except Exception as e:
            raise ValueError(f"Prediction failed on row {i}: {str(e)}")
            
        prob_dict = None
        if prob_df is not None:
            prob_dict = {}
            for _, row in prob_df.iterrows():
                prob_dict[str(row["Class"])] = float(row["Probability"])
                
        if hasattr(pred_val, "item"):
            pred_val = pred_val.item()
            
        predictions_list.append(PredictionItem(
            prediction=pred_val,
            probability=prob_dict
        ))
        
    return PredictionResponse(
        model_id=model_id,
        task_type=model_package.get("task_type", "Unknown"),
        predictions=predictions_list
    )
