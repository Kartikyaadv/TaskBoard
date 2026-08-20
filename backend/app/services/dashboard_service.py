from sqlalchemy.orm import Session

from app.schemas.dashboard import DashboardSummary
from app.services.task_service import TaskService


class DashboardService:
    def __init__(self, db: Session):
        self.tasks = TaskService(db)

    def get_summary(self, current_user_id: int | None) -> DashboardSummary:
        counts = self.tasks.dashboard_counts(current_user_id)
        return DashboardSummary(**counts)
