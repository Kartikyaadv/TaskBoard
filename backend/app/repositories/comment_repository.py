from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.comment import Comment


class CommentRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_task(self, task_id: int) -> list[Comment]:
        return list(
            self.db.scalars(
                select(Comment)
                .options(joinedload(Comment.author))
                .where(Comment.task_id == task_id)
                .order_by(Comment.created_at)
            )
        )

    def create(self, *, task_id: int, user_id: int, comment: str) -> Comment:
        row = Comment(task_id=task_id, user_id=user_id, comment=comment)
        self.db.add(row)
        self.db.commit()
        self.db.refresh(row)
        return row
