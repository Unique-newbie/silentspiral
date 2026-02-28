from fastapi.testclient import TestClient
from app.main import app
from app.database import get_db, SessionLocal
import sys
import traceback

client = TestClient(app)

# Login
response = client.post("/auth/login", json={"email": "vishu@test.com", "password": "Password123"})
if response.status_code != 200:
    print(f"Login failed: {response.text}")
    sys.exit(1)

token = response.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# Create Journal Entry
try:
    with TestClient(app, raise_server_exceptions=True) as local_client:
        response = local_client.post(
            "/journals/",
            json={"content": "Quick Check-in: I am Neutral."},
            headers=headers
        )
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
except Exception as e:
    print("Caught Server Exception:")
    traceback.print_exc()
