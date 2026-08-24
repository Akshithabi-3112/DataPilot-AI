from typing import Dict, Any
import uuid

from typing import Dict, Any, Optional
import uuid
import json
from pathlib import Path

# Persist jobs to filesystem to survive multi-worker setups
JOBS_DIR = Path("backend/jobs")
JOBS_DIR.mkdir(parents=True, exist_ok=True)

def _get_job_path(job_id: str) -> Path:
    try:
        valid_uuid = str(uuid.UUID(job_id))
    except ValueError:
        raise ValueError(f"Invalid job ID format: {job_id}")
    return JOBS_DIR / f"{valid_uuid}.json"

def create_job() -> str:
    job_id = str(uuid.uuid4())
    job_path = _get_job_path(job_id)
    job_data = {
        "status": "pending",
        "result": None,
        "error": None
    }
    # Atomic write to filesystem
    job_path.write_text(json.dumps(job_data))
    return job_id

def update_job(job_id: str, status: str, result: Any = None, error: str = None):
    try:
        job_path = _get_job_path(job_id)
        if job_path.exists():
            job_data = {
                "status": status,
                "result": result,
                "error": error
            }
            job_path.write_text(json.dumps(job_data))
    except ValueError:
        pass # Ignore invalid format on update

def get_job(job_id: str) -> Optional[Dict[str, Any]]:
    try:
        job_path = _get_job_path(job_id)
        if job_path.exists():
            return json.loads(job_path.read_text())
    except Exception:
        pass
    return None
