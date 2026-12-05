"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, FileUp, Loader2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { UPLOAD } from "@/config/site";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, inputClass, textareaClass } from "@/components/ui/field";
import { SiteTurnstile, turnstileConfigured, type TurnstileHandle } from "@/components/security/turnstile";
import { Link } from "@/i18n/navigation";
import { formatUsdRange } from "@/lib/currency";
import type { EstimateResult } from "@/lib/pricing";
import { WEBSITE_TYPES } from "@/lib/pricing";
import { toDiliDateKey } from "@/lib/time";
import { ATTACHMENT_ACCEPT, quoteFormSchema, translateIssue, type QuoteFormValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

const MAX_MB = Math.floor(UPLOAD.maxBytes / (1024 * 1024));

export interface QuoteFormProps {
  defaults: { serviceType?: string; budgetUsd?: string; projectSlug?: string };
  projectTitle?: string;
  /** Present when arriving from the cost estimator ("Lock Estimate & Request Quote"). */
  estimate?: EstimateResult | null;
}

export function QuoteForm({ defaults, projectTitle, estimate }: QuoteFormProps) {
  const t = useTranslations("quote");
  const tv = useTranslations("validation");
  const te = useTranslations("estimator");
  const tc = useTranslations("common");
  const terr = useTranslations("errors");
  const tp = useTranslations("portfolio");
  const locale = useLocale();

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reference, setReference] = useState("");
  const [formError, setFormError] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);
  const [cfToken, setCfToken] = useState<string | null>(null);
  const cfRef = useRef<TurnstileHandle>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      company: "",
      serviceType: (WEBSITE_TYPES as readonly string[]).includes(defaults.serviceType ?? "") ? (defaults.serviceType as QuoteFormValues["serviceType"]) : undefined,
      budgetUsd: defaults.budgetUsd ?? "",
      targetLaunch: "",
      referenceUrls: "",
      brief: "",
      website: "",
    },
  });

  const msg = (field: keyof QuoteFormValues) => {
    const code = errors[field]?.message;
    return typeof code === "string" ? translateIssue(tv as never, code) : undefined;
  };
  const describe = (field: keyof QuoteFormValues) => (errors[field] ? `${field}-error` : undefined);

  function onFileChange(files: FileList | null) {
    setFileError(undefined);
    const picked = files?.[0];
    if (!picked) return setFile(null);
    const ext = picked.name.split(".").pop()?.toLowerCase() ?? "";
    if (!(ext in UPLOAD.allowed)) {
      setFileError(tv("fileType"));
      return setFile(null);
    }
    if (picked.size > UPLOAD.maxBytes) {
      setFileError(tv("fileSize", { max: MAX_MB }));
      return setFile(null);
    }
    setFile(picked);
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(undefined);
    // Cloudflare Turnstile: the check must have produced a token (the server verifies it again).
    if (turnstileConfigured && !cfToken) {
      setFormError("captcha");
      return;
    }
    setState("sending");

    const body = new FormData();
    if (cfToken) body.set("turnstileToken", cfToken);
    for (const [key, value] of Object.entries(values)) if (typeof value === "string") body.set(key, value);
    body.set("locale", locale);
    body.set("pageUrl", window.location.href);
    body.set("visitorTimezone", Intl.DateTimeFormat().resolvedOptions().timeZone ?? "");
    if (defaults.projectSlug) body.set("projectSlug", defaults.projectSlug);
    if (estimate) body.set("estimate", JSON.stringify(estimate.input));
    if (file) body.set("attachment", file);

    try {
      const res = await fetch("/api/quote", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; fields?: Record<string, string>; error?: string };

      if (res.ok && data.ok) {
        setReference(data.reference ?? "");
        setState("done");
        reset();
        setFile(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (res.status === 400 && data.fields) {
        for (const [field, code] of Object.entries(data.fields)) {
          if (field === "attachment") setFileError(translateIssue(tv as never, code));
          else if (field === "turnstile") setFormError("captcha");
          else setError(field as keyof QuoteFormValues, { message: code });
        }
        setState("idle");
        return;
      }
      setFormError(res.status === 429 ? "tooMany" : "generic");
      setState("error");
    } catch {
      setFormError("generic");
      setState("error");
    } finally {
      cfRef.current?.reset(); // tokens are single-use: get a fresh one for the next attempt
    }
  });

  if (state === "done") {
    return (
      <div role="status" className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center sm:p-12">
        <CheckCircle2 className="mx-auto size-14 text-emerald-500" aria-hidden />
        <h2 className="mt-5 text-2xl font-extrabold">{t("successTitle")}</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">{t("successMessage", { reference })}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => setState("idle")}>
            {t("newRequest")}
          </Button>
          <Link href="/portfolio" className={buttonVariants({ variant: "dark" })}>
            {tp("viewAllProjects")}
          </Link>
        </div>
      </div>
    );
  }

  const req = { requiredLabel: tc("required"), optionalLabel: tc("optional") };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {estimate && (
        <p className="rounded-2xl border border-brand/30 bg-brand/5 p-4 text-sm font-medium">
          {t("estimateAttached", { range: formatUsdRange(estimate.minUsd, estimate.maxUsd), days: `${estimate.minDays}–${estimate.maxDays}` })}
        </p>
      )}
      {projectTitle && <p className="rounded-2xl border border-border bg-surface p-4 text-sm font-medium">{t("projectRef", { name: projectTitle })}</p>}

      {/* honeypot — hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="fullName" label={t("fields.fullName")} error={msg("fullName")} required {...req}>
          <input id="fullName" autoComplete="name" placeholder={t("placeholders.fullName")} aria-invalid={!!errors.fullName} aria-describedby={describe("fullName")} className={inputClass} {...register("fullName")} />
        </Field>
        <Field id="email" label={t("fields.email")} error={msg("email")} required {...req}>
          <input id="email" type="email" autoComplete="email" placeholder={t("placeholders.email")} aria-invalid={!!errors.email} aria-describedby={describe("email")} className={inputClass} {...register("email")} />
        </Field>
        <Field id="phone" label={t("fields.phone")} error={msg("phone")} required {...req}>
          <input id="phone" type="tel" autoComplete="tel" placeholder={t("placeholders.phone")} aria-invalid={!!errors.phone} aria-describedby={describe("phone")} className={inputClass} {...register("phone")} />
        </Field>
        <Field id="company" label={t("fields.company")} error={msg("company")} {...req}>
          <input id="company" autoComplete="organization" placeholder={t("placeholders.company")} aria-invalid={!!errors.company} className={inputClass} {...register("company")} />
        </Field>
        <Field id="serviceType" label={t("fields.serviceType")} error={msg("serviceType")} required {...req}>
          <select id="serviceType" aria-invalid={!!errors.serviceType} aria-describedby={describe("serviceType")} className={inputClass} defaultValue={defaults.serviceType ?? ""} {...register("serviceType")}>
            <option value="" disabled>
              {t("selectPlaceholder")}
            </option>
            {WEBSITE_TYPES.map((key) => (
              <option key={key} value={key}>
                {te(`types.${key}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field id="budgetUsd" label={t("fields.budget")} error={msg("budgetUsd")} {...req}>
          <input id="budgetUsd" inputMode="numeric" placeholder={t("placeholders.budget")} aria-invalid={!!errors.budgetUsd} aria-describedby={describe("budgetUsd")} className={inputClass} {...register("budgetUsd")} />
        </Field>
        <Field id="targetLaunch" label={t("fields.launchDate")} error={msg("targetLaunch")} {...req}>
          <input id="targetLaunch" type="date" min={toDiliDateKey(new Date())} aria-invalid={!!errors.targetLaunch} aria-describedby={describe("targetLaunch")} className={inputClass} {...register("targetLaunch")} />
        </Field>
      </div>

      <Field id="referenceUrls" label={t("fields.references")} error={msg("referenceUrls")} {...req}>
        <textarea id="referenceUrls" rows={3} placeholder={t("placeholders.references")} aria-invalid={!!errors.referenceUrls} aria-describedby={describe("referenceUrls")} className={textareaClass} {...register("referenceUrls")} />
      </Field>

      <Field id="brief" label={t("fields.brief")} error={msg("brief")} required {...req}>
        <textarea id="brief" rows={6} placeholder={t("placeholders.brief")} aria-invalid={!!errors.brief} aria-describedby={describe("brief")} className={textareaClass} {...register("brief")} />
      </Field>

      <div>
        <p className="mb-1.5 flex items-baseline justify-between text-sm font-semibold">
          <span id="attachment-label">{t("fields.attachment")}</span>
          <span className="text-xs font-normal text-muted">{tc("optional")}</span>
        </p>
        <input ref={fileRef} id="attachment" type="file" accept={ATTACHMENT_ACCEPT} onChange={(e) => onFileChange(e.target.files)} aria-labelledby="attachment-label" aria-describedby="attachment-hint" className="sr-only" />
        {file ? (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm">
            <FileUp className="size-5 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
            <span className="shrink-0 text-xs text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              aria-label={t("attachmentRemove")}
              className="inline-flex size-8 items-center justify-center rounded-full hover:bg-surface-strong"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ) : (
          <label htmlFor="attachment" className={cn("flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border bg-card p-4 text-sm text-muted transition hover:border-brand hover:text-brand")}>
            <FileUp className="size-5" aria-hidden />
            <span className="font-semibold">{t("attachmentChoose")}</span>
          </label>
        )}
        <p id="attachment-hint" className={cn("mt-1.5 text-xs", fileError ? "font-medium text-red-600 dark:text-red-400" : "text-muted")} role={fileError ? "alert" : undefined}>
          {fileError ?? t("attachmentHint")}
        </p>
      </div>

      <SiteTurnstile ref={cfRef} onToken={setCfToken} action="quote" />

      {formError && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm font-medium text-red-700 dark:text-red-300">
          {formError === "tooMany" ? terr("tooManyRequests") : formError === "captcha" ? tv("captcha") : t("error")}
        </p>
      )}

      <Button type="submit" size="lg" disabled={state === "sending"} className="w-full sm:w-auto">
        {state === "sending" ? (
          <>
            <Loader2 className="size-5 animate-spin" aria-hidden /> {t("submitting")}
          </>
        ) : (
          t("submit")
        )}
      </Button>
    </form>
  );
}
