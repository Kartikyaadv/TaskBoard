from sqlalchemy.orm import Session

from app.models.task import Task
from app.repositories.activity_log_repository import ActivityLogRepository
from app.repositories.notification_repository import NotificationRepository
from app.repositories.task_repository import TaskFilters, TaskRepository
from app.repositories.user_repository import UserRepository
from app.schemas.task import TaskCreate, TaskUpdate
from app.utils.exceptions import ForbiddenError, NotFoundError
from app.utils.pagination import PageParams

ALLOWED_SORT_FIELDS = {"title", "priority", "status", "due_date", "created_at", "updated_at"}

# Only managers and admins can delete tasks.
ROLES_ALLOWED_TO_DELETE = {"admin", "manager"}


def _label(value) -> str:
    return str(value.value if hasattr(value, "value") else value).replace("_", " ").title()


class TaskService:
    def __init__(self, db: Session):
        self.repo = TaskRepository(db)
        self.users = UserRepository(db)
        self.activity = ActivityLogRepository(db)
        self.notifications = NotificationRepository(db)

    def list_tasks(
        self,
        filters: TaskFilters,
        page_params: PageParams,
        sort_by: str = "created_at",
        sort_dir: str = "desc",
    ) -> tuple[list[Task], int]:
        sort_by = sort_by if sort_by in ALLOWED_SORT_FIELDS else "created_at"
        sort_dir = sort_dir if sort_dir in {"asc", "desc"} else "desc"
        return self.repo.list_paginated(filters, page_params, sort_by, sort_dir)

    def get_task(self, task_id: int) -> Task:
        task = self.repo.get(task_id)
        if task is None:
            raise NotFoundError(f"Task {task_id} not found")
        return task

    def create_task(self, payload: TaskCreate) -> Task:
        self._validate_assignee(payload.assigned_to)
        fields = payload.model_dump(exclude={"actor_user_id"})
        task = self.repo.create(**fields)
        self.activity.create(task_id=task.id, user_id=payload.actor_user_id, description="Created the task")
        self._notify_assignment(task, payload.assigned_to, payload.actor_user_id)
        return task

    def update_task(self, task_id: int, payload: TaskUpdate) -> Task:
        task = self.get_task(task_id)
        fields = payload.model_dump(exclude_unset=True, exclude={"actor_user_id"})
        if "assigned_to" in fields:
            self._validate_assignee(fields["assigned_to"])

        for entry in self._describe_changes(task, fields):
            self.activity.create(task_id=task.id, user_id=payload.actor_user_id, description=entry)

        if "assigned_to" in fields and fields["assigned_to"] != task.assigned_to:
            self._notify_assignment(task, fields["assigned_to"], payload.actor_user_id)

        return self.repo.update(task, **fields)

    def delete_task(self, task_id: int, actor_user_id: int | None) -> None:
        task = self.get_task(task_id)
        self._require_delete_permission(actor_user_id)
        self.repo.delete(task)

    def dashboard_counts(self, current_user_id: int | None) -> dict:
        return self.repo.dashboard_counts(current_user_id)

    def list_activity(self, task_id: int):
        self.get_task(task_id)
        return self.activity.list_for_task(task_id)

    def _validate_assignee(self, user_id: int | None) -> None:
        if user_id is not None and self.users.get(user_id) is None:
            raise NotFoundError(f"Cannot assign task: user {user_id} not found")

    def _require_delete_permission(self, actor_user_id: int | None) -> None:
        if actor_user_id is None:
            return  # no actor supplied — nothing to check against
        actor = self.users.get(actor_user_id)
        if actor is not None and actor.role not in ROLES_ALLOWED_TO_DELETE:
            raise ForbiddenError("Only managers and admins can delete tasks")

    def _describe_changes(self, task: Task, fields: dict) -> list[str]:
        changes = []
        if "status" in fields and fields["status"] != task.status:
            changes.append(f"Changed status from {_label(task.status)} to {_label(fields['status'])}")
        if "priority" in fields and fields["priority"] != task.priority:
            changes.append(f"Changed priority from {_label(task.priority)} to {_label(fields['priority'])}")
        if "assigned_to" in fields and fields["assigned_to"] != task.assigned_to:
            changes.append(f"Reassigned the task ({self._assignee_name(task.assigned_to)} → {self._assignee_name(fields['assigned_to'])})")
        if "due_date" in fields and fields["due_date"] != task.due_date:
            changes.append(f"Changed due date to {fields['due_date'] or 'none'}")
        if "title" in fields and fields["title"] != task.title:
            changes.append("Updated the title")
        if "description" in fields and fields["description"] != task.description:
            changes.append("Updated the description")
        return changes

    def _assignee_name(self, user_id: int | None) -> str:
        if user_id is None:
            return "Unassigned"
        user = self.users.get(user_id)
        return user.name if user else "Unassigned"

    def _notify_assignment(self, task: Task, assigned_to: int | None, actor_user_id: int | None) -> None:
        if assigned_to is None or assigned_to == actor_user_id:
            return
        self.notifications.create(
            user_id=assigned_to,
            task_id=task.id,
            message=f"You were assigned to \"{task.title}\"",
        )
