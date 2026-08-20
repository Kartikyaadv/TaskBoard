from datetime import date

from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.task import Task, TaskPriority, TaskStatus
from app.utils.pagination import PageParams


class TaskFilters:
    def __init__(
        self,
        status: TaskStatus | None = None,
        priority: TaskPriority | None = None,
        assignee: int | None = None,
        search: str | None = None,
    ):
        self.status = status
        self.priority = priority
        self.assignee = assignee
        self.search = search


class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def _base_query(self, filters: TaskFilters) -> Select:
        query = select(Task).options(joinedload(Task.assignee))
        if filters.status is not None:
            query = query.where(Task.status == filters.status)
        if filters.priority is not None:
            query = query.where(Task.priority == filters.priority)
        if filters.assignee is not None:
            query = query.where(Task.assigned_to == filters.assignee)
        if filters.search:
            like = f"%{filters.search}%"
            query = query.where(or_(Task.title.ilike(like), Task.description.ilike(like)))
        return query

    def list_paginated(
        self, filters: TaskFilters, page_params: PageParams, sort_by: str, sort_dir: str
    ) -> tuple[list[Task], int]:
        query = self._base_query(filters)

        total = self.db.scalar(select(func.count()).select_from(query.with_only_columns(Task.id).subquery()))

        sort_column = {
            "title": Task.title,
            "priority": Task.priority,
            "status": Task.status,
            "due_date": Task.due_date,
            "created_at": Task.created_at,
            "updated_at": Task.updated_at,
        }.get(sort_by, Task.created_at)
        order = sort_column.asc() if sort_dir == "asc" else sort_column.desc()

        query = query.order_by(order).offset(page_params.offset).limit(page_params.limit)
        items = list(self.db.scalars(query).unique())
        return items, total or 0

    def get(self, task_id: int) -> Task | None:
        return self.db.scalar(
            select(Task).options(joinedload(Task.assignee)).where(Task.id == task_id)
        )

    def create(self, **fields) -> Task:
        task = Task(**fields)
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task

    def update(self, task: Task, **fields) -> Task:
        for key, value in fields.items():
            setattr(task, key, value)
        self.db.commit()
        self.db.refresh(task)
        return task

    def delete(self, task: Task) -> None:
        self.db.delete(task)
        self.db.commit()

    def dashboard_counts(self, current_user_id: int | None) -> dict:
        rows = self.db.execute(select(Task.status, func.count()).group_by(Task.status)).all()
        counts_by_status = {status.value: count for status, count in rows}

        total = sum(counts_by_status.values())
        overdue = self.db.scalar(
            select(func.count()).where(Task.due_date < date.today(), Task.status != TaskStatus.COMPLETED)
        )
        my_tasks = 0
        if current_user_id is not None:
            my_tasks = self.db.scalar(
                select(func.count()).where(Task.assigned_to == current_user_id)
            )

        return {
            "total_tasks": total,
            "pending_tasks": counts_by_status.get(TaskStatus.PENDING.value, 0),
            "in_progress_tasks": counts_by_status.get(TaskStatus.IN_PROGRESS.value, 0),
            "completed_tasks": counts_by_status.get(TaskStatus.COMPLETED.value, 0),
            "blocked_tasks": counts_by_status.get(TaskStatus.BLOCKED.value, 0),
            "overdue_tasks": overdue or 0,
            "my_tasks": my_tasks or 0,
        }
