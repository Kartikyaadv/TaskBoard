from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.task import TaskPriority, TaskStatus
from app.repositories.task_repository import TaskFilters
from app.schemas.common import Page
from app.schemas.task import TaskCreate, TaskDetail, TaskRead, TaskUpdate
from app.services.task_service import TaskService
from app.utils.pagination import PageParams, page_params

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


@router.get("", response_model=Page[TaskRead])
def list_tasks(
    status_: TaskStatus | None = Query(default=None, alias="status"),
    priority: TaskPriority | None = None,
    assignee: int | None = None,
    search: str | None = Query(default=None, max_length=200),
    sort_by: str = Query(default="created_at"),
    sort_dir: str = Query(default="desc", pattern="^(asc|desc)$"),
    page_params: PageParams = Depends(page_params),
    db: Session = Depends(get_db),
):
    filters = TaskFilters(status=status_, priority=priority, assignee=assignee, search=search)
    items, total = TaskService(db).list_tasks(filters, page_params, sort_by, sort_dir)
    return Page.build(items=items, total=total, page=page_params.page, limit=page_params.limit)


@router.get("/{task_id}", response_model=TaskDetail)
def get_task(task_id: int, db: Session = Depends(get_db)):
    return TaskService(db).get_task(task_id)


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, db: Session = Depends(get_db)):
    return TaskService(db).create_task(payload)


@router.put("/{task_id}", response_model=TaskRead)
def update_task(task_id: int, payload: TaskUpdate, db: Session = Depends(get_db)):
    return TaskService(db).update_task(task_id, payload)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, actor_user_id: int | None = None, db: Session = Depends(get_db)):
    TaskService(db).delete_task(task_id, actor_user_id)
