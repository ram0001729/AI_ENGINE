from fastapi.testclient import TestClient


def create_candidate(client: TestClient) -> dict:
    response = client.post(
        "/candidate-profiles",
        json={"full_name": "Asha Verma", "email": "asha@example.com"},
    )
    assert response.status_code == 201
    return response.json()


def test_only_one_resume_can_be_active(client: TestClient):
    candidate = create_candidate(client)
    candidate_id = candidate["id"]

    first = client.post(
        f"/candidate-profiles/{candidate_id}/resumes",
        json={"name": "Default", "extracted_text": "Python and FastAPI", "is_active": True},
    )
    second = client.post(
        f"/candidate-profiles/{candidate_id}/resumes",
        json={"name": "ML Focus", "extracted_text": "Machine learning projects", "is_active": True},
    )
    assert first.status_code == 201
    assert second.status_code == 201

    resumes = client.get(f"/candidate-profiles/{candidate_id}/resumes").json()
    active = [resume for resume in resumes if resume["is_active"]]
    assert [resume["id"] for resume in active] == [second.json()["id"]]


def test_duplicate_resume_name_is_rejected(client: TestClient):
    candidate = create_candidate(client)
    candidate_id = candidate["id"]
    payload = {"name": "Default", "extracted_text": "Python"}
    assert client.post(f"/candidate-profiles/{candidate_id}/resumes", json=payload).status_code == 201
    assert client.post(f"/candidate-profiles/{candidate_id}/resumes", json=payload).status_code == 409
