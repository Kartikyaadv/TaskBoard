from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.dashboard import DashboardSummary
from app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardSummary)
def get_dashboard(
    current_user: int | None = Query(default=None, description="User id treated as 'me' for the my-tasks count"),
    db: Session = Depends(get_db),
):
    return DashboardService(db).get_summary(current_user)
