import os
import uuid
import joblib
from pathlib import Path
from modules.ml_trainer import create_model_download_bytes

MODELS_DIR = Path("backend/models")
MODELS_DIR.mkdir(parents=True, exist_ok=True)

MAX_MODELS = int(os.getenv("MAX_MODELS_STORAGE", "100"))

def save_model(model_results: dict) -> str:
    """
    Saves the trained model using the existing serialization logic and returns a unique model_id.
    """
    # Enforce capacity limit to prevent disk exhaustion
    existing_models = list(MODELS_DIR.glob("*.pkl"))
    if len(existing_models) >= MAX_MODELS:
        raise ValueError(f"Maximum model storage capacity ({MAX_MODELS}) reached. Cannot save new models.")

    model_id = str(uuid.uuid4())
    model_path = MODELS_DIR / f"{model_id}.pkl"
    
    try:
        # Reuse the existing serialization function to get the bytes
        model_bytes = create_model_download_bytes(model_results)
        
        # Write the bytes to the filesystem
        model_path.write_bytes(model_bytes)
    except Exception as e:
        raise ValueError(f"Failed to serialize and save model: {str(e)}")
    
    return model_id

def load_model(model_id: str) -> dict:
    """
    Loads a saved model given its model_id.
    """
    try:
        # Validate that the model_id is a valid UUID to prevent path traversal
        valid_uuid = str(uuid.UUID(model_id))
    except ValueError:
        raise ValueError(f"Invalid model ID format: {model_id}")

    model_path = MODELS_DIR / f"{valid_uuid}.pkl"
    if not model_path.exists():
        raise FileNotFoundError(f"Model with ID {model_id} not found.")
        
    try:
        return joblib.load(model_path)
    except Exception as e:
        raise ValueError(f"Failed to load model: {str(e)}")


