from sqlalchemy.orm import Session

from app.models.comment import Comment
from app.repositories.comment_repository import CommentRepository
from app.repositories.notification_repository import NotificationRepository
from app.repositories.task_repository import TaskRepository
from app.repositories.user_repository import UserRepository
from app.schemas.comment import CommentCreate
from app.utils.exceptions import NotFoundError


class CommentService:
    def __init__(self, db: Session):
        self.repo = CommentRepository(db)
        self.tasks = TaskRepository(db)
        self.users = UserRepository(db)
        self.notifications = NotificationRepository(db)

    def list_comments(self, task_id: int) -> list[Comment]:
        self._ensure_task_exists(task_id)
        return self.repo.list_for_task(task_id)

    def add_comment(self, task_id: int, payload: CommentCreate) -> Comment:
        task = self._ensure_task_exists(task_id)
        if self.users.get(payload.user_id) is None:
            raise NotFoundError(f"User {payload.user_id} not found")

        comment = self.repo.create(task_id=task_id, user_id=payload.user_id, comment=payload.comment)

        if task.assigned_to and task.assigned_to != payload.user_id:
            self.notifications.create(
                user_id=task.assigned_to,
                task_id=task_id,
                message=f"New comment on \"{task.title}\"",
            )
        return comment

    def _ensure_task_exists(self, task_id: int):
        task = self.tasks.get(task_id)
        if task is None:
            raise NotFoundError(f"Task {task_id} not found")
        return task
