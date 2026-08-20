from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.user import UserRead


class ActivityLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    description: str
    created_at: datetime
    actor: UserRead | None
