/**
 * Creates (or resets) the PUBLIC demo staff accounts of the Timor Plaza live demo.
 *
 * Mounted read-only into the `migrate` container as /app/create-demo-users.ts and run by create-demo-users.sh.
 * Safe to repeat: existing accounts are kept and only get their role, password and "active" flag reset, and any
 * two-factor setup is removed (a visitor who switched 2FA on for a shared demo account would lock everybody out).
 *
 * The repo's own `admin:create` refuses passwords under 12 characters; the public demo passwords are shorter on
 * purpose (they are printed on the portfolio card), so the hash is written directly, with the same Argon2id
 * parameters as src/lib/auth.ts (sign-in does not enforce the minimum length, only sign-up / change-password do).
 */
import { hash } from "@node-rs/argon2";
import { randomBytes } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Role } from "./src/generated/prisma/client";

const ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD ?? "admin12345";
const STAFF_PASSWORD = process.env.DEMO_STAFF_PASSWORD ?? "staff12345";

const USERS: { email: string; name: string; role: Role; password: string }[] = [
  { email: "admin@timorplaza.demo", name: "Demo Admin", role: "SUPER_ADMIN", password: ADMIN_PASSWORD },
  { email: "marketing@timorplaza.demo", name: "Demo Marketing", role: "MARKETING_MANAGER", password: STAFF_PASSWORD },
  { email: "leasing@timorplaza.demo", name: "Demo Leasing Officer", role: "DIRECTORY_LEASING_OFFICER", password: STAFF_PASSWORD },
  { email: "hr@timorplaza.demo", name: "Demo HR Recruiter", role: "HR_RECRUITER", password: STAFF_PASSWORD },
  { email: "concierge@timorplaza.demo", name: "Demo Concierge", role: "CONCIERGE_SUPPORT", password: STAFF_PASSWORD },
  { email: "viewer@timorplaza.demo", name: "Demo Viewer", role: "VIEWER_AUDITOR", password: STAFF_PASSWORD },
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    for (const u of USERS) {
      const passwordHash = await hash(u.password, { memoryCost: 19_456, timeCost: 2, parallelism: 1 });
      await prisma.$transaction(async (tx) => {
        const existing = await tx.user.findUnique({ where: { email: u.email }, select: { id: true } });
        let id = existing?.id;
        if (id) {
          await tx.user.update({
            where: { id },
            data: { name: u.name, role: u.role, isActive: true, emailVerified: true, twoFactorEnabled: false },
          });
        } else {
          id = randomBytes(16).toString("hex");
          await tx.user.create({ data: { id, name: u.name, email: u.email, emailVerified: true, role: u.role, isActive: true } });
          await tx.auditLog.create({
            data: { actorId: null, action: "CREATE", entityType: "User", entityId: id, afterJson: { email: u.email, name: u.name, role: u.role, via: "demo-script" } },
          });
        }
        await tx.twoFactor.deleteMany({ where: { userId: id } });
        const credential = await tx.account.findFirst({ where: { userId: id, providerId: "credential" }, select: { id: true } });
        if (credential) {
          await tx.account.update({ where: { id: credential.id }, data: { password: passwordHash } });
        } else {
          await tx.account.create({
            data: { id: randomBytes(16).toString("hex"), accountId: id, providerId: "credential", userId: id, password: passwordHash },
          });
        }
      });
      console.log(`  • ${u.email.padEnd(28)} ${u.role}`);
    }
    console.log("Demo accounts ready.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
