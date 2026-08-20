from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate
from app.utils.exceptions import ConflictError, NotFoundError


class UserService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def list_users(self) -> list[User]:
        return self.repo.list_all()

    def get_user(self, user_id: int) -> User:
        user = self.repo.get(user_id)
        if user is None:
            raise NotFoundError(f"User {user_id} not found")
        return user

    def create_user(self, payload: UserCreate) -> User:
        if self.repo.get_by_email(payload.email) is not None:
            raise ConflictError(f"A user with email {payload.email} already exists")
        return self.repo.create(name=payload.name, email=payload.email, role=payload.role)
