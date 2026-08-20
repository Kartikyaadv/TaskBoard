#!/bin/sh
set -e

alembic upgrade head

if [ ! -f /app/data/.seeded ]; then
  python -m app.seed
  touch /app/data/.seeded
fi

exec uvicorn app.main:app --host 0.0.0.0 --port 8000
