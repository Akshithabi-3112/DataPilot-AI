import pytest
import os
import json
import uuid
from backend.app.services.job_store import create_job, update_job, get_job, _get_job_path, JOBS_DIR

def test_job_store_lifecycle():
    # 1. Create a job
    job_id = create_job()
    assert job_id is not None
    
    # Verify file exists
    job_path = _get_job_path(job_id)
    assert job_path.exists()
    
    # 2. Retrieve job state (simulating a separate process reading the JSON file)
    job = get_job(job_id)
    assert job is not None
    assert job["status"] == "pending"
    assert job["result"] is None
    assert job["error"] is None
    
    # 3. Update job state (e.g. background worker finishes)
    update_job(job_id, status="completed", result={"model_id": "test-uuid"})
    
    # 4. Retrieve job state again (simulating frontend polling)
    updated_job = get_job(job_id)
    assert updated_job["status"] == "completed"
    assert updated_job["result"] == {"model_id": "test-uuid"}
    assert updated_job["error"] is None
    
    # 5. Verify failed job updates correctly
    job_id_fail = create_job()
    update_job(job_id_fail, status="failed", error="Something went wrong")
    failed_job = get_job(job_id_fail)
    assert failed_job["status"] == "failed"
    assert failed_job["error"] == "Something went wrong"
    
    # 6. Verify nonexistent job returns None
    assert get_job(str(uuid.uuid4())) is None
