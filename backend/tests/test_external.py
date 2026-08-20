from unittest.mock import MagicMock, patch

import httpx


def test_holidays_empty_response_returns_empty_list(client):
    fake_response = MagicMock()
    fake_response.raise_for_status = MagicMock()
    fake_response.content = b""
    with patch("app.services.external_service.httpx.get", return_value=fake_response):
        resp = client.get("/api/external/holidays", params={"country_code": "IN"})
    assert resp.status_code == 200
    assert resp.json() == []


def test_holidays_timeout_returns_502(client):
    with patch("app.services.external_service.httpx.get", side_effect=httpx.TimeoutException("timeout")):
        resp = client.get("/api/external/holidays", params={"country_code": "GB"})
    assert resp.status_code == 502
