from __future__ import annotations

from fastapi.testclient import TestClient


def test_health_returns_ok(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_declarations_returns_items(client: TestClient) -> None:
    response = client.get("/declarations")
    assert response.status_code == 200
    body = response.json()
    assert body["total"] >= 50
    assert len(body["items"]) == 25
    assert body["page"] == 1


def test_list_declarations_filters_by_risk_score(client: TestClient) -> None:
    response = client.get("/declarations?risk_score_gte=70&page_size=100")
    assert response.status_code == 200
    items = response.json()["items"]
    assert all(item["risk_score"] >= 70 for item in items)


def test_list_declarations_filters_by_status(client: TestClient) -> None:
    response = client.get("/declarations?status=pending_review&page_size=100")
    assert response.status_code == 200
    items = response.json()["items"]
    assert all(item["status"] == "pending_review" for item in items)


def test_list_declarations_pagination(client: TestClient) -> None:
    page1 = client.get("/declarations?page=1&page_size=10").json()
    page2 = client.get("/declarations?page=2&page_size=10").json()
    ids1 = {i["id"] for i in page1["items"]}
    ids2 = {i["id"] for i in page2["items"]}
    assert ids1.isdisjoint(ids2)
    assert len(ids1) == 10


def test_get_declaration_detail(client: TestClient) -> None:
    listing = client.get("/declarations?page_size=1").json()
    target_id = listing["items"][0]["id"]

    response = client.get(f"/declarations/{target_id}")
    assert response.status_code == 200
    body = response.json()
    assert body["declaration"]["id"] == target_id
    assert "events" in body
    assert "related" in body


def test_get_declaration_not_found(client: TestClient) -> None:
    response = client.get("/declarations/DCL-DOES-NOT-EXIST")
    assert response.status_code == 404
