"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { signIn } from "@/auth";
import { fail, str, type ActionState } from "@/lib/admin/forms";
import { rateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";

const FIFTEEN_MIN = 15 * 60 * 1000;

/** Only same-site admin paths are allowed as post-login destinations (no open redirects). */
function safeNext(raw: string): string {
  return raw.startsWith("/admin") && !raw.startsWith("//") && !raw.includes("\\") ? raw : "/admin";
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = str(formData, "email").toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  const next = safeNext(str(formData, "next"));

  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
  // Brute-force throttling: per IP and per account.
  if (!rateLimit(`login-ip:${ip}`, 20, FIFTEEN_MIN).ok || !rateLimit(`login-email:${email}`, 5, FIFTEEN_MIN).ok) {
    return fail({}, "Too many sign-in attempts. Please wait 15 minutes and try again.");
  }
  if (!email || !password) return fail({}, "Enter your email and password.");

  // Cloudflare Turnstile — after the throttles above (they still count every attempt), before the password is checked.
  const captcha = await verifyTurnstile(formData.get("turnstileToken"), ip);
  if (!captcha.ok) {
    return fail({}, captcha.reason === "unavailable" ? "The security check is temporarily unavailable. Please try again in a moment." : "Please complete the security check and try again.");
  }

  try {
    await signIn("credentials", { email, password, redirectTo: next });
    return { ok: true };
  } catch (error) {
    if (error instanceof AuthError) return fail({}, "Invalid email or password.");
    throw error; // NEXT_REDIRECT on success must propagate
  }
}
