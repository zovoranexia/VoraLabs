#!/usr/bin/env bash
# Creates (or resets) the two PUBLIC demo accounts of the Timor Marina Square site:
#   admin@timormarina.demo  /  admin12345   SUPER_ADMIN   (backoffice: sign in at https://hotel1.vorakai.com/login, you land in /admin)
#   user@timormarina.demo   /  user12345    GUEST         (guest account: bookings, profile; same /login page)
#
# Why a script? The repo's own tools demand 10-12+ character passwords (`user:set`, `seed-prod`), and the demo passwords are
# deliberately simple because they are shown on the portfolio page. The sign-in form itself accepts any password length.
# Re-running the script just resets the two passwords and re-activates the accounts.
#
# Run it from the folder that holds the app's docker-compose.prod.yml (README step 5), AFTER the stack has started once:
#   ./create-demo-users.sh
#   DEMO_ADMIN_PASSWORD=... DEMO_USER_PASSWORD=... ./create-demo-users.sh
set -euo pipefail
cd "$(dirname "$0")"

docker compose run --rm -T \
  -e DEMO_ADMIN_PASSWORD="${DEMO_ADMIN_PASSWORD:-admin12345}" \
  -e DEMO_USER_PASSWORD="${DEMO_USER_PASSWORD:-user12345}" \
  tools node - <<'JS'
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const db = new PrismaClient();
const accounts = [
  ["admin@timormarina.demo", "Demo Admin", "SUPER_ADMIN", process.env.DEMO_ADMIN_PASSWORD],
  ["user@timormarina.demo", "Demo Guest", "GUEST", process.env.DEMO_USER_PASSWORD],
];

(async () => {
  for (const [email, name, role, password] of accounts) {
    const passwordHash = await bcrypt.hash(password, 12);
    const common = { name, role, passwordHash, isActive: true, emailVerified: new Date() };
    await db.user.upsert({ where: { email }, update: common, create: { email, ...common } });
    console.log(`demo account ready: ${email} (${role})`);
  }
})()
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
JS
