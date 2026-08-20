import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401  (registers all models on Base.metadata)
from app.database import Base, get_db
from app.main import app as fastapi_app
from app.models.user import User

engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


fastapi_app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def client():
    return TestClient(fastapi_app)


@pytest.fixture
def seed_users():
    db = TestingSessionLocal()
    admin = User(name="Admin User", email="admin@test.com", role="admin")
    member = User(name="Member User", email="member@test.com", role="member")
    db.add_all([admin, member])
    db.commit()
    db.refresh(admin)
    db.refresh(member)
    ids = {"admin": admin.id, "member": member.id}
    db.close()
    return ids
