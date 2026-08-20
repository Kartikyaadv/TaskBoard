from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.activity_log import ActivityLog


class ActivityLogRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_task(self, task_id: int) -> list[ActivityLog]:
        return list(
            self.db.scalars(
                select(ActivityLog)
                .options(joinedload(ActivityLog.actor))
                .where(ActivityLog.task_id == task_id)
                .order_by(ActivityLog.created_at.desc())
            )
        )

    def create(self, *, task_id: int, user_id: int | None, description: str) -> ActivityLog:
        row = ActivityLog(task_id=task_id, user_id=user_id, description=description)
        self.db.add(row)
        self.db.commit()
        self.db.refresh(row)
        return row
