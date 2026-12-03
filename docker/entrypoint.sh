#!/bin/sh
# Apply pending database migrations, then start the app. Set RUN_MIGRATIONS=false to skip
# (e.g. when migrations run as a separate release step).
set -e

if [ -z "${AUTH_SECRET:-}" ]; then
  echo "[entrypoint] AUTH_SECRET is not set. Generate one with: openssl rand -base64 32" >&2
  exit 1
fi

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "[entrypoint] applying database migrations…"
  prisma migrate deploy
fi

exec "$@"
