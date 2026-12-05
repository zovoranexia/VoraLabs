/**
 * Cloudflare Turnstile — server-side verification (https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
 *
 * The widget in the browser produces a one-time token (valid ~5 minutes, usable once). Every protected endpoint sends it
 * to Cloudflare's `siteverify` together with the SECRET key; only a `success: true` answer lets the request through.
 *
 *   TURNSTILE_SECRET_KEY            server only (never NEXT_PUBLIC_*). Unset → protection is OFF (local development).
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY  public site key used by the widget (baked in at build time).
 *
 * Fails CLOSED: when Cloudflare cannot be reached the request is refused (reason "unavailable") instead of waved through.
 * (No `server-only` import on purpose, so the unit tests can run this file; the secret only exists in the server environment.)
 */

export const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048; // Cloudflare's documented limit
const TIMEOUT_MS = 5000;

export type TurnstileResult = { ok: true; skipped: boolean } | { ok: false; reason: "missing" | "failed" | "unavailable"; codes?: string[] };

let warned = false;

/** True when a secret key is configured, i.e. visitors must pass the challenge. */
export const turnstileEnabled = (): boolean => Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());

interface SiteVerifyResponse {
  success?: boolean;
  hostname?: string;
  "error-codes"?: string[];
}

/**
 * Verify a Turnstile token.
 * @param token    the value of the widget's `cf-turnstile-response` / our `turnstileToken` field
 * @param remoteIp optional visitor IP (improves Cloudflare's risk assessment)
 * @param fetchImpl injectable for tests
 */
export async function verifyTurnstile(token: unknown, remoteIp?: string, fetchImpl: typeof fetch = fetch): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (!warned && process.env.NODE_ENV === "production") {
      warned = true;
      console.warn("[turnstile] TURNSTILE_SECRET_KEY is not set — bot protection is DISABLED.");
    }
    return { ok: true, skipped: true };
  }

  if (typeof token !== "string" || token.trim() === "" || token.length > MAX_TOKEN_LENGTH) return { ok: false, reason: "missing" };

  const body = new URLSearchParams({ secret, response: token.trim() });
  if (remoteIp && remoteIp !== "unknown") body.set("remoteip", remoteIp);

  try {
    const res = await fetchImpl(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { ok: false, reason: "unavailable" };
    const data = (await res.json()) as SiteVerifyResponse;
    if (data.success === true) return { ok: true, skipped: false };
    return { ok: false, reason: "failed", codes: data["error-codes"] ?? [] };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
