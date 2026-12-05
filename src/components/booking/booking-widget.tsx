"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, CalendarPlus, ChevronLeft, ChevronRight, Clock, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { APP_TIMEZONE_LABEL, BOOKING } from "@/config/site";
import { SiteTurnstile, turnstileConfigured, type TurnstileHandle } from "@/components/security/turnstile";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, inputClass, textareaClass } from "@/components/ui/field";
import { LANGUAGES, isLocale } from "@/i18n/languages";
import { differsFromDili, formatDili, formatDiliTime, toDiliDateKey, toDiliParts } from "@/lib/time";
import { bookingSchema, translateIssue, type BookingValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

const PLATFORMS = ["GOOGLE_MEET", "ZOOM", "WHATSAPP_CALL"] as const;
const formSchema = bookingSchema.pick({ name: true, email: true, phone: true, company: true, platform: true, topic: true });
type FormValues = Pick<BookingValues, "name" | "email" | "phone" | "company" | "platform" | "topic">;

interface Slot {
  start: string;
  available: boolean;
}
interface Confirmation {
  icsUid: string;
  startsAt: string;
  reference: string;
  meetingLink: string | null;
}

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
/** Add days to a YYYY-MM-DD key (calendar arithmetic, timezone-free). */
function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return keyOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

export function BookingWidget() {
  const t = useTranslations("booking");
  const tv = useTranslations("validation");
  const tq = useTranslations("quote");
  const tc = useTranslations("common");
  const terr = useTranslations("errors");
  const locale = useLocale();
  const intlLocale = isLocale(locale) ? LANGUAGES[locale].intlLocale : "en-US";

  const [today, setToday] = useState<string | null>(null);
  const [visitorTz, setVisitorTz] = useState("");
  const [view, setView] = useState<{ y: number; m: number } | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotsState, setSlotsState] = useState<"idle" | "loading" | "error">("idle");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [cfToken, setCfToken] = useState<string | null>(null);
  const cfRef = useRef<TurnstileHandle>(null);

  // Calendar logic is anchored to Dili "today"; computed after mount to avoid SSR/client clock mismatch.
  useEffect(() => {
    const key = toDiliDateKey(new Date());
    setToday(key);
    const [y, m] = key.split("-").map(Number) as [number, number];
    setView({ y, m });
    setVisitorTz(Intl.DateTimeFormat().resolvedOptions().timeZone ?? "");
  }, []);

  const lastDay = today ? addDays(today, BOOKING.horizonDays) : null;

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", phone: "", company: "", platform: "GOOGLE_MEET", topic: "" },
  });

  const loadSlots = useCallback(async (date: string) => {
    setSlotsState("loading");
    setSlots(null);
    try {
      const res = await fetch(`/api/booking/slots?date=${date}`, { cache: "no-store" });
      const data = (await res.json()) as { ok?: boolean; slots?: Slot[] };
      if (!res.ok || !data.slots) throw new Error("bad response");
      setSlots(data.slots);
      setSlotsState("idle");
    } catch {
      setSlotsState("error");
    }
  }, []);

  const pickDate = (date: string) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setNotice(undefined);
    void loadSlots(date);
  };

  // ── calendar grid ──
  const grid = useMemo(() => {
    if (!view) return [];
    const first = new Date(Date.UTC(view.y, view.m - 1, 1));
    const offset = (first.getUTCDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
    const cells: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(keyOf(view.y, view.m, d));
    return cells;
  }, [view]);

  const weekdayLabels = useMemo(
    () => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(intlLocale, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i)))),
    [intlLocale],
  );
  const monthLabel = view ? new Intl.DateTimeFormat(intlLocale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(view.y, view.m - 1, 1))) : "";

  const dayState = (key: string): "open" | "weekend" | "out" => {
    if (!today || !lastDay || key < today || key > lastDay) return "out";
    const dow = new Date(`${key}T12:00:00Z`).getUTCDay();
    return dow === 0 || dow === 6 ? "weekend" : "open";
  };

  const monthStart = (y: number, m: number) => {
    const d = new Date(Date.UTC(y, m - 1, 1));
    return keyOf(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
  };
  const canPrev = !!view && !!today && monthStart(view.y, view.m) > `${today.slice(0, 7)}-01`;
  const canNext = !!view && !!lastDay && monthStart(view.y, view.m + 1) <= lastDay;
  const shiftMonth = (delta: number) =>
    setView((v) => {
      if (!v) return v;
      const d = new Date(Date.UTC(v.y, v.m - 1 + delta, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 };
    });

  const localTime = (iso: string) => {
    if (!differsFromDili(visitorTz, new Date(iso))) return null;
    try {
      return new Intl.DateTimeFormat(intlLocale, { timeZone: visitorTz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
    } catch {
      return null;
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!selectedSlot) return setNotice(tv("slot"));
    setNotice(undefined);
    // Cloudflare Turnstile: the check must have produced a token (the server verifies it again).
    if (turnstileConfigured && !cfToken) return setNotice(tv("captcha"));
    setSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, slot: selectedSlot, locale, visitorTimezone: visitorTz, website: "", turnstileToken: cfToken ?? undefined }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<Confirmation> & { ok?: boolean; error?: string; fields?: Record<string, string> };

      if (res.ok && data.ok && data.icsUid && data.startsAt) {
        setConfirmation({ icsUid: data.icsUid, startsAt: data.startsAt, reference: data.reference ?? "", meetingLink: data.meetingLink ?? null });
        reset();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.status === 409) {
        setNotice(t("slotTaken"));
        setSelectedSlot(null);
        if (selectedDate) void loadSlots(selectedDate);
      } else if (res.status === 400 && data.fields) {
        for (const [field, code] of Object.entries(data.fields)) {
          if (field === "slot") setNotice(tv("slot"));
          else if (field === "turnstile") setNotice(tv("captcha"));
          else setError(field as keyof FormValues, { message: code });
        }
      } else {
        setNotice(res.status === 429 ? terr("tooManyRequests") : t("error"));
      }
    } catch {
      setNotice(t("error"));
    } finally {
      setSubmitting(false);
      cfRef.current?.reset(); // tokens are single-use: get a fresh one for the next attempt
    }
  });

  const msg = (f: keyof FormValues) => (typeof errors[f]?.message === "string" ? translateIssue(tv as never, errors[f]!.message as string) : undefined);

  // ── confirmation ──
  if (confirmation) {
    const start = new Date(confirmation.startsAt);
    const local = localTime(confirmation.startsAt);
    return (
      <div role="status" className="mx-auto max-w-xl rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center sm:p-12">
        <CalendarCheck className="mx-auto size-14 text-emerald-500" aria-hidden />
        <h2 className="mt-5 text-2xl font-extrabold">{t("confirmedTitle")}</h2>
        <p className="mt-3 text-muted">{t("confirmedMessage", { when: formatDili(start, locale) })}</p>
        {local && <p className="mt-1 text-sm text-muted">{t("yourLocalTime", { time: local })}</p>}
        <p className="mt-2 text-xs text-muted">#{confirmation.reference}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={`/api/booking/ics/${confirmation.icsUid}`} download className={buttonVariants({ variant: "primary" })}>
            <CalendarPlus className="size-5" aria-hidden />
            {t("downloadIcs")}
          </a>
          <Button
            variant="outline"
            onClick={() => {
              setConfirmation(null);
              setSelectedSlot(null);
              if (selectedDate) void loadSlots(selectedDate);
            }}
          >
            {t("bookAnother")}
          </Button>
        </div>
      </div>
    );
  }

  const availableCount = slots?.filter((s) => s.available).length ?? 0;
  const dateLabel = selectedDate ? new Intl.DateTimeFormat(intlLocale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${selectedDate}T12:00:00Z`)) : "";
  const req = { requiredLabel: tc("required"), optionalLabel: tc("optional") };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="space-y-8">
        {/* 1 — date */}
        <section aria-labelledby="step-date">
          <h2 id="step-date" className="text-lg font-extrabold">
            {t("selectDate")}
          </h2>
          <div className="mt-4 rounded-3xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => shiftMonth(-1)} disabled={!canPrev} aria-label={t("prevMonth")} className="inline-flex size-9 items-center justify-center rounded-full border border-border hover:border-brand disabled:opacity-30">
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <p className="font-bold capitalize" aria-live="polite">
                {monthLabel}
              </p>
              <button type="button" onClick={() => shiftMonth(1)} disabled={!canNext} aria-label={t("nextMonth")} className="inline-flex size-9 items-center justify-center rounded-full border border-border hover:border-brand disabled:opacity-30">
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted" aria-hidden>
              {weekdayLabels.map((w, i) => (
                <span key={i} className="py-1 capitalize">
                  {w}
                </span>
              ))}
            </div>
            {view ? (
              <div className="mt-1 grid grid-cols-7 gap-1" role="grid" aria-label={monthLabel}>
                {grid.map((key, i) => {
                  if (!key) return <span key={`b${i}`} />;
                  const state = dayState(key);
                  const selected = key === selectedDate;
                  const isToday = key === today;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={state !== "open"}
                      onClick={() => pickDate(key)}
                      aria-pressed={selected}
                      aria-label={new Intl.DateTimeFormat(intlLocale, { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`)) + (state === "weekend" ? ` — ${t("weekendClosed")}` : "")}
                      className={cn(
                        "aspect-square rounded-xl text-sm font-semibold transition",
                        selected ? "bg-brand text-white shadow-md shadow-sky-500/30" : state === "open" ? "hover:bg-brand/10 hover:text-brand" : "cursor-not-allowed text-muted/40",
                        isToday && !selected && "ring-1 ring-brand",
                      )}
                    >
                      {Number(key.slice(8))}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 h-60 animate-pulse rounded-xl bg-surface-strong" aria-hidden />
            )}
            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <Clock className="size-4 text-brand" aria-hidden />
              {t("timezoneNote")}
            </p>
          </div>
        </section>

        {/* 2 — time */}
        <section aria-labelledby="step-time">
          <h2 id="step-time" className="text-lg font-extrabold">
            {t("selectTime")}
            {selectedDate && <span className="ml-2 text-sm font-medium text-muted capitalize">· {dateLabel}</span>}
          </h2>
          <div className="mt-4" aria-live="polite">
            {!selectedDate && <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted">{t("selectDatePrompt")}</p>}
            {slotsState === "loading" && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <Loader2 className="size-4 animate-spin" aria-hidden /> {tc("loading")}
              </p>
            )}
            {slotsState === "error" && <p className="text-sm text-red-600">{t("error")}</p>}
            {slots && availableCount === 0 && <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted">{t("noSlots")}</p>}
            {slots && availableCount > 0 && (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {slots.map((s) => {
                  const local = localTime(s.start);
                  const selected = selectedSlot === s.start;
                  return (
                    <li key={s.start}>
                      <button
                        type="button"
                        disabled={!s.available}
                        onClick={() => setSelectedSlot(s.start)}
                        aria-pressed={selected}
                        className={cn(
                          "w-full rounded-xl border px-3 py-3 text-center transition",
                          selected ? "border-brand bg-brand text-white shadow-md" : s.available ? "border-border bg-card hover:border-brand hover:text-brand" : "cursor-not-allowed border-border/50 bg-surface text-muted/50 line-through",
                        )}
                      >
                        <span className="block text-base font-extrabold">{formatDiliTime(new Date(s.start), locale, false)}</span>
                        <span className={cn("block text-[11px]", selected ? "text-white/80" : "text-muted")}>{local ? `${APP_TIMEZONE_LABEL} · ${local}` : APP_TIMEZONE_LABEL}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* 3 — details */}
      <section aria-labelledby="step-details" className={cn("transition", !selectedSlot && "pointer-events-none opacity-50")} aria-disabled={!selectedSlot}>
        <h2 id="step-details" className="text-lg font-extrabold">
          {t("yourDetails")}
        </h2>
        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
          {selectedSlot && (
            <p className="rounded-xl bg-brand/10 p-3 text-sm font-semibold text-brand">
              {formatDili(new Date(selectedSlot), locale)}
              {localTime(selectedSlot) && <span className="block text-xs font-medium opacity-80">{t("yourLocalTime", { time: localTime(selectedSlot) ?? "" })}</span>}
            </p>
          )}
          <Field id="b-name" label={tq("fields.fullName")} error={msg("name")} required {...req}>
            <input id="b-name" autoComplete="name" disabled={!selectedSlot} aria-invalid={!!errors.name} className={inputClass} {...register("name")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="b-email" label={tq("fields.email")} error={msg("email")} required {...req}>
              <input id="b-email" type="email" autoComplete="email" disabled={!selectedSlot} aria-invalid={!!errors.email} className={inputClass} {...register("email")} />
            </Field>
            <Field id="b-phone" label={tq("fields.phone")} error={msg("phone")} {...req}>
              <input id="b-phone" type="tel" autoComplete="tel" disabled={!selectedSlot} aria-invalid={!!errors.phone} className={inputClass} {...register("phone")} />
            </Field>
          </div>
          <Field id="b-company" label={tq("fields.company")} error={msg("company")} {...req}>
            <input id="b-company" autoComplete="organization" disabled={!selectedSlot} className={inputClass} {...register("company")} />
          </Field>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t("platform")}</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {PLATFORMS.map((p) => (
                <label key={p} className="cursor-pointer rounded-xl border border-border bg-card px-3 py-3 text-center text-sm font-semibold transition has-[:checked]:border-brand has-[:checked]:bg-brand/5 has-[:checked]:text-brand has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
                  <input type="radio" value={p} disabled={!selectedSlot} className="sr-only" {...register("platform")} />
                  {t(`platforms.${p}`)}
                </label>
              ))}
            </div>
          </fieldset>

          <Field id="b-topic" label={t("topic")} error={msg("topic")} {...req}>
            <textarea id="b-topic" rows={4} placeholder={t("topicPlaceholder")} disabled={!selectedSlot} className={textareaClass} {...register("topic")} />
          </Field>

          <SiteTurnstile ref={cfRef} onToken={setCfToken} action="booking" />

          {notice && (
            <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm font-medium text-red-700 dark:text-red-300">
              {notice}
            </p>
          )}

          <Button type="submit" size="lg" disabled={!selectedSlot || submitting} className="w-full">
            {submitting ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden /> {t("confirming")}
              </>
            ) : (
              t("confirm")
            )}
          </Button>
          <p className="text-xs text-muted">{t("meetingNote")}</p>
        </form>
      </section>
    </div>
  );
}
