import { NextResponse } from "next/server";
import { badRequest, captchaRejected, clientIp, fieldErrors, limitOr429, publicReference, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { verifyTurnstile } from "@/lib/turnstile";
import { calculateEstimate } from "@/lib/pricing";
import { diliToUtc } from "@/lib/time";
import { getStorage } from "@/lib/storage";
import { validateAndStoreUpload } from "@/lib/upload";
import { estimateInputSchema, quoteFormSchema, urlLines } from "@/lib/validation";

export const runtime = "nodejs";

const HOUR = 60 * 60 * 1000;

/**
 * POST multipart/form-data — Request-a-Quote (and "Lock estimate") submissions → CMS Lead.
 * Fields mirror quoteFormSchema; optional `estimate` (JSON) and `attachment` (file).
 */
export async function POST(request: Request) {
  const limited = limitOr429(request, "quote", 5, HOUR);
  if (limited) return limited;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return badRequest({ _: "required" });
  }

  const raw: Record<string, string> = {};
  for (const [key, value] of form.entries()) if (typeof value === "string") raw[key] = value;

  // Honeypot: bots fill every field. Pretend success, store nothing.
  if ((raw.website ?? "").trim() !== "") return NextResponse.json({ ok: true, reference: "00000000" });

  const parsed = quoteFormSchema.safeParse(raw);
  const errors = parsed.success ? {} : fieldErrors(parsed.error);

  // Optional estimate from the cost estimator — recomputed server-side, never trusted from the client.
  let estimate: ReturnType<typeof calculateEstimate> | null = null;
  if (raw.estimate) {
    try {
      const input = estimateInputSchema.safeParse(JSON.parse(raw.estimate));
      if (input.success) estimate = calculateEstimate(input.data);
    } catch {
      /* ignore malformed estimate; the quote itself is still valid */
    }
  }

  const entry = form.get("attachment");
  const attachment = entry instanceof File && entry.size > 0 ? entry : null;

  if (!parsed.success) return badRequest(errors);

  // Cloudflare Turnstile — after validation, so a typo in the form does not burn the one-time token; before any upload/DB work.
  const captcha = await verifyTurnstile(raw.turnstileToken, clientIp(request));
  if (!captcha.ok) return captchaRejected(captcha.reason);

  let savedFile: Awaited<ReturnType<typeof validateAndStoreUpload>> | null = null;
  if (attachment) {
    savedFile = await validateAndStoreUpload(attachment);
    if (!savedFile.ok) return badRequest({ attachment: savedFile.code });
  }

  const v = parsed.data;
  try {
    const lead = await prisma.$transaction(async (tx) => {
      const created = await tx.lead.create({
        data: {
          source: estimate ? "ESTIMATOR" : "QUOTE",
          name: v.fullName,
          email: v.email.toLowerCase(),
          phone: v.phone,
          company: v.company || null,
          serviceType: v.serviceType,
          budgetUsd: v.budgetUsd ? Number(v.budgetUsd) : null,
          targetLaunch: v.targetLaunch ? diliToUtc(v.targetLaunch, 0, 0) : null,
          referenceUrls: urlLines(v.referenceUrls),
          brief: v.brief,
          estimate: estimate || v.projectSlug ? JSON.parse(JSON.stringify({ ...(estimate ? { estimate } : {}), ...(v.projectSlug ? { projectSlug: v.projectSlug } : {}) })) : undefined,
          attachmentKey: savedFile?.ok ? savedFile.saved.storageKey : null,
          attachmentName: savedFile?.ok ? savedFile.saved.originalName : null,
          attachmentMime: savedFile?.ok ? savedFile.saved.mimeType : null,
          attachmentSize: savedFile?.ok ? savedFile.saved.sizeBytes : null,
          locale: v.locale,
          visitorTimezone: v.visitorTimezone || null,
          pageUrl: v.pageUrl || null,
          userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
        },
        select: { id: true },
      });
      if (savedFile?.ok) {
        await tx.media.create({
          data: {
            storageKey: savedFile.saved.storageKey,
            url: `/api/files/${savedFile.saved.storageKey}`,
            originalName: savedFile.saved.originalName,
            mimeType: savedFile.saved.mimeType,
            sizeBytes: savedFile.saved.sizeBytes,
          },
        });
      }
      return created;
    });

    return NextResponse.json({ ok: true, reference: publicReference(lead.id) });
  } catch (error) {
    console.error("[api/quote] failed:", error);
    // Don't leave an orphaned upload behind when the database write failed.
    if (savedFile?.ok) await getStorage().delete(savedFile.saved.storageKey).catch(() => undefined);
    return serverError();
  }
}
