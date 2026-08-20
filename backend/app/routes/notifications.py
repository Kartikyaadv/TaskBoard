from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.notification import NotificationRead
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationRead])
def list_notifications(
    user_id: int = Query(...),
    unread_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    return NotificationService(db).list_notifications(user_id, unread_only)


@router.get("/unread-count")
def unread_count(user_id: int = Query(...), db: Session = Depends(get_db)):
    return {"count": NotificationService(db).count_unread(user_id)}


@router.post("/{notification_id}/read", response_model=NotificationRead)
def mark_read(notification_id: int, db: Session = Depends(get_db)):
    return NotificationService(db).mark_read(notification_id)


@router.post("/read-all", status_code=status.HTTP_204_NO_CONTENT)
def mark_all_read(user_id: int = Query(...), db: Session = Depends(get_db)):
    NotificationService(db).mark_all_read(user_id)
