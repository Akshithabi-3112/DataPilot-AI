import pytest
import os
import time
from backend.app.services.model_storage import save_model, load_model, MODELS_DIR

def test_model_lifecycle_preservation():
    # 1. Simulate saving a model (Train model)
    # We will just write a dummy dictionary using the same logic the real app uses
    dummy_results = {
        "best_pipeline": "dummy",
        "task_type": "classification",
        "target_column": "target",
        "best_model_name": "dummy_model",
        "feature_columns": ["col1"],
        "numeric_features": ["col1"],
        "categorical_features": [],
        "best_metric_name": "accuracy",
        "interpretation": "dummy"
    }
    
    model_id = save_model(dummy_results)
    assert model_id is not None
    
    # 2. Confirm model exists
    model_path = MODELS_DIR / f"{model_id}.pkl"
    assert model_path.exists()
    
    # 3. Confirm prediction would work (by proving the model loads successfully)
    loaded_model = load_model(model_id)
    assert loaded_model["task_type"] == "classification"
    
    # 4. Simulate passage of time beyond the 24-hour threshold
    # We manually modify the os stat mtime to be 48 hours ago
    past_time = time.time() - (48 * 3600)
    os.utime(model_path, (past_time, past_time))
    
    # 5. Confirm model is NOT automatically deleted
    # There is no automatic cleanup function anymore, so we just verify the file persists.
    assert model_path.exists()
    
    # 6. Confirm prediction still works on the old model
    loaded_old_model = load_model(model_id)
    assert loaded_old_model["task_type"] == "classification"
