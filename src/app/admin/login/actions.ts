"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { fail, str, type ActionState } from "@/lib/admin/forms";
import { LOGIN_BLOCK_MESSAGES, type LoginBlock } from "@/lib/admin/login-guard";

/** Only same-site admin paths are allowed as post-login destinations (no open redirects). */
function safeNext(raw: string): string {
  return raw.startsWith("/admin") && !raw.startsWith("//") && !raw.includes("\\") ? raw : "/admin";
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = str(formData, "email").toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  const next = safeNext(str(formData, "next"));

  if (!email || !password) return fail({}, "Enter your email and password.");

  // The brute-force throttle and Cloudflare Turnstile are enforced inside Auth.js's authorize() (src/auth.ts), so they also
  // apply to requests sent straight to /api/auth/callback/credentials. This action only passes the token along and turns the
  // refusal reason (error.code) into a message.
  try {
    await signIn("credentials", { email, password, turnstileToken: str(formData, "turnstileToken"), totp: str(formData, "totp"), redirectTo: next });
    return { ok: true };
  } catch (error) {
    if (error instanceof AuthError) {
      const code = (error as AuthError & { code?: string }).code as LoginBlock | undefined;
      // `errors.totp` tells the form to show (or keep showing) the authentication-code field.
      if (code === "totp_required" || code === "totp_invalid") return fail({ totp: code === "totp_required" ? "required" : "invalid" }, LOGIN_BLOCK_MESSAGES[code]);
      return fail({}, (code && LOGIN_BLOCK_MESSAGES[code]) || "Invalid email or password.");
    }
    throw error; // NEXT_REDIRECT on success must propagate
  }
}
