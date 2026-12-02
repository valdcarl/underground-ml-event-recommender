import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from fastapi.testclient import TestClient
from src.api import app

client = TestClient(app)

def test_recommend_endpoint_returns_five_new_events():
    response = client.get("/recommend?liked=1,5")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 5
    ids = [event["id"] for event in data]
    assert 1 not in ids
    assert 5 not in ids
    
def test_recommend_endpoint_rejects_unknown_id():
    response = client.get("/recommend?liked=999")
    assert response.status_code == 400