"use client";

import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { LANGUAGES, LOCALES, type Locale } from "@/i18n/languages";
import type { DemoLogin, LocalizedText, ProjectResult } from "@/lib/content-types";
import { cn } from "@/lib/utils";
import { useFieldError } from "./admin-form";

export const adminInput =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-red-500";
export const adminTextarea = cn(adminInput, "h-auto min-h-24 py-2.5 leading-relaxed");

/** Label + control + hint + server error (looked up by field `name`). */
export function Row({ label, name, hint, required, children, className }: { label: string; name: string; hint?: string; required?: boolean; children: ReactNode; className?: string }) {
  const error = useFieldError(name);
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={`${id}-${name}`} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      <div id={`${id}-${name}`}>{children}</div>
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({ label, name, defaultValue, hint, required, type = "text", placeholder, className, ...rest }: { label: string; name: string; defaultValue?: string | number | null; hint?: string; required?: boolean; type?: string; placeholder?: string; className?: string } & Record<string, unknown>) {
  const error = useFieldError(name);
  return (
    <Row label={label} name={name} hint={hint} required={required} className={className}>
      <input name={name} type={type} defaultValue={defaultValue ?? ""} placeholder={placeholder} required={required} aria-invalid={!!error} className={adminInput} {...rest} />
    </Row>
  );
}

export function TextArea({ label, name, defaultValue, hint, rows = 4, required }: { label: string; name: string; defaultValue?: string | null; hint?: string; rows?: number; required?: boolean }) {
  const error = useFieldError(name);
  return (
    <Row label={label} name={name} hint={hint} required={required}>
      <textarea name={name} rows={rows} defaultValue={defaultValue ?? ""} aria-invalid={!!error} className={adminTextarea} />
    </Row>
  );
}

export function Select({ label, name, defaultValue, options, hint, required }: { label: string; name: string; defaultValue?: string; options: { value: string; label: string }[]; hint?: string; required?: boolean }) {
  const error = useFieldError(name);
  return (
    <Row label={label} name={name} hint={hint} required={required}>
      <select name={name} defaultValue={defaultValue} aria-invalid={!!error} className={adminInput}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Row>
  );
}

export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-3.5">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-4 accent-[var(--brand)]" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-base font-extrabold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

// ── Localised inputs ─────────────────────────────────────────────────────────

function LangTabs({ active, onChange, filled }: { active: Locale; onChange: (l: Locale) => void; filled: Record<Locale, boolean> }) {
  return (
    <div role="tablist" className="mb-2 flex flex-wrap gap-1">
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          role="tab"
          aria-selected={active === l}
          onClick={() => onChange(l)}
          className={cn("inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition", active === l ? "bg-brand text-white" : "bg-surface-strong text-muted hover:text-foreground")}
          title={LANGUAGES[l].englishName}
        >
          {LANGUAGES[l].badge}
          <span className={cn("size-1.5 rounded-full", filled[l] ? (active === l ? "bg-white" : "bg-emerald-500") : active === l ? "bg-white/40" : "bg-border")} aria-label={filled[l] ? "translated" : "empty"} />
        </button>
      ))}
    </div>
  );
}

/**
 * Multi-language input with EN / TET / PT / ID / ZH / KO tabs. All six inputs stay in the DOM (only visibility
 * changes), so the whole object is submitted as name.en, name.tet, … English is required.
 */
