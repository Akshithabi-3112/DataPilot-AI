import pytest
import io

def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "service": "DataPilot AI API"}

def test_upload_empty_file(client):
    response = client.post(
        "/api/v1/upload",
        files={"file": ("empty.csv", io.BytesIO(b""), "text/csv")}
    )
    assert response.status_code == 400
    assert "error processing file" in response.json()["detail"].lower()

def test_upload_invalid_extension(client):
    response = client.post(
        "/api/v1/upload",
        files={"file": ("test.txt", io.BytesIO(b"dummy content"), "text/plain")}
    )
    assert response.status_code == 400
    assert "unsupported file format" in response.json()["detail"].lower()

def test_analyze_no_file(client):
    response = client.post(
        "/api/v1/analyze",
        files={"file": ("empty.csv", io.BytesIO(b""), "text/csv")}
    )
    # The empty check happens before analysis
    assert response.status_code == 400

def test_predict_invalid_model_id(client):
    response = client.post(
        "/api/v1/predict",
        data={"model_id": "not-a-uuid"},
        files={"file": ("valid.csv", io.BytesIO(b"col1,col2\n1,2\n3,4"), "text/csv")}
    )
    assert response.status_code == 400 # Validation error for UUID is returning 400 here

def test_predict_missing_model_id(client):
    response = client.post(
        "/api/v1/predict",
        data={"model_id": "12345678-1234-1234-1234-123456789012"},
        files={"file": ("valid.csv", io.BytesIO(b"col1,col2\n1,2\n3,4"), "text/csv")}
    )
    # Model UUID is valid but model doesn't exist
    assert response.status_code == 404
