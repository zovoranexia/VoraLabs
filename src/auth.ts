import { compare } from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { clearLoginFailures, checkLoginAttempt, type LoginBlock } from "@/lib/admin/login-guard";
import { clearSecondFactorAttempts, takeSecondFactorAttempt, verifySecondFactor } from "@/lib/admin/two-factor";
import { clientIp } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/** A refusal before the password is even looked at (throttled, or Turnstile not passed). `code` tells the form which message to show. */
class LoginBlockedError extends CredentialsSignin {
  constructor(block: LoginBlock) {
    super();
    this.code = block;
  }
}

/**
 * Auth.js (v5) — credentials sign-in for the admin CMS, JWT sessions, role carried in the token.
 * Roles (ADMIN / EDITOR) are re-verified against the database on every admin request (see lib/admin/guard.ts),
 * so deactivating a user or changing a role takes effect immediately, not when the JWT expires.
 */

const credentialsSchema = z.object({ email: z.string().trim().toLowerCase().email().max(200), password: z.string().min(1).max(200) });

// Compared against when the e-mail is unknown, so response time doesn't reveal which accounts exist.
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8e0tQ7yR2o6QJ5sQ9B8m7uVwVq0QWa";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, turnstileToken: {}, totp: {} },
      async authorize(raw, request) {
        // Throttle + Turnstile live HERE, not in the sign-in form's server action: Auth.js also exposes this provider at
        // POST /api/auth/callback/credentials, and anything checked only in the form could be skipped by calling it directly.
        const ip = clientIp(request);
        const rawEmail = typeof raw?.email === "string" ? raw.email.trim().toLowerCase().slice(0, 200) : "";
        const blocked = await checkLoginAttempt({ email: rawEmail, ip, turnstileToken: raw?.turnstileToken });
        if (blocked) throw new LoginBlockedError(blocked);

        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        const valid = await compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !user.active || !valid) return null;

        // Second factor. Reached only with the right password, so asking for a code reveals nothing to someone who lacks it.
        // It lives here (not in the form) for the same reason as the throttle above: the direct endpoint must not skip it.
        if (user.totpEnabledAt && user.totpSecretEnc) {
          const code = typeof raw?.totp === "string" ? raw.totp.trim() : "";
          if (!code) throw new LoginBlockedError("totp_required");
          if (!takeSecondFactorAttempt(user.id)) throw new LoginBlockedError("rate_limited");
          if (!(await verifySecondFactor(user.id, code))) throw new LoginBlockedError("totp_invalid");
          clearSecondFactorAttempts(user.id);
        }

        clearLoginFailures(email, ip);
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      if (token.role) session.user.role = token.role;
      return session;
    },
  },
});
