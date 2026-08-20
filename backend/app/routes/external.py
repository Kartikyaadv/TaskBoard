from fastapi import APIRouter, Query

from app.services.external_service import get_upcoming_holidays

router = APIRouter(prefix="/api/external", tags=["external"])


@router.get("/holidays")
def upcoming_holidays(
    country_code: str | None = Query(
        default=None, min_length=2, max_length=2, description="ISO 3166-1 alpha-2 country code, e.g. IN, US"
    ),
):
    """Upcoming public holidays, sourced live from the Nager.Date API (no key required)."""
    return get_upcoming_holidays(country_code)
