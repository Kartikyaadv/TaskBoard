from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.notification import Notification


class NotificationRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_user(self, user_id: int, unread_only: bool = False) -> list[Notification]:
        query = select(Notification).where(Notification.user_id == user_id)
        if unread_only:
            query = query.where(Notification.is_read.is_(False))
        query = query.order_by(Notification.created_at.desc()).limit(50)
        return list(self.db.scalars(query))

    def count_unread(self, user_id: int) -> int:
        return self.db.scalar(
            select(func.count()).where(Notification.user_id == user_id, Notification.is_read.is_(False))
        ) or 0

    def create(self, *, user_id: int, message: str, task_id: int | None = None) -> Notification:
        row = Notification(user_id=user_id, message=message, task_id=task_id)
        self.db.add(row)
        self.db.commit()
        self.db.refresh(row)
        return row

    def get(self, notification_id: int) -> Notification | None:
        return self.db.get(Notification, notification_id)

    def mark_read(self, notification: Notification) -> Notification:
        notification.is_read = True
        self.db.commit()
        self.db.refresh(notification)
        return notification

    def mark_all_read(self, user_id: int) -> None:
        self.db.query(Notification).filter(
            Notification.user_id == user_id, Notification.is_read.is_(False)
        ).update({"is_read": True})
        self.db.commit()
