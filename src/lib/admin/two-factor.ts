import "server-only";
import { prisma } from "@/lib/prisma";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { decryptSecret, encryptSecret, generateRecoveryCodes, generateSecret, hashRecoveryCode, looksLikeRecoveryCode, verifyTotp } from "./totp";

/**
 * Database side of two-factor sign-in. State of a user:
 *   not enrolled   totpSecretEnc = null
 *   enrolling      totpSecretEnc set, totpEnabledAt = null   (secret shown as QR, waiting for the first valid code)
 *   enabled        totpSecretEnc set, totpEnabledAt set      (login demands a code)
 */

const WINDOW_MS = 15 * 60 * 1000;
/** Second-factor guesses per account per 15 minutes (an attacker needs the password first, so this only slows a stolen password). */
export const TOTP_ATTEMPTS = 5;
const attemptKey = (userId: string) => `login-totp:${userId}`;

export interface TwoFactorStatus {
  enabled: boolean;
  enrolling: boolean;
  enabledAt: Date | null;
  recoveryCodesLeft: number;
}

export async function getTwoFactorStatus(userId: string): Promise<TwoFactorStatus> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { totpSecretEnc: true, totpEnabledAt: true, recoveryHashes: true } });
  return { enabled: !!u?.totpEnabledAt && !!u.totpSecretEnc, enrolling: !!u?.totpSecretEnc && !u.totpEnabledAt, enabledAt: u?.totpEnabledAt ?? null, recoveryCodesLeft: u?.recoveryHashes.length ?? 0 };
}

/** Starts (or restarts) enrolment with a new secret. Does nothing if two-factor is already enabled. */
export async function beginSetup(userId: string): Promise<void> {
  await prisma.user.updateMany({ where: { id: userId, totpEnabledAt: null }, data: { totpSecretEnc: encryptSecret(generateSecret()), totpLastStep: null, recoveryHashes: [] } });
}

export async function cancelSetup(userId: string): Promise<void> {
  await prisma.user.updateMany({ where: { id: userId, totpEnabledAt: null }, data: { totpSecretEnc: null, totpLastStep: null, recoveryHashes: [] } });
}

/** The pending secret, for rendering the QR code. Null unless the user is mid-enrolment. */
export async function getPendingSecret(userId: string): Promise<string | null> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { totpSecretEnc: true, totpEnabledAt: true } });
  return u?.totpSecretEnc && !u.totpEnabledAt ? decryptSecret(u.totpSecretEnc) : null;
}

/** Finishes enrolment when `code` is valid for the pending secret. Returns the one-time recovery codes, or null for a wrong code. */
export async function confirmSetup(userId: string, code: string): Promise<string[] | null> {
  const secret = await getPendingSecret(userId);
  if (!secret) return null;
  const step = verifyTotp(secret, code);
  if (step === null) return null;
  const codes = generateRecoveryCodes(10);
  const res = await prisma.user.updateMany({
    where: { id: userId, totpEnabledAt: null },
    data: { totpEnabledAt: new Date(), totpLastStep: step, recoveryHashes: codes.map(hashRecoveryCode) },
  });
  return res.count === 1 ? codes : null;
}

export async function disableTwoFactor(userId: string): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { totpSecretEnc: null, totpEnabledAt: null, totpLastStep: null, recoveryHashes: [] } });
}

export async function regenerateRecoveryCodes(userId: string): Promise<string[]> {
  const codes = generateRecoveryCodes(10);
  await prisma.user.update({ where: { id: userId }, data: { recoveryHashes: codes.map(hashRecoveryCode) } });
  return codes;
}

/**
 * Checks an authenticator code or a recovery code for an account that has two-factor enabled.
 * An authenticator code is accepted once per 30 s step (replay-proof); a recovery code is removed when used.
 * Callers must apply {@link takeSecondFactorAttempt} first.
 */
export async function verifySecondFactor(userId: string, input: string): Promise<boolean> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { totpSecretEnc: true, totpEnabledAt: true, totpLastStep: true, recoveryHashes: true } });
  if (!u?.totpEnabledAt || !u.totpSecretEnc) return false;

  const code = input.trim();
  if (looksLikeRecoveryCode(code) && !/^\d{6}$/.test(code.replace(/\s+/g, ""))) {
    const hash = hashRecoveryCode(code);
    if (!u.recoveryHashes.includes(hash)) return false;
    // Only succeeds for the request that still finds the hash in the row, so one recovery code cannot be spent twice.
    const res = await prisma.user.updateMany({ where: { id: userId, recoveryHashes: { has: hash } }, data: { recoveryHashes: u.recoveryHashes.filter((h) => h !== hash) } });
    return res.count === 1;
  }

  const step = verifyTotp(decryptSecret(u.totpSecretEnc), code, { afterStep: u.totpLastStep });
  if (step === null) return false;
  // Atomic replay guard: only the first request for a given step moves totpLastStep forward.
  const res = await prisma.user.updateMany({ where: { id: userId, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] }, data: { totpLastStep: step } });
  return res.count === 1;
}

/** Counts one second-factor attempt; false means the account is cooling down. */
export function takeSecondFactorAttempt(userId: string): boolean {
  return rateLimit(attemptKey(userId), TOTP_ATTEMPTS, WINDOW_MS).ok;
}

export function clearSecondFactorAttempts(userId: string): void {
  resetRateLimit(attemptKey(userId));
}
