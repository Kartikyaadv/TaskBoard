from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.repositories.notification_repository import NotificationRepository
from app.utils.exceptions import NotFoundError


class NotificationService:
    def __init__(self, db: Session):
        self.repo = NotificationRepository(db)

    def list_notifications(self, user_id: int, unread_only: bool = False) -> list[Notification]:
        return self.repo.list_for_user(user_id, unread_only)

    def count_unread(self, user_id: int) -> int:
        return self.repo.count_unread(user_id)

    def notify(self, *, user_id: int, message: str, task_id: int | None = None) -> Notification:
        return self.repo.create(user_id=user_id, message=message, task_id=task_id)

    def mark_read(self, notification_id: int) -> Notification:
        notification = self.repo.get(notification_id)
        if notification is None:
            raise NotFoundError(f"Notification {notification_id} not found")
        return self.repo.mark_read(notification)

    def mark_all_read(self, user_id: int) -> None:
        self.repo.mark_all_read(user_id)
