import pytest
import io
import time

def test_rate_limit_upload(client):
    # Upload limit is 10/minute
    # We will send requests until we hit the 429 Rate Limit Exceeded
    hit_429 = False
    for _ in range(15):
        response = client.post(
            "/api/v1/upload",
            files={"file": ("test.csv", io.BytesIO(b"col1,col2\n1,2"), "text/csv")}
        )
        if response.status_code == 429:
            assert "Rate limit exceeded" in response.json()["error"]
            hit_429 = True
            break
        assert response.status_code == 200
        
    assert hit_429, "Rate limit was never reached"
