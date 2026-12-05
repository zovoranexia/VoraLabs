#!/usr/bin/env bash
# Creates (or resets) the two PUBLIC demo accounts of the Aura Dili shop:
#   admin@auradili.local  /  admin12345   SUPER_ADMIN   (admin dashboard: https://shop1.vorakai.com/admin/login)
#   user@auradili.local   /  user12345    CUSTOMER      (storefront account: orders, wishlist, addresses)
#
# Why a script? In production the app's seed demands a 12+ character admin password and never creates demo accounts.
# These demo passwords are deliberately simple and are shown on the portfolio page, so we set them after the first start.
# The login form itself accepts any password length. Re-running the script just resets the two passwords.
#
# Run it from the folder that holds the app's docker-compose.yml (README step 4), AFTER the app has started once:
#   ./create-demo-users.sh
#   DEMO_ADMIN_PASSWORD=... DEMO_USER_PASSWORD=... ./create-demo-users.sh
set -euo pipefail
cd "$(dirname "$0")"

docker compose exec -T \
  -e DEMO_ADMIN_PASSWORD="${DEMO_ADMIN_PASSWORD:-admin12345}" \
  -e DEMO_USER_PASSWORD="${DEMO_USER_PASSWORD:-user12345}" \
  app node - <<'JS'
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

// The entrypoint exports DATABASE_URL only for the server process; rebuild it the same way for this one-off process.
const e = process.env, enc = encodeURIComponent;
process.env.DATABASE_URL ||= `postgresql://${enc(e.POSTGRES_USER || "auradili")}:${enc(e.POSTGRES_PASSWORD || "")}@${e.POSTGRES_HOST || "db"}:5432/${enc(e.POSTGRES_DB || "auradili")}?schema=public`;

const prisma = new PrismaClient();
const accounts = [
  ["admin@auradili.local", "Aura Dili Admin (demo)", "SUPER_ADMIN", e.DEMO_ADMIN_PASSWORD],
  ["user@auradili.local", "Demo User", "CUSTOMER", e.DEMO_USER_PASSWORD],
];

(async () => {
  for (const [email, name, roleKey, password] of accounts) {
    const role = await prisma.role.findUniqueOrThrow({ where: { key: roleKey } });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email },
      // tokenVersion +1 signs out any session issued before the reset; failedLogins/lockedUntil clear a lockout.
      update: { name, passwordHash, isActive: true, failedLogins: 0, lockedUntil: null, tokenVersion: { increment: 1 } },
      create: { email, name, passwordHash, locale: "en", phone: roleKey === "CUSTOMER" ? "+67077001234" : null },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
    console.log(`demo account ready: ${email} (${roleKey})`);
  }
})()
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
JS
