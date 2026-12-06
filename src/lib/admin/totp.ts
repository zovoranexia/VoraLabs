import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Time-based one-time passwords (RFC 6238, HMAC-SHA1, 30 s steps, 6 digits: what Google Authenticator, Microsoft Authenticator,
 * Authy, 1Password and Bitwarden all speak), recovery codes, and encryption of the stored secret.
 * Pure functions only (no database), so they can be unit-tested against the RFC's own test vectors.
 */

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const TOTP_STEP_SECONDS = 30;
const DIGITS = 6;

// ── base32 (RFC 4648, no padding) ────────────────────────────────────────────
export function base32Encode(buf: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = B32.indexOf(ch);
    if (idx < 0) throw new Error("Invalid base32 character");
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** A fresh 160-bit shared secret, base32 encoded (what the authenticator app stores). */
export const generateSecret = (): string => base32Encode(randomBytes(20));

// ── TOTP ─────────────────────────────────────────────────────────────────────
function hotp(key: Buffer, counter: number): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = (h[h.length - 1] ?? 0) & 0x0f;
  const bin = (((h[o] ?? 0) & 0x7f) << 24) | (((h[o + 1] ?? 0) & 0xff) << 16) | (((h[o + 2] ?? 0) & 0xff) << 8) | ((h[o + 3] ?? 0) & 0xff);
  return String(bin % 10 ** DIGITS).padStart(DIGITS, "0");
}

export const stepAt = (ms: number): number => Math.floor(ms / 1000 / TOTP_STEP_SECONDS);

export const totpAt = (secret: string, ms: number): string => hotp(base32Decode(secret), stepAt(ms));

const safeEqual = (a: string, b: string): boolean => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/**
 * Checks a 6-digit code against the current 30 s step and `window` steps either side (phone clocks drift).
 * Returns the matched step, or null. Pass the last accepted step as `afterStep` so a code can never be used twice
 * (an intercepted code is worthless once the owner has signed in with it).
 */
export function verifyTotp(secret: string, code: string, opts: { now?: number; window?: number; afterStep?: number | null } = {}): number | null {
  const clean = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean)) return null;
  const key = base32Decode(secret);
  const current = stepAt(opts.now ?? Date.now());
  const window = opts.window ?? 1;
  let matched: number | null = null;
  for (let d = -window; d <= window; d++) {
    const step = current + d;
    if (opts.afterStep != null && step <= opts.afterStep) continue;
    if (safeEqual(hotp(key, step), clean) && matched === null) matched = step; // no early exit: same work whatever matches
  }
  return matched;
}

/** The otpauth:// link an authenticator app understands (also what the QR code encodes). */
export function otpauthUri(opts: { secret: string; account: string; issuer: string }): string {
  const label = `${encodeURIComponent(opts.issuer)}:${encodeURIComponent(opts.account)}`;
  const params = new URLSearchParams({ secret: opts.secret, issuer: opts.issuer, algorithm: "SHA1", digits: String(DIGITS), period: String(TOTP_STEP_SECONDS) });
  return `otpauth://totp/${label}?${params.toString()}`;
}

// ── recovery codes ───────────────────────────────────────────────────────────
/** Strips dashes/spaces and upper-cases, so "abcde-12345" and "ABCDE12345" are the same code. */
export const normalizeRecoveryCode = (code: string): string => code.toUpperCase().replace(/[^A-Z2-7]/g, "");

export const looksLikeRecoveryCode = (code: string): boolean => normalizeRecoveryCode(code).length === 10;

/** Recovery codes are 50 random bits, so an unsalted SHA-256 is enough to store them (they cannot be guessed offline). */
export const hashRecoveryCode = (code: string): string => createHash("sha256").update(normalizeRecoveryCode(code)).digest("hex");

/** Ten single-use codes, shown to the user once as XXXXX-XXXXX. */
export function generateRecoveryCodes(count = 10): string[] {
  return Array.from({ length: count }, () => {
    const raw = base32Encode(randomBytes(7)).slice(0, 10);
    return `${raw.slice(0, 5)}-${raw.slice(5)}`;
  });
}

// ── encryption of the stored secret ──────────────────────────────────────────
function encryptionKey(): Buffer {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required to protect two-factor secrets.");
  return Buffer.from(hkdfSync("sha256", secret, "voralabs-admin-2fa", "totp-secret-v1", 32));
}

/** AES-256-GCM; the key is derived from AUTH_SECRET, so a copy of the database alone does not reveal anyone's TOTP secret. */
export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), ct.toString("base64url")].join(".");
}

export function decryptSecret(blob: string): string {
  const [version, iv, tag, ct] = blob.split(".");
  if (version !== "v1" || !iv || !tag || !ct) throw new Error("Unsupported secret format");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ct, "base64url")), decipher.final()]).toString("utf8");
}
