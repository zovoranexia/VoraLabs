/**
 * Demo data for the Timor Fleet live demo. Run inside the `tools` container (see create-demo-users.sh):
 *
 *   docker compose run --rm tools npx tsx create-demo-users.ts
 *
 * 1. Sample fleet (8 vehicles with photos), idempotent.
 * 2. On an EMPTY users table only: the repo's own demo data (staff, driver, two customers, bookings in every state,
 *    fleet alerts, expenses), exactly what `npm run dev:db` creates, so the dashboards are not empty.
 * 3. Always: the two PUBLIC logins shown on the portfolio page. The upstream demo accounts are renamed/re-keyed
 *    (owner -> admin@timorfleet.demo, Maria -> user@timorfleet.demo) so they keep their bookings, and their passwords
 *    are reset. The repo's registration form demands 10+ characters, the login form accepts any length.
 *
 * The other upstream demo accounts (admin@/driver@/joao@timorfleet.test) keep their documented password TimorFleet#2026.
 */
import { tmpdir } from "node:os";
import path from "node:path";
import { seedCatalog } from "./prisma/seed-catalog";
import { hashPassword } from "./src/server/auth/password";
import { createDb } from "./src/server/db";
import { LocalDiskStorage } from "./src/server/storage/local";
import { seedDemo } from "./scripts/demo-data";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const db = createDb(url, { max: 2 });

const adminPassword = process.env.DEMO_ADMIN_PASSWORD || "admin12345";
const userPassword = process.env.DEMO_USER_PASSWORD || "user12345";

async function main() {
  if ((await db.vehicle.count()) === 0) console.log(`seeded ${await seedCatalog(db)} vehicles`);

  if ((await db.user.count()) === 0) {
    // The demo KYC / receipt placeholders are written to a throw-away folder: production has no local-disk storage.
    await seedDemo(db, new LocalDiskStorage(path.join(tmpdir(), "timorfleet-demo-docs"), "http://localhost:3000", "unused"));
    console.log("created demo accounts and bookings");
  }

  const accounts = [
    { from: "owner@timorfleet.test", email: "admin@timorfleet.demo", role: "OWNER", name: "Demo Admin", phone: "+67077000001", password: adminPassword },
    { from: "maria@timorfleet.test", email: "user@timorfleet.demo", role: "CUSTOMER", name: "Maria Soares", phone: "+67077123456", password: userPassword },
  ] as const;

  for (const a of accounts) {
    const passwordHash = await hashPassword(a.password);
    const existing = await db.user.findFirst({ where: { email: { in: [a.email, a.from] } } });
    if (existing) await db.user.update({ where: { id: existing.id }, data: { email: a.email, passwordHash, isActive: true } });
    else await db.user.create({ data: { name: a.name, email: a.email, phone: a.phone, passwordHash, role: a.role, preferredLocale: "en" } });
    console.log(`demo account ready: ${a.email} (${a.role})`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
