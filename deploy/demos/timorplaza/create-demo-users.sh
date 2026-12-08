#!/usr/bin/env bash
# Fills the Timor Plaza demo: the repo's own seed (buildings, tenants, categories, events, vacancies), its labelled DEMO
# sample data (cinema listings + showtimes, leasing units, a promo, a news item, a vacancy, a café, mall opening hours)
# and the PUBLIC staff logins
#   admin@timorplaza.demo   /  admin12345   SUPER_ADMIN   (sign in at https://store1.vorakai.com/admin/login)
#   marketing@timorplaza.demo / staff12345  MARKETING_MANAGER   (also leasing@, hr@, concierge@, viewer@timorplaza.demo, same password)
#
# Run it from the folder that holds docker-compose.yml, AFTER the stack has started once (README step 4). Needs
# create-demo-users.ts next to docker-compose.yml. Safe to re-run: it refreshes the time-based demo rows (the promo, the
# showtimes and the vacancy expire after a few days) and resets the demo passwords / two-factor. Run it again whenever
# the demo pages start looking empty.
#   ./create-demo-users.sh
#   DEMO_ADMIN_PASSWORD=... DEMO_STAFF_PASSWORD=... ./create-demo-users.sh
#
# NODE_ENV=development is deliberate: the repo's seed-demo.ts refuses to run with NODE_ENV=production.
set -euo pipefail
cd "$(dirname "$0")"

docker compose run --rm -T \
  -e NODE_ENV=development \
  -e DEMO_ADMIN_PASSWORD="${DEMO_ADMIN_PASSWORD:-admin12345}" \
  -e DEMO_STAFF_PASSWORD="${DEMO_STAFF_PASSWORD:-staff12345}" \
  -v "$PWD/create-demo-users.ts:/app/create-demo-users.ts:ro" \
  migrate sh -c "npx prisma db seed && npx tsx prisma/seed-demo.ts && npx tsx create-demo-users.ts"