export function LocalizedField({ label, name, defaultValue, multiline = false, rows = 4, hint, required = true }: { label: string; name: string; defaultValue?: LocalizedText | null; multiline?: boolean; rows?: number; hint?: string; required?: boolean }) {
  const enError = useFieldError(`${name}.en`);
  const wholeError = useFieldError(name);
  const error = enError ?? wholeError;
  const [active, setActive] = useState<Locale>("en");
  const [values, setValues] = useState<Record<Locale, string>>(() => Object.fromEntries(LOCALES.map((l) => [l, defaultValue?.[l] ?? ""])) as Record<Locale, string>);
  const filled = Object.fromEntries(LOCALES.map((l) => [l, values[l].trim() !== ""])) as Record<Locale, boolean>;

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
        <span className="ml-2 text-xs font-normal text-muted">
          {LOCALES.filter((l) => filled[l]).length}/{LOCALES.length} languages
        </span>
      </p>
      <LangTabs active={active} onChange={setActive} filled={filled} />
      {LOCALES.map((l) => {
        const common = {
          name: `${name}.${l}`,
          value: values[l],
          lang: LANGUAGES[l].htmlLang,
          "aria-invalid": l === "en" && !!error,
          placeholder: l === "en" ? "" : `${LANGUAGES[l].englishName} (falls back to English if empty)`,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [l]: e.target.value })),
        };
        return (
          <div key={l} hidden={active !== l}>
            {multiline ? <textarea rows={rows} className={adminTextarea} {...common} /> : <input className={adminInput} {...common} />}
          </div>
        );
      })}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/** One item per line, per language. Line N of every language is the same logical item (e.g. a feature bullet). */
export function LocalizedListField({ label, name, defaultValue, hint }: { label: string; name: string; defaultValue?: LocalizedText[] | null; hint?: string }) {
  const [active, setActive] = useState<Locale>("en");
  const initial = Object.fromEntries(LOCALES.map((l) => [l, (defaultValue ?? []).map((item) => item[l] ?? "").join("\n")])) as Record<Locale, string>;
  const [values, setValues] = useState(initial);
  const filled = Object.fromEntries(LOCALES.map((l) => [l, values[l].trim() !== ""])) as Record<Locale, boolean>;
  const error = useFieldError(name);

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <LangTabs active={active} onChange={setActive} filled={filled} />
      {LOCALES.map((l) => (
        <div key={l} hidden={active !== l}>
          <textarea
            name={`${name}.${l}`}
            rows={7}
            lang={LANGUAGES[l].htmlLang}
            value={values[l]}
            onChange={(e) => setValues((v) => ({ ...v, [l]: e.target.value }))}
            className={adminTextarea}
            placeholder={l === "en" ? "One item per line" : `${LANGUAGES[l].englishName}: same order as English, one per line`}
          />
        </div>
      ))}
      <p className="mt-1 text-xs text-muted">{hint ?? "One item per line. Keep the same order in every language; missing lines fall back to English."}</p>
      {error && <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}

/** Repeating KPI rows: shared value + localised label. */
export function ResultsEditor({ defaultValue }: { defaultValue?: ProjectResult[] }) {
  const [rows, setRows] = useState<{ key: number; data: ProjectResult | null }[]>(() => (defaultValue?.length ? defaultValue.map((d, i) => ({ key: i, data: d })) : [{ key: 0, data: null }]));
  const next = useRef(rows.length);
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">Achieved results (KPIs)</p>
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={row.key} className="rounded-xl border border-border bg-surface p-3">
            <div className="flex items-center gap-2">
              <input name={`results[${i}].value`} defaultValue={row.data?.value ?? ""} placeholder="e.g. -31% or 2.4x" aria-label="Value" className={cn(adminInput, "max-w-44")} />
              <button type="button" onClick={() => setRows((r) => r.filter((x) => x.key !== row.key))} aria-label="Remove KPI" className="ml-auto inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            <div className="mt-3">
              <LocalizedField label="Label" name={`results[${i}].label`} defaultValue={row.data?.label} required={false} />
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRows((r) => [...r, { key: next.current++, data: null }])} className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-sm font-semibold text-brand hover:border-brand">
        <Plus className="size-4" aria-hidden /> Add KPI
      </button>
    </div>
  );
}

