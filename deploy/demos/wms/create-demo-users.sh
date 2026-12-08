#!/usr/bin/env bash
# Fills the WMS Integrated demo: demo dataset (warehouses, SKUs, purchase orders, stock, orders, shipments, an RMA, counts)
# and the PUBLIC logins
#   admin@wms.local     /  admin12345   SUPER_ADMIN   (sign in at https://warehouse1.vorakai.com/login)
#   manager@wms.local   /  staff12345   WAREHOUSE_MANAGER   (also controller@, operator1-3@, auditor@wms.local, same password)
#
# Run it from the folder that holds docker-compose.yml, AFTER the stack has started once (README step 5). Needs
# create-demo-users.ts next to docker-compose.yml. Safe to re-run: the demo dataset is only created into an EMPTY database;
# a re-run just resets the passwords. (Seeding NEVER overwrites existing passwords by itself, which is why the script does.)
#   ./create-demo-users.sh
#   DEMO_ADMIN_PASSWORD=... DEMO_STAFF_PASSWORD=... ./create-demo-users.sh
set -euo pipefail
cd "$(dirname "$0")"

STAFF="${DEMO_STAFF_PASSWORD:-staff12345}"
docker compose run --rm -T \
  -e SEED_USER_PASSWORD="$STAFF" \
  -e DEMO_ADMIN_PASSWORD="${DEMO_ADMIN_PASSWORD:-admin12345}" \
  -e DEMO_STAFF_PASSWORD="$STAFF" \
  tools sh -c "npx prisma db seed && npx tsx create-demo-users.ts"
