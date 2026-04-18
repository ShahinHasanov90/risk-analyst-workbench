from __future__ import annotations

from fastapi.testclient import TestClient


def _first_pending_id(client: TestClient) -> str:
    body = client.get("/declarations?status=pending_review&page_size=1").json()
    return body["items"][0]["id"]


def test_mark_for_inspection_creates_event(client: TestClient) -> None:
    declaration_id = _first_pending_id(client)
    response = client.post(
        f"/declarations/{declaration_id}/actions",
        json={"action": "mark_for_inspection", "actor": "a@b.c", "note": "spot check"},
    )
    assert response.status_code == 201
    event = response.json()
    assert event["action"] == "mark_for_inspection"
    assert event["declaration_id"] == declaration_id

    detail = client.get(f"/declarations/{declaration_id}").json()
    assert detail["declaration"]["status"] == "under_inspection"
    assert len(detail["events"]) == 1


def test_release_transitions_to_released(client: TestClient) -> None:
    declaration_id = _first_pending_id(client)
    response = client.post(
        f"/declarations/{declaration_id}/actions",
        json={"action": "release", "actor": "a@b.c"},
    )
    assert response.status_code == 201
    detail = client.get(f"/declarations/{declaration_id}").json()
    assert detail["declaration"]["status"] == "released"


def test_cannot_act_on_released_declaration(client: TestClient) -> None:
    declaration_id = _first_pending_id(client)
    client.post(
        f"/declarations/{declaration_id}/actions",
        json={"action": "release", "actor": "a@b.c"},
    )
    second = client.post(
        f"/declarations/{declaration_id}/actions",
        json={"action": "escalate", "actor": "a@b.c"},
    )
    assert second.status_code == 409


def test_unknown_action_returns_400(client: TestClient) -> None:
    declaration_id = _first_pending_id(client)
    response = client.post(
        f"/declarations/{declaration_id}/actions",
        json={"action": "teleport", "actor": "a@b.c"},
    )
    assert response.status_code == 400


def test_request_documents_and_escalate(client: TestClient) -> None:
    d1 = _first_pending_id(client)
    r1 = client.post(
        f"/declarations/{d1}/actions",
        json={"action": "request_documents", "actor": "a@b.c"},
    )
    assert r1.status_code == 201
    detail = client.get(f"/declarations/{d1}").json()
    assert detail["declaration"]["status"] == "docs_requested"

    r2 = client.post(
        f"/declarations/{d1}/actions",
        json={"action": "escalate", "actor": "a@b.c", "note": "handoff"},
    )
    assert r2.status_code == 201
    detail = client.get(f"/declarations/{d1}").json()
    assert detail["declaration"]["status"] == "escalated"
    assert len(detail["events"]) == 2
