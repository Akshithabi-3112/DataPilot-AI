from typing import Dict, Any, Optional
import uuid
import json
import os
import logging
from pathlib import Path

logger = logging.getLogger("datapilot.api")
# Persist jobs to filesystem to survive multi-worker setups
JOBS_DIR = Path("backend/jobs")
JOBS_DIR.mkdir(parents=True, exist_ok=True)

def _get_job_path(job_id: str) -> Path:
    try:
        valid_uuid = str(uuid.UUID(job_id))
    except ValueError:
        raise ValueError(f"Invalid job ID format: {job_id}")
    return JOBS_DIR / f"{valid_uuid}.json"

def _atomic_write_json(path: Path, data: dict):
    tmp_path = path.with_suffix(".tmp")
    with open(tmp_path, "w") as f:
        json.dump(data, f)
    os.replace(tmp_path, path)


def create_job() -> str:
    job_id = str(uuid.uuid4())
    job_path = _get_job_path(job_id)
    job_data = {
        "status": "pending",
        "result": None,
        "error": None
    }
    # Atomic write to filesystem
    _atomic_write_json(job_path, job_data)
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
            _atomic_write_json(job_path, job_data)
    except ValueError:
        pass # Ignore invalid format on update

def get_job(job_id: str) -> Optional[Dict[str, Any]]:
    job_path = _get_job_path(job_id)
    if not job_path.exists():
        return None
    try:
        return json.loads(job_path.read_text())
    except Exception as e:
        logger.error("Job file %s corrupted or unreadable", job_id, exc_info=True)
        raise RuntimeError("Job file corrupted") from e
