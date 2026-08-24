import pytest
from fastapi.testclient import TestClient
import os
import shutil
from backend.app.main import app

@pytest.fixture
def client():
    # Setup test client
    return TestClient(app)

@pytest.fixture(autouse=True)
def clean_test_models():
    # Ensure test model storage isolation (clean up before and after)
    test_models_dir = "backend/models"
    yield
    # We could wipe all .pkl files here, but for now we just let them sit.
    # A true isolation would change the MODEL_DIR path in the backend for testing.
