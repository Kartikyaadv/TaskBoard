"""
Seed script — run with `python -m app.seed` from the backend/ directory
(with the venv active). Safe to re-run, wipes existing rows first.
"""
from datetime import date, timedelta

from app.database import Base, SessionLocal, engine
from app.models.activity_log import ActivityLog
from app.models.comment import Comment
from app.models.notification import Notification
from app.models.task import Task, TaskPriority, TaskStatus
from app.models.user import User

USERS = [
    {"name": "Naitik Nayyar", "email": "naitik.nayyar@cloudsanalytics.ai", "role": "admin"},
    {"name": "Rashi Kukreja", "email": "rashi.kukreja@webvory.com", "role": "manager"},
    {"name": "Aarav Sharma", "email": "aarav.sharma@webvory.com", "role": "member"},
    {"name": "Diya Patel", "email": "diya.patel@webvory.com", "role": "member"},
    {"name": "Kabir Singh", "email": "kabir.singh@webvory.com", "role": "member"},
    {"name": "Meera Iyer", "email": "meera.iyer@webvory.com", "role": "member"},
]

TODAY = date(2026, 8, 19)


def _d(offset_days: int) -> date:
    return TODAY + timedelta(days=offset_days)


TASKS = [
    # (title, description, status, priority, assignee_index, due_offset_days)
    ("Set up CI pipeline for backend", "Add GitHub Actions workflow running pytest + lint on every PR.", TaskStatus.IN_PROGRESS, TaskPriority.HIGH, 2, 3),
    ("Design dashboard wireframes", "Low-fidelity wireframes for the metrics dashboard and task list.", TaskStatus.COMPLETED, TaskPriority.MEDIUM, 3, -5),
    ("Fix pagination bug on task list", "Page size param is ignored when sort_dir=asc.", TaskStatus.PENDING, TaskPriority.URGENT, 2, -1),
    ("Write API documentation", "Document all REST endpoints with example requests/responses.", TaskStatus.PENDING, TaskPriority.MEDIUM, 4, 5),
    ("Migrate staging DB to Postgres", "Move staging environment off SQLite.", TaskStatus.BLOCKED, TaskPriority.HIGH, 1, 10),
    ("Add dark mode toggle", "Persist theme preference in localStorage.", TaskStatus.PENDING, TaskPriority.LOW, 5, 14),
    ("Quarterly security audit", "Review dependency vulnerabilities and rotate secrets.", TaskStatus.IN_PROGRESS, TaskPriority.URGENT, 1, 2),
    ("Onboard new hire tooling access", "Provision accounts for the new frontend engineer.", TaskStatus.COMPLETED, TaskPriority.MEDIUM, 4, -3),
    ("Refactor task repository queries", "Extract shared filter logic to reduce duplication.", TaskStatus.IN_PROGRESS, TaskPriority.MEDIUM, 2, 4),
    ("Investigate slow dashboard load", "Dashboard summary query takes >2s with 10k+ tasks.", TaskStatus.PENDING, TaskPriority.HIGH, 3, -2),
    ("Client demo prep", "Prepare walkthrough script and sample data for Friday demo.", TaskStatus.PENDING, TaskPriority.URGENT, 0, 1),
    ("Update dependency versions", "Bump FastAPI, SQLAlchemy, and React to latest stable.", TaskStatus.BLOCKED, TaskPriority.LOW, 5, 20),
    ("Write unit tests for task service", "Cover create/update/delete and validation error paths.", TaskStatus.PENDING, TaskPriority.MEDIUM, 2, 7),
    ("Draft Q3 roadmap doc", "Summarize planned features for stakeholder review.", TaskStatus.COMPLETED, TaskPriority.MEDIUM, 1, -10),
    ("Fix mobile nav overlap bug", "Sidebar overlaps content below 768px width.", TaskStatus.PENDING, TaskPriority.HIGH, 3, -4),
    ("Set up error monitoring (Sentry)", "Wire up frontend + backend error tracking.", TaskStatus.PENDING, TaskPriority.LOW, 4, 12),
    ("Rewrite README with setup steps", "Include env vars, migration steps, and API docs link.", TaskStatus.IN_PROGRESS, TaskPriority.MEDIUM, 0, 1),
    ("Automate DB backups", "Nightly SQLite/Postgres backup to cloud storage.", TaskStatus.PENDING, TaskPriority.MEDIUM, 5, 15),
    ("Add task activity history", "Log status/priority changes as an audit trail.", TaskStatus.PENDING, TaskPriority.LOW, 2, 18),
    ("Resolve login redirect loop", "Users bounce between /login and /dashboard on stale token.", TaskStatus.BLOCKED, TaskPriority.URGENT, 3, -1),
    ("Optimize bundle size", "Code-split routes to cut initial JS payload.", TaskStatus.PENDING, TaskPriority.LOW, 4, 25),
    ("Weekly team sync notes", "Publish notes from Monday's planning meeting.", TaskStatus.COMPLETED, TaskPriority.LOW, 1, -1),
    ("Holiday calendar integration QA", "Verify the external holidays widget across countries.", TaskStatus.IN_PROGRESS, TaskPriority.MEDIUM, 5, 6),
    ("Prepare release notes v1.1", "Compile changelog for the upcoming release.", TaskStatus.PENDING, TaskPriority.MEDIUM, 0, 8),
]

