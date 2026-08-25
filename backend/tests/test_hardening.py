import pytest
import os
import json
import uuid
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from backend.app.main import app, lifespan
from backend.app.services.job_store import create_job, update_job, get_job, JOBS_DIR
import logging

client = TestClient(app)

def test_error_safety(caplog):
    # Trigger an unexpected error in upload
    with patch('backend.app.api.upload.load_dataset') as mock_load:
        mock_load.side_effect = Exception("Super secret internal database error!")
        
        with caplog.at_level(logging.ERROR):
            # Send a fake file
            response = client.post(
                "/api/v1/upload",
                files={"file": ("test.csv", b"a,b,c\n1,2,3", "text/csv")}
            )
            
        assert response.status_code == 500
        assert "Super secret internal database error!" not in response.text
        assert "An internal server error occurred" in response.text
        
        # Verify it was logged
        assert "Error processing file" in caplog.text
        assert "Super secret internal database error!" in caplog.text

def test_validation_errors_remain():
    # Test that normal validation errors are returned
    response = client.post(
        "/api/v1/upload",
        files={"file": ("test.txt", b"1,2,3", "text/plain")}
    )
    assert response.status_code == 400
    assert "Unsupported file format" in response.text

def test_job_atomicity_and_corruption():
    # Write a job
    job_id = create_job()
    
    # Update the job
    update_job(job_id, "running")
    
    # Verify valid JSON
    job = get_job(job_id)
    assert job is not None
    assert job["status"] == "running"
    
    # Verify temporary files are not treated as jobs
    # This is implicitly tested because get_job expects a valid UUID .json file.
    # We can create a fake .tmp file
    tmp_path = JOBS_DIR / f"{job_id}.tmp"
    with open(tmp_path, "w") as f:
        f.write('{"status": "fake"}')
        
    assert tmp_path.exists()
    
    # Corrupt the actual job file
    job_path = JOBS_DIR / f"{job_id}.json"
    with open(job_path, "w") as f:
        f.write('{invalid_json: 123')
        
    # Verify corrupted job JSON produces controlled failure
    with pytest.raises(RuntimeError, match="Job file corrupted"):
        get_job(job_id)
        
    # Verify API response for corrupted job
    response = client.get(f"/api/v1/train/status/{job_id}")
    assert response.status_code == 503
    assert "Job status is temporarily unavailable" in response.text
    
    # Verify API response for truly nonexistent job
    nonexistent_id = str(uuid.uuid4())
    assert get_job(nonexistent_id) is None
    response = client.get(f"/api/v1/train/status/{nonexistent_id}")
    assert response.status_code == 404

import asyncio

def test_restart_recovery():
    # Create jobs
    pending_job_id = create_job()
    update_job(pending_job_id, "pending")
    
    running_job_id = create_job()
    update_job(running_job_id, "running")
    
    completed_job_id = create_job()
    update_job(completed_job_id, "completed")
    
    # Simulate application startup
    async def run_lifespan():
        async with lifespan(app):
            pass
            
    asyncio.run(run_lifespan())
        
    # Verify pending/running became failed
    pending_job = get_job(pending_job_id)
    assert pending_job["status"] == "failed"
    assert "Server process interrupted" in pending_job["error"]
    
    running_job = get_job(running_job_id)
    assert running_job["status"] == "failed"
    
    # Verify completed remained unchanged
    completed_job = get_job(completed_job_id)
    assert completed_job["status"] == "completed"

def test_health_check_healthy():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_health_check_unhealthy():
    # Simulate unavailable storage safely by mocking os.access
    with patch('os.access') as mock_access:
        mock_access.return_value = False
        response = client.get("/health")
        
        assert response.status_code == 503
        data = response.json()
        assert data["status"] == "not_ready"
        assert data["details"]["jobs_writable"] is False
        assert data["details"]["models_writable"] is False

def test_model_storage_limit():
    from backend.app.services.model_storage import save_model, MODELS_DIR
    import os
    
    # Temporarily set MAX_MODELS to 0 via mock to simulate exhaustion safely without touching the real disk
    with patch('backend.app.services.model_storage.MAX_MODELS', 0):
        with pytest.raises(ValueError, match="Maximum model storage capacity"):
            save_model({"dummy": "data"})
            
    # And test 1 capacity
    with patch('backend.app.services.model_storage.MAX_MODELS', 1):
        import pathlib
        with patch('pathlib.Path.glob', return_value=[pathlib.Path("dummy1.pkl"), pathlib.Path("dummy2.pkl")]):
            with pytest.raises(ValueError, match="Maximum model storage capacity"):
                save_model({"dummy": "data"})
