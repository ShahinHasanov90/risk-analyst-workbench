from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from workbench_api.main import create_app
from workbench_api.store import Store, reset_store


@pytest.fixture
def store() -> Store:
    return reset_store(Store())


@pytest.fixture
def client(store: Store) -> TestClient:
    app = create_app()
    return TestClient(app)
