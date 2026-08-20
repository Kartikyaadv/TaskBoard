"""Public holiday lookups via the Nager.Date API (https://date.nager.at, free/keyless)."""
import time

import httpx

from app.config import get_settings
from app.utils.exceptions import ExternalServiceError

NAGER_BASE_URL = "https://date.nager.at/api/v3"
_CACHE_TTL_SECONDS = 60 * 30  # 30 minutes
_cache: dict[str, tuple[float, list[dict]]] = {}


def get_upcoming_holidays(country_code: str | None = None) -> list[dict]:
    settings = get_settings()
    country_code = country_code or settings.holidays_country_code

    cached = _cache.get(country_code)
    if cached is not None:
        cached_at, data = cached
        if time.monotonic() - cached_at < _CACHE_TTL_SECONDS:
            return data

    url = f"{NAGER_BASE_URL}/NextPublicHolidays/{country_code}"
    try:
        response = httpx.get(url, timeout=settings.external_api_timeout_seconds)
        response.raise_for_status()
    except httpx.TimeoutException as exc:
        raise ExternalServiceError("Timed out contacting the public holidays API") from exc
    except httpx.HTTPStatusError as exc:
        raise ExternalServiceError(
            f"Public holidays API returned {exc.response.status_code}"
        ) from exc
    except httpx.RequestError as exc:
        raise ExternalServiceError("Could not reach the public holidays API") from exc

    # Some countries (e.g. IN) return 204 with no data — treat as empty, not an error.
    if not response.content:
        data: list[dict] = []
    else:
        try:
            data = response.json()
        except ValueError as exc:
            raise ExternalServiceError("Public holidays API returned an unreadable response") from exc

    _cache[country_code] = (time.monotonic(), data)
    return data
