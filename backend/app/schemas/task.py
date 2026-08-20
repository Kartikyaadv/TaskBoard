from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.task import TaskPriority, TaskStatus
from app.schemas.activity_log import ActivityLogRead
from app.schemas.comment import CommentRead
from app.schemas.user import UserRead


class TaskBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    status: TaskStatus = TaskStatus.PENDING
    priority: TaskPriority = TaskPriority.MEDIUM
    assigned_to: int | None = None
    due_date: date | None = None


class TaskCreate(TaskBase):
    actor_user_id: int | None = None  # for the activity log, not stored on the task


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    assigned_to: int | None = None
    due_date: date | None = None
    actor_user_id: int | None = None


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    status: TaskStatus
    priority: TaskPriority
    due_date: date | None
    created_at: datetime
    updated_at: datetime
    assignee: UserRead | None
    is_overdue: bool = False

    @staticmethod
    def compute_overdue(status: TaskStatus, due_date: date | None) -> bool:
        if due_date is None or status == TaskStatus.COMPLETED:
            return False
        return due_date < date.today()

    @model_validator(mode="after")
    def _set_is_overdue(self) -> "TaskRead":
        self.is_overdue = self.compute_overdue(self.status, self.due_date)
        return self


class TaskDetail(TaskRead):
    comments: list[CommentRead] = []
    activity: list[ActivityLogRead] = []