COMMENTS = [
    (0, 2, "Started on the workflow yaml, should have a draft PR up today."),
    (0, 1, "Great, let's review it in tomorrow's standup."),
    (2, 2, "Reproduced locally — off-by-one in the offset calculation."),
    (2, 1, "Marking urgent since it's affecting the demo."),
    (4, 1, "Blocked on infra team provisioning the RDS instance."),
    (9, 3, "Looks like the count() query isn't using the status index."),
    (10, 0, "Slides are ready, just need final numbers from analytics."),
    (19, 3, "Token refresh logic seems to be the root cause, digging in."),
]

# (task_index, user_index, description) — extra entries on top of the
# "Created the task" entry every task gets automatically.
ACTIVITY = [
    (0, 2, "Changed status from Pending to In Progress"),
    (1, 3, "Changed status from In Progress to Completed"),
    (2, 2, "Changed priority from High to Urgent"),
    (4, 1, "Changed status from Pending to Blocked"),
    (8, 2, "Reassigned the task (Diya Patel → Aarav Sharma)"),
    (13, 1, "Changed status from In Progress to Completed"),
]

# (task_index, user_index, message, is_read)
NOTIFICATIONS = [
    (0, 2, 'You were assigned to "Set up CI pipeline for backend"', True),
    (2, 2, 'You were assigned to "Fix pagination bug on task list"', False),
    (6, 1, 'You were assigned to "Quarterly security audit"', False),
    (0, 2, 'New comment on "Set up CI pipeline for backend"', False),
    (19, 3, 'New comment on "Resolve login redirect loop"', False),
]


def run() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        db.query(Notification).delete()
        db.query(ActivityLog).delete()
        db.query(Comment).delete()
        db.query(Task).delete()
        db.query(User).delete()
        db.commit()

        users = [User(**data) for data in USERS]
        db.add_all(users)
        db.commit()
        for user in users:
            db.refresh(user)

        tasks = []
        for title, description, status_, priority, assignee_idx, offset in TASKS:
            tasks.append(
                Task(
                    title=title,
                    description=description,
                    status=status_,
                    priority=priority,
                    assigned_to=users[assignee_idx].id,
                    due_date=_d(offset),
                )
            )
        db.add_all(tasks)
        db.commit()
        for task in tasks:
            db.refresh(task)

        for task_idx, user_idx, text in COMMENTS:
            db.add(Comment(task_id=tasks[task_idx].id, user_id=users[user_idx].id, comment=text))
        db.commit()

        for task in tasks:
            db.add(ActivityLog(task_id=task.id, user_id=task.assigned_to, description="Created the task"))
        for task_idx, user_idx, text in ACTIVITY:
            db.add(ActivityLog(task_id=tasks[task_idx].id, user_id=users[user_idx].id, description=text))
        db.commit()

        for task_idx, user_idx, message, is_read in NOTIFICATIONS:
            db.add(
                Notification(
                    task_id=tasks[task_idx].id, user_id=users[user_idx].id, message=message, is_read=is_read
                )
            )
        db.commit()

        print(
            f"Seeded {len(users)} users, {len(tasks)} tasks, {len(COMMENTS)} comments, "
            f"{len(tasks) + len(ACTIVITY)} activity entries, {len(NOTIFICATIONS)} notifications."
        )
    finally:
        db.close()


if __name__ == "__main__":
    run()
