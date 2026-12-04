#!/usr/bin/env bash
# Creates (or resets) the two PUBLIC demo accounts of the Lorosa'e Express back-office:
#   admin@lorosae.test  /  admin12345   SUPER_ADMIN   (everything)
#   user@lorosae.test   /  user12345    AGENT         (loket agent: walk-in sales, passport scan)
#
# Why not `pnpm staff:create`? That CLI insists on 12+ character passwords; these demo passwords are deliberately simple
# and shown on the portfolio page. Production mode never seeds the *@lorosae.test dev accounts, so we insert our own.
# Run it after the API has started once (migrations create the `users` table). Re-running just resets the passwords.
#
#   ./create-demo-users.sh
#   DEMO_ADMIN_PASSWORD=... DEMO_USER_PASSWORD=... ./create-demo-users.sh
set -euo pipefail
cd "$(dirname "$0")"

docker compose exec -T \
  -e DEMO_ADMIN_PASSWORD="${DEMO_ADMIN_PASSWORD:-admin12345}" \
  -e DEMO_USER_PASSWORD="${DEMO_USER_PASSWORD:-user12345}" \
  api node - <<'JS'
const { Pool } = require("pg");
const { randomBytes, scryptSync } = require("node:crypto");

// Same format as apps/api/src/auth/staff.service.ts: scrypt$<salt b64>$<hash b64> (scryptSync defaults, 64-byte key).
const hash = (password) => {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64")}$${scryptSync(password, salt, 64).toString("base64")}`;
};

const accounts = [
  ["admin@lorosae.test", "Demo Admin", "SUPER_ADMIN", process.env.DEMO_ADMIN_PASSWORD],
  ["user@lorosae.test", "Demo User", "AGENT", process.env.DEMO_USER_PASSWORD],
];

(async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    for (const [email, name, role, password] of accounts) {
      await pool.query(
        `INSERT INTO users (email, full_name, role, password_hash, is_active) VALUES ($1,$2,$3::user_role,$4,true)
         ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name, role = EXCLUDED.role, password_hash = EXCLUDED.password_hash, is_active = true`,
        [email, name, role, hash(password)],
      );
      console.log(`demo account ready: ${email} (${role})`);
    }
  } finally {
    await pool.end();
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
JS
