#!/usr/bin/env bash
# Update the production deployment: backup → pull latest code → rebuild → migrate (automatic) → health check.
#
#   ./deploy/update.sh
#
# Database migrations run automatically when the app container starts (RUN_MIGRATIONS=true).
set -euo pipefail

cd "$(dirname "$0")/.."

PORT="$(grep -E '^APP_PORT=' .env 2>/dev/null | head -n1 | cut -d= -f2 | tr -d '"' || true)"
PORT="${PORT:-3000}"

echo "[update] 1/5 backup"
./deploy/backup.sh

echo "[update] 2/5 pull latest code"
git fetch --prune origin
git pull --ff-only

echo "[update] 3/5 rebuild and restart"
docker compose up -d --build

echo "[update] 4/5 health check (up to 90 s)"
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    echo "[update] healthy"
    break
  fi
  sleep 3
done
curl -fsS "http://127.0.0.1:${PORT}/api/health" || { echo "[update] health check FAILED — see: docker compose logs --tail 100 app" >&2; exit 1; }
echo

echo "[update] 5/5 cleanup of dangling images"
docker image prune -f >/dev/null
docker compose ps
