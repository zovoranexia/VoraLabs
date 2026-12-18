#!/usr/bin/env bash
# Wipes the Vora Kiosk live demo and seeds it again (README step 7 runs it every night from cron).
#
# The ledger cannot be edited in place: postings and audit rows are append-only and protected by triggers, so the only way
# back to a clean demo is a fresh database. `down -v` removes ONLY this project's containers and its pgdata volume
# (Compose project "vorakioskdemo", fixed in docker-compose.demo.yml); images are kept, so nothing is rebuilt.
#
# What a reset undoes: sales, float moves and approvals made by visitors, changed passwords, re-enrolled or reset
# authenticators, locked accounts, and registered Web POS devices (each visitor registers their own browser again).
set -euo pipefail
cd "$(dirname "$0")"

echo "== $(date -u '+%Y-%m-%d %H:%M:%S UTC') resetting the Vora Kiosk demo"
docker compose down -v --remove-orphans
docker compose up -d
./create-demo-users.sh
echo "== done"
