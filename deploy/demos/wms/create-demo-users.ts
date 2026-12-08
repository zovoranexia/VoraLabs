/**
 * Sets the PUBLIC demo passwords of the WMS Integrated live demo. Runs after `prisma db seed` inside the `tools`
 * container (see create-demo-users.sh):
 *
 *   admin@wms.local                                  admin12345   SUPER_ADMIN
 *   manager@ controller@ operator1-3@ auditor@wms.local   staff12345   Warehouse manager, inventory controller, operators, finance auditor
 *
 * The upstream seed gives all seven demo users ONE shared password (SEED_USER_PASSWORD, 10+ characters); this script
 * then gives the administrator their own. Re-running it only resets the passwords and clears any lockout.
 * The sign-in form accepts any length; the demo passwords are deliberately simple because the portfolio page shows them.
 */
import { hash } from "bcryptjs";
import { createClient } from "./prisma/seed/context";

const adminPassword = process.env.DEMO_ADMIN_PASSWORD || "admin12345";
const staffPassword = process.env.DEMO_STAFF_PASSWORD || "staff12345";
const staffEmails = ["manager", "controller", "operator1", "operator2", "operator3", "auditor"].map((k) => `${k}@wms.local`);

async function main() {
  const db = createClient();
  try {
    const [adminHash, staffHash] = await Promise.all([hash(adminPassword, 12), hash(staffPassword, 12)]);
    // 5 wrong passwords lock an account for 15 minutes: clear that too, so a reset really opens the door.
    const reset = { passwordChangedAt: new Date(), mustChangePassword: false, failedLoginCount: 0, lockedUntil: null, isActive: true };

    const admin = await db.user.updateMany({ where: { email: "admin@wms.local" }, data: { ...reset, passwordHash: adminHash } });
    if (admin.count !== 1) throw new Error("admin@wms.local does not exist: did `prisma db seed` run first?");
    const staff = await db.user.updateMany({ where: { email: { in: staffEmails } }, data: { ...reset, passwordHash: staffHash } });

    console.log("demo account ready: admin@wms.local (SUPER_ADMIN)");
    console.log(`demo accounts ready: ${staff.count} staff accounts (manager@, controller@, operator1-3@, auditor@wms.local)`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
