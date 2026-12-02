from fastapi.testclient import TestClient


def test_health(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_get_and_delete_candidate(client: TestClient):
    payload = {
        "full_name": "Asha Verma",
        "email": "asha@example.com",
        "location": "Bengaluru",
        "target_roles": "AI/ML Intern, Backend Intern",
    }
    created = client.post("/candidate-profiles", json=payload)
    assert created.status_code == 201
    candidate = created.json()
    assert candidate["email"] == payload["email"]

    fetched = client.get(f"/candidate-profiles/{candidate['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["full_name"] == "Asha Verma"

    deleted = client.delete(f"/candidate-profiles/{candidate['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/candidate-profiles/{candidate['id']}").status_code == 404


def test_duplicate_candidate_email_is_rejected(client: TestClient):
    payload = {"full_name": "Asha Verma", "email": "asha@example.com"}
    assert client.post("/candidate-profiles", json=payload).status_code == 201
    assert client.post("/candidate-profiles", json=payload).status_code == 409
