from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.routes import comments, dashboard, external, notifications, tasks, users
from app.utils.exceptions import register_exception_handlers

settings = get_settings()

app = FastAPI(
    title="Task Management Dashboard API",
    description="Internal task & team management API — tasks, users, comments, dashboard metrics.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)


@app.exception_handler(RequestValidationError)
async def handle_validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Validation error", "errors": exc.errors()},
    )


app.include_router(dashboard.router)
app.include_router(tasks.router)
app.include_router(comments.router)
app.include_router(users.router)
app.include_router(external.router)
app.include_router(notifications.router)


@app.get("/api/health", tags=["health"])
def health_check():
    return {"status": "ok"}
