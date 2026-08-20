# Task Management Dashboard

Internal team task-tracking dashboard: metrics overview, full task CRUD
(assignment, priority, status, comments, activity history), a
filterable/paginated task list, a drag-and-drop Kanban board, in-app
notifications, dark mode, and a live external "upcoming public holidays"
integration.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS v4, React Router, Axios |
| Backend | Python 3.11 + FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2 |
| Database | SQLite by default (schema is portable to PostgreSQL/MySQL, see below) |
| External API | [date.nager.at](https://date.nager.at) public holidays (free, no key needed) |
| Testing | pytest (backend) |
| Containerization | Docker + Docker Compose |

### Project Structure

```
task management/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, error handlers, router registration
│   │   ├── config.py        # Settings (env vars)
│   │   ├── database.py      # SQLAlchemy engine/session
│   │   ├── models/          # SQLAlchemy ORM models (User, Task, Comment, ActivityLog, Notification)
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── repositories/    # Data-access layer (queries, filtering, pagination)
│   │   ├── services/        # Business logic, sits between routes and repositories
│   │   ├── routes/          # REST endpoints
│   │   └── seed.py          # Demo data seed script
│   ├── alembic/              # DB migrations
│   ├── tests/                 # pytest suite (in-memory SQLite, no network calls)
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/      # Button, Modal, Input, Select, Table, Pagination,
│       │                    #   StatusBadge, PriorityBadge, TaskCard, etc.
│       ├── pages/           # DashboardPage, TaskListPage, TaskDetailPage, BoardPage
│       ├── services/        # API client modules (tasks, users, dashboard, external)
│       ├── hooks/           # useTasks, useDashboard, useTaskDetail, useDebounce
│       ├── context/         # CurrentUserContext, ToastContext, ThemeContext
│       └── utils/           # constants, date formatting, permissions, classnames helper
├── docker-compose.yml
└── README.md
```

## Setup Instructions

Prerequisites: Node.js 18+, Python 3.11+ (or Docker — see below for the
one-command version).

### Backend

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

copy .env.example .env          # macOS/Linux: cp .env.example .env

alembic upgrade head             # creates the SQLite DB + schema
python -m app.seed                # populates demo users/tasks/comments

uvicorn app.main:app --reload --port 8000
```

API runs at `http://127.0.0.1:8000`. Interactive Swagger docs (auto-generated
by FastAPI) are at `http://127.0.0.1:8000/docs`.

### Frontend

```bash
cd frontend
npm install
copy .env.example .env           # macOS/Linux: cp .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`. The dev server proxies `/api/*` to
`http://127.0.0.1:8000`, so there's no CORS setup needed locally as long as
both servers are running.

### With Docker

```bash
docker compose up --build
```

Frontend (nginx, proxying `/api` to the backend) at `http://localhost:8080`,
backend directly at `http://localhost:8000`. Migrations run and the demo
data seeds automatically on first start; the SQLite file persists in a named
volume across restarts.

### Running Tests

```bash
cd backend
.venv/Scripts/activate
pytest -v
```

24 tests covering task CRUD, filtering/search/pagination, dashboard counts,
comments, notifications (assignment/comment triggers, mark read/unread
count), role-based delete permission, and the external API integration
(mocked, no real network calls) — all against an in-memory SQLite DB.

## Environment Variables

**`backend/.env`**

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./task_management.db` | SQLAlchemy connection string. See [Database](#database) for Postgres/MySQL. |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated list of allowed frontend origins. |
| `HOLIDAYS_COUNTRY_CODE` | `GB` | Default country for the external holidays widget. |

**`frontend/.env`**

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base URL the frontend calls. Relative `/api` works with the dev proxy; point it at a full URL in production. |

## Database

Five tables — `users`, `tasks`, `comments`, `activity_logs`,
`notifications` — with `tasks.assigned_to → users.id`, `comments.task_id →
tasks.id` / `comments.user_id → users.id`, `activity_logs.task_id →
tasks.id` / `activity_logs.user_id → users.id`, and `notifications.task_id
→ tasks.id` / `notifications.user_id → users.id` foreign keys (see
`backend/app/models/`).

- **Migrations**: managed with Alembic (`backend/alembic/versions/`).
  `alembic upgrade head` builds the schema from scratch; `alembic revision
  --autogenerate -m "..."` generates a new migration after a model change.
- **Seed data**: `python -m app.seed` (from `backend/`, venv active) wipes and
  repopulates 6 users, 24 tasks across every status/priority combination
  (including a few overdue ones), a handful of comments, and activity log
  entries.
- **Switching database engines**: the code is plain SQLAlchemy with nothing
  SQLite-specific. For PostgreSQL: `pip install psycopg2-binary` and set
  `DATABASE_URL=postgresql+psycopg2://user:pass@localhost:5432/task_management`.
  For MySQL: `pip install pymysql` and `mysql+pymysql://...`. No code changes
  needed either way.

