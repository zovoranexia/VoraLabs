import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { rateLimit } from "@/lib/rate-limit";

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "unknown").trim();
}

/** Returns a 429 response when the caller exceeded `limit` requests per `windowMs`, otherwise null. */
export function limitOr429(request: Request, scope: string, limit: number, windowMs: number): NextResponse | null {
  const result = rateLimit(`${scope}:${clientIp(request)}`, limit, windowMs);
  if (result.ok) return null;
  return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } });
}

/** Flatten Zod issues to { field: code } so the client can localise them. */
export function fieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

export function badRequest(errors: Record<string, string>) {
  return NextResponse.json({ ok: false, error: "validation", fields: errors }, { status: 400 });
}

export const serverError = () => NextResponse.json({ ok: false, error: "server" }, { status: 500 });

/**
 * Response for a failed Turnstile check. A missing/invalid token is a 400 with the field `turnstile` (the forms show a
 * localised "complete the security check" message and reset the widget); an unreachable Cloudflare is a 503.
 */
export function captchaRejected(reason: "missing" | "failed" | "unavailable") {
  if (reason === "unavailable") return NextResponse.json({ ok: false, error: "captcha_unavailable" }, { status: 503 });
  return badRequest({ turnstile: "captcha" });
}

/** Public id shown to visitors after submitting: last 8 chars of the cuid, upper-case. */
export const publicReference = (id: string) => id.slice(-8).toUpperCase();
