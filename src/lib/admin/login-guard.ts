import { rateLimit as defaultRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile as defaultVerifyTurnstile, type TurnstileResult } from "@/lib/turnstile";

/**
 * Pre-checks for every admin sign-in attempt. They run inside Auth.js's `authorize()` (src/auth.ts) on purpose: that is the one
 * place EVERY credential check goes through, whether it comes from our sign-in form (server action) or is POSTed straight to
 * Auth.js's own endpoint (/api/auth/callback/credentials). Checks placed only in the form's server action can be skipped by
 * calling that endpoint directly.
 *
 * Order matters:
 *  1. a cheap per-IP bucket that counts EVERY request (caps how much work one address can make us do);
 *  2. Cloudflare Turnstile (a no-op while TURNSTILE_SECRET_KEY is unset);
 *  3. the per-account buckets, which only count requests that passed step 2. So someone who cannot solve the challenge cannot
 *     burn an admin's attempts and lock them out of their own account.
 */

const WINDOW_MS = 15 * 60 * 1000;
export const LOGIN_LIMITS = {
  /** Every attempt from one address, solved challenge or not. */
  perIp: 20,
  /** Attempts for one account from one address: a person mistyping a password, or one machine guessing. */
  perIpAndEmail: 5,
  /** Coarse backstop against a slow guess spread over many addresses. Rarely reached by a real team. */
  perEmail: 100,
} as const;

/** Why a sign-in stops before it is complete. The last two belong to the second step (the account has two-factor on). */
export type LoginBlock = "rate_limited" | "captcha" | "captcha_unavailable" | "totp_required" | "totp_invalid";

export interface LoginGuardDeps {
  rateLimit: (key: string, limit: number, windowMs: number) => { ok: boolean };
  verifyTurnstile: (token: unknown, remoteIp?: string) => Promise<TurnstileResult>;
}

const defaults: LoginGuardDeps = { rateLimit: defaultRateLimit, verifyTurnstile: (token, ip) => defaultVerifyTurnstile(token, ip) };

const pairKey = (ip: string, email: string) => `login-pair:${ip}|${email}`;

/** Returns why the attempt must be refused, or null when it may go on to the password check. */
export async function checkLoginAttempt(input: { email: string; ip: string; turnstileToken: unknown }, deps: LoginGuardDeps = defaults): Promise<LoginBlock | null> {
  const { email, ip } = input;

  if (!deps.rateLimit(`login-ip:${ip}`, LOGIN_LIMITS.perIp, WINDOW_MS).ok) return "rate_limited";

  const captcha = await deps.verifyTurnstile(input.turnstileToken, ip);
  if (!captcha.ok) return captcha.reason === "unavailable" ? "captcha_unavailable" : "captcha";

  if (!deps.rateLimit(pairKey(ip, email), LOGIN_LIMITS.perIpAndEmail, WINDOW_MS).ok) return "rate_limited";
  if (!deps.rateLimit(`login-email:${email}`, LOGIN_LIMITS.perEmail, WINDOW_MS).ok) return "rate_limited";
  return null;
}

/** After a successful sign-in the person starts with a clean slate for this account and address. */
export function clearLoginFailures(email: string, ip: string): void {
  resetRateLimit(pairKey(ip, email));
}

/** What the sign-in form shows for each refusal. */
export const LOGIN_BLOCK_MESSAGES: Record<LoginBlock, string> = {
  rate_limited: "Too many sign-in attempts. Please wait 15 minutes and try again.",
  captcha: "Please complete the security check and try again.",
  captcha_unavailable: "The security check is temporarily unavailable. Please try again in a moment.",
  totp_required: "Enter the 6-digit code from your authenticator app, or one of your recovery codes.",
  totp_invalid: "That code is not valid. Check your authenticator app and try again, or use a recovery code.",
};
