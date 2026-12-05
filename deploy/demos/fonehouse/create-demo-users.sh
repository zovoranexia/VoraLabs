#!/usr/bin/env bash
# Creates (or resets) the two PUBLIC demo accounts of the FoneHaus shop:
#   admin@fonehaus.demo  /  admin12345   SUPER_ADMIN   (admin dashboard: https://shop2.vorakai.com/admin/login)
#   user@fonehaus.demo   /  user12345    CUSTOMER      (storefront account: orders, wishlist, addresses)
#
# Why a script? The app's seed demands a 12+ character admin password and, in production, never creates demo accounts.
# These demo passwords are deliberately simple and are shown on the portfolio page, so we set them after the first start.
# The login form itself accepts any password length. Re-running the script just resets the two passwords.
#
# Run it from the folder that holds the app's docker-compose.yml (README step 5), AFTER the stack has started once:
#   ./create-demo-users.sh
#   DEMO_ADMIN_PASSWORD=... DEMO_USER_PASSWORD=... ./create-demo-users.sh
set -euo pipefail
cd "$(dirname "$0")"

docker compose exec -T \
  -e DEMO_ADMIN_PASSWORD="${DEMO_ADMIN_PASSWORD:-admin12345}" \
  -e DEMO_USER_PASSWORD="${DEMO_USER_PASSWORD:-user12345}" \
  api node - <<'JS'
const { hash } = require("@node-rs/argon2");
const { PrismaClient } = require("@prisma/client");

// Same argon2id parameters as the app (apps/api/src/common/password.ts and prisma/seed/users.ts).
const ARGON2_OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

const prisma = new PrismaClient();
const accounts = [
  ["admin@fonehaus.demo", "FoneHaus", "Admin (demo)", "SUPER_ADMIN", process.env.DEMO_ADMIN_PASSWORD],
  ["user@fonehaus.demo", "Demo", "User", "CUSTOMER", process.env.DEMO_USER_PASSWORD],
];

(async () => {
  for (const [email, firstName, lastName, roleKey, password] of accounts) {
    const role = await prisma.role.findUniqueOrThrow({ where: { key: roleKey } });
    const passwordHash = await hash(password, ARGON2_OPTIONS);
    const common = { passwordHash, firstName, lastName, roleId: role.id, status: "ACTIVE", emailVerifiedAt: new Date(), failedLoginAttempts: 0, lockedUntil: null, deletedAt: null };
    await prisma.user.upsert({
      where: { email },
      update: common,
      create: { email, locale: "en", phone: roleKey === "CUSTOMER" ? "+67077001234" : null, ...common },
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