## API Documentation

Full interactive docs (request/response schemas, "try it out" console) are
auto-generated by FastAPI at `/docs`. Summary of endpoints:

| Method | Path | Notes |
|---|---|---|
| GET | `/api/tasks` | `status`, `priority`, `assignee`, `search`, `sort_by`, `sort_dir`, `page`, `limit` |
| GET | `/api/tasks/{id}` | Includes comments + activity history |
| POST | `/api/tasks` | Create. Optional `actor_user_id` for the activity log |
| PUT | `/api/tasks/{id}` | Partial update (any subset of fields); logs what changed |
| DELETE | `/api/tasks/{id}?actor_user_id={id}` | 403 unless the actor is a manager/admin |
| GET | `/api/tasks/{id}/comments` | |
| POST | `/api/tasks/{id}/comments` | `{ user_id, comment }` |
| GET | `/api/users` | |
| POST | `/api/users` | |
| GET | `/api/dashboard?current_user={id}` | Metric counts, incl. "assigned to current_user" |
| GET | `/api/external/holidays?country_code=GB` | External API integration |
| GET | `/api/notifications?user_id={id}&unread_only=false` | |
| GET | `/api/notifications/unread-count?user_id={id}` | |
| POST | `/api/notifications/{id}/read` | |
| POST | `/api/notifications/read-all?user_id={id}` | |

List endpoints return `{ items, total, page, limit, pages }`. Validation
errors return `422` with `{ detail, errors }`; not-found returns `404`;
forbidden returns `403`; the external API route returns `502` on upstream
failure instead of a raw 500 (handled centrally in `app/utils/exceptions.py`).

## Assumptions

- **Authentication**: real login is listed as a bonus feature, not a core
  requirement (the core ask is just a "current user" concept for the
  dashboard metric). Instead of building a full auth flow, the app has a
  "Logged in as" user switcher in the header that every current-user feature
  reads from — comments, activity attribution, the my-tasks metric, etc.
- **Role-based access**: a basic version is implemented — only `admin`/
  `manager` users can delete a task (enforced both in the UI, which hides the
  button, and in the API, which checks the `actor_user_id` passed with the
  request and returns 403 otherwise). Since there's no real login session,
  this check trusts a client-supplied user id rather than a verified identity
  — a reasonable stand-in given no auth system exists, but not a substitute
  for real RBAC.
- **Database**: SQLite by default since it needs no setup and is listed as
  acceptable. The models are plain SQLAlchemy, so switching to Postgres or
  MySQL is just a connection-string change (see Database section above).
- **External API default country**: defaults to `GB` instead of `IN` — the
  Nager.Date API has no holiday data for India (confirmed, returns 204 for
  every date in 2026). Treated as a normal empty state, and the country is
  switchable from the dashboard widget.
- **Comments**: create + list only, no edit/delete, since the brief only
  specifies a comments table with no update behavior.
- **Activity history**: implemented per-task (status/priority/assignee/due
  date/title/description changes are logged with who and when), shown on the
  Task Detail page. This doubles as a lightweight audit trail, though there's
  no separate system-wide audit log view.
- **Kanban board**: fetches up to 100 tasks unpaginated and groups them
  client-side by status, since a board view needs everything on screen at
  once rather than a page at a time. Fine at this app's scale; a larger
  dataset would need a different approach (e.g. paginating within each
  column).
- **Notifications**: in-app only (bell icon, unread badge, mark read/mark
  all read), polled every 20s — not push/WebSocket-based. Triggered on task
  assignment and on new comments on a task you're assigned to. No email/SMS.
- **Dark mode**: a manual light/dark toggle (persisted to localStorage),
  defaulting to the OS preference on first visit. Not a third "system" mode
  you can switch back to once you've picked one explicitly.

## Not Implemented

Bonus features skipped due to time: full auth (real login/sessions), file
attachments, WebSocket/live updates, background jobs.
