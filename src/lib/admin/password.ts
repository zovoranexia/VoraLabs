import { z } from "zod";

/** Minimum password policy for CMS accounts: 10+ characters with letters and at least one digit or symbol. */
export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(128, "Use at most 128 characters")
  .refine((v) => /[A-Za-z]/.test(v) && /[^A-Za-z]/.test(v), "Include letters and at least one number or symbol")
  .refine((v) => !/^(password|chang?eme|admin|qwerty|12345)/i.test(v), "That password is too easy to guess");
