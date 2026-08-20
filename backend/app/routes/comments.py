from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.comment import CommentCreate, CommentRead
from app.services.comment_service import CommentService

router = APIRouter(prefix="/api/tasks/{task_id}/comments", tags=["comments"])


@router.get("", response_model=list[CommentRead])
def list_comments(task_id: int, db: Session = Depends(get_db)):
    return CommentService(db).list_comments(task_id)


@router.post("", response_model=CommentRead, status_code=status.HTTP_201_CREATED)
def add_comment(task_id: int, payload: CommentCreate, db: Session = Depends(get_db)):
    return CommentService(db).add_comment(task_id, payload)