/** Repeating rows of public demo accounts (label, username/email, password) shown beside the live demo. */
export function DemoLoginsEditor({ defaultValue }: { defaultValue?: DemoLogin[] }) {
  const [rows, setRows] = useState<{ key: number; data: DemoLogin | null }[]>(() => (defaultValue ?? []).map((d, i) => ({ key: i, data: d })));
  const next = useRef(rows.length);
  return (
    <div>
      <p className="mb-1 text-sm font-semibold">Demo logins (optional)</p>
      <p className="mb-3 text-xs text-muted">
        Public accounts shown on the case study and in the live preview (e.g. Admin / Barista). Use demo-only credentials — they are visible to every visitor.
      </p>
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={row.key} className="grid gap-3 rounded-xl border border-border bg-surface p-3 sm:grid-cols-[1fr_1.4fr_1fr_auto] sm:items-center">
            <input name={`demoLogins[${i}].label`} defaultValue={row.data?.label ?? ""} placeholder="Role, e.g. Admin" aria-label="Role label" maxLength={40} className={adminInput} />
            <input name={`demoLogins[${i}].username`} defaultValue={row.data?.username ?? ""} placeholder="Email / username" aria-label="Email or username" maxLength={120} className={adminInput} />
            <input name={`demoLogins[${i}].password`} defaultValue={row.data?.password ?? ""} placeholder="Password" aria-label="Password" maxLength={120} className={adminInput} />
            <button type="button" onClick={() => setRows((r) => r.filter((x) => x.key !== row.key))} aria-label="Remove demo login" className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600">
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
      {rows.length < 6 && (
        <button type="button" onClick={() => setRows((r) => [...r, { key: next.current++, data: null }])} className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-sm font-semibold text-brand hover:border-brand">
          <Plus className="size-4" aria-hidden /> Add demo login
        </button>
      )}
    </div>
  );
}

// ── Image upload ─────────────────────────────────────────────────────────────

async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.set("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
  if (!res.ok || !data.url) {
    const msg = data.error === "fileType" ? "Only PNG, JPEG or WebP images are allowed." : data.error?.startsWith("fileSize") ? "Image must be 5 MB or smaller." : data.error === "unauthorized" ? "Your session expired — sign in again." : "Upload failed.";
    throw new Error(msg);
  }
  return data.url;
}

/** Single image: upload (PNG/JPEG/WebP ≤ 5 MB) or paste a URL. Submits the URL under `name`. */
export function ImageField({ label, name, defaultValue, hint, required }: { label: string; name: string; defaultValue?: string | null; hint?: string; required?: boolean }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const serverError = useFieldError(name);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onPick(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setError(undefined);
    try {
      setUrl(await uploadImage(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Row label={label} name={name} hint={hint} required={required}>
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-strong">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="size-full object-cover object-top" />
          ) : (
            <ImagePlus className="size-6 text-muted" aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input type="text" name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/api/files/media/… or https://…" aria-invalid={!!serverError} className={adminInput} />
          <div className="flex flex-wrap items-center gap-2">
            <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => onPick(e.target.files)} className="sr-only" id={`file-${name}`} />
            <label htmlFor={`file-${name}`} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold hover:border-brand">
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
              {busy ? "Uploading…" : "Upload image"}
            </label>
            {url && (
              <button type="button" onClick={() => setUrl("")} className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-muted hover:text-red-600">
                <X className="size-4" aria-hidden /> Clear
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </Row>
  );
}

/** Multiple images (gallery). Submits newline-separated URLs under `name`. */
export function ImageListField({ label, name, defaultValue, hint }: { label: string; name: string; defaultValue?: string[]; hint?: string }) {
  const [urls, setUrls] = useState<string[]>(defaultValue ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function onPick(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(undefined);
    try {
      const added: string[] = [];
      for (const f of Array.from(files)) added.push(await uploadImage(f));
      setUrls((u) => [...u, ...added]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Row label={label} name={name} hint={hint}>
      <input type="hidden" name={name} value={urls.join("\n")} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {urls.map((u, i) => (
          <li key={`${u}-${i}`} className="group relative overflow-hidden rounded-xl border border-border bg-surface-strong">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="aspect-[16/10] w-full object-cover object-top" />
            <button type="button" onClick={() => setUrls((x) => x.filter((_, n) => n !== i))} aria-label="Remove image" className="absolute right-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-full bg-navy/80 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100">
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
        <li>
          <label className="flex aspect-[16/10] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border text-sm font-semibold text-muted hover:border-brand hover:text-brand">
            {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <ImagePlus className="size-5" aria-hidden />}
            {busy ? "Uploading…" : "Add images"}
            <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => onPick(e.target.files)} />
          </label>
        </li>
      </ul>
      {error && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </Row>
  );
}
