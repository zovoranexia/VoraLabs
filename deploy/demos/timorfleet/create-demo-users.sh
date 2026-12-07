#!/usr/bin/env bash
# Fills the Timor Fleet demo: sample fleet + demo bookings (first run) and the two PUBLIC logins
#   admin@timorfleet.demo  /  admin12345   OWNER      (back office: sign in at https://car1.vorakai.com/login, then /admin incl. Reports)
#   user@timorfleet.demo   /  user12345    CUSTOMER   (customer account with bookings: /account)
#
# Run it from the folder that holds docker-compose.yml, AFTER the stack has started once (README step 5). Needs
# create-demo-users.ts next to docker-compose.yml. Re-running only resets the two passwords (it never duplicates data).
#   ./create-demo-users.sh
#   DEMO_ADMIN_PASSWORD=... DEMO_USER_PASSWORD=... ./create-demo-users.sh
set -euo pipefail
cd "$(dirname "$0")"

docker compose run --rm -T \
  -e DEMO_ADMIN_PASSWORD="${DEMO_ADMIN_PASSWORD:-admin12345}" \
  -e DEMO_USER_PASSWORD="${DEMO_USER_PASSWORD:-user12345}" \
  tools npx tsx create-demo-users.ts
