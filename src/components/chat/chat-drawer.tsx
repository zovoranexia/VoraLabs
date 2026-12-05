"use client";

import { Loader2, Send, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { SiteTurnstile, turnstileConfigured, type TurnstileHandle } from "@/components/security/turnstile";
import { cn } from "@/lib/utils";

const TOKEN_KEY = "voradev:chat-token";
const CONTACT_KEY = "voradev:chat-contact";
const POLL_MS = 8000;

interface Msg {
  id: string;
  sender: "VISITOR" | "TEAM";
  body: string;
  createdAt: string;
  local?: boolean;
}

const FAQ_KEYS = ["pricing", "timeline", "source", "support"] as const;

const store = {
  get(key: string): string {
    try {
      return window.localStorage.getItem(key) ?? "";
    } catch {
      return "";
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* storage unavailable */
    }
  },
};

/** Live-chat drawer: instant FAQ answers + direct messages that land in the admin CMS inbox. */
export function ChatDrawer({ open, onClose, onTeamReply }: { open: boolean; onClose: () => void; onTeamReply: () => void }) {
  const t = useTranslations("chat");
  const tv = useTranslations("validation");
  const terr = useTranslations("errors");
  const locale = useLocale();

  const [server, setServer] = useState<Msg[]>([]);
  const [local, setLocal] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [sentNote, setSentNote] = useState(false);
  const tokenRef = useRef("");
  // Cloudflare Turnstile is only asked for the FIRST message of a conversation (while there is no thread yet).
  const [threadKnown, setThreadKnown] = useState(false);
  const [cfToken, setCfToken] = useState<string | null>(null);
  const cfRef = useRef<TurnstileHandle>(null);
  const knownTeam = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Restore visitor identity.
  useEffect(() => {
    tokenRef.current = store.get(TOKEN_KEY);
    setThreadKnown(!!tokenRef.current);
    try {
      const saved = JSON.parse(store.get(CONTACT_KEY) || "{}") as { name?: string; email?: string };
      setName(saved.name ?? "");
      setEmail(saved.email ?? "");
    } catch {
      /* ignore corrupt value */
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!tokenRef.current) return;
    try {
      const res = await fetch(`/api/chat?token=${encodeURIComponent(tokenRef.current)}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { messages?: Msg[] };
      const msgs = data.messages ?? [];
      const teamCount = msgs.filter((m) => m.sender === "TEAM").length;
      if (teamCount > knownTeam.current) {
        if (knownTeam.current > 0 || teamCount > 0) onTeamReply();
        knownTeam.current = teamCount;
      }
      setServer(msgs);
    } catch {
      /* offline — try again next tick */
    }
  }, [onTeamReply]);

  // Poll for team replies only while the drawer is open.
  useEffect(() => {
    if (!open) return;
    void refresh();
    inputRef.current?.focus();
    const id = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(id);
  }, [open, refresh]);

  const all = [...server, ...local].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [all.length, open]);

  function askFaq(key: (typeof FAQ_KEYS)[number]) {
    const now = Date.now();
    setLocal((prev) => [
      ...prev,
      { id: `q-${now}`, sender: "VISITOR", body: t(`faq.${key}`), createdAt: new Date(now).toISOString(), local: true },
      { id: `a-${now}`, sender: "TEAM", body: t(`faqAnswers.${key}`), createdAt: new Date(now + 1).toISOString(), local: true },
    ]);
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const message = text.trim();
    if (!message || sending) return;
    setError(undefined);
    if (turnstileConfigured && !threadKnown && !cfToken) {
      setError(tv("captcha"));
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenRef.current || undefined, name, email, message, locale, pageUrl: window.location.href, website: "", turnstileToken: threadKnown ? undefined : (cfToken ?? undefined) }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; token?: string; fields?: Record<string, string> };
      if (res.ok && data.ok) {
        if (data.token) {
          tokenRef.current = data.token;
          store.set(TOKEN_KEY, data.token);
          setThreadKnown(true);
        }
        store.set(CONTACT_KEY, JSON.stringify({ name, email }));
        setText("");
        setSentNote(true);
        window.setTimeout(() => setSentNote(false), 6000);
        await refresh();
      } else if (res.status === 400 && data.fields?.turnstile) {
        // A stale stored thread token also lands here (the server no longer knows that thread): start over with a check.
        if (threadKnown) {
          tokenRef.current = "";
          store.set(TOKEN_KEY, "");
          setThreadKnown(false);
        }
        setError(tv("captcha"));
      } else if (res.status === 400 && data.fields?.email) {
        setError(tv("email"));
      } else {
        setError(res.status === 429 ? terr("tooManyRequests") : t("error"));
      }
    } catch {
      setError(t("error"));
    } finally {
      setSending(false);
      cfRef.current?.reset(); // tokens are single-use: get a fresh one for the next attempt
    }
  }

  if (!open) return null;

  return (
    <section
      role="dialog"
      aria-label={t("title")}
      className="fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(23.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl sm:bottom-28 sm:right-6"
    >
      <header className="flex items-start justify-between gap-3 bg-gradient-to-br from-navy to-sky-900 p-4 text-white">
        <div>
          <h2 className="font-extrabold">{t("title")}</h2>
          <p className="mt-0.5 text-xs text-slate-300">{t("subtitle")}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t("close")} className="inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15">
          <X className="size-4" aria-hidden />
        </button>
      </header>

      <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-surface p-4">
        <Bubble sender="TEAM" label={t("team")}>
          {t("greeting")}
        </Bubble>

        {all.length === 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("quickQuestions")}</p>
            <div className="flex flex-wrap gap-2">
              {FAQ_KEYS.map((k) => (
                <button key={k} type="button" onClick={() => askFaq(k)} className="rounded-full border border-brand/40 bg-card px-3 py-1.5 text-left text-xs font-semibold text-brand transition hover:bg-brand hover:text-white">
                  {t(`faq.${k}`)}
                </button>
              ))}
            </div>
          </div>
        )}

        {all.map((m) => (
          <Bubble key={m.id} sender={m.sender} label={m.sender === "VISITOR" ? t("you") : t("team")}>
            {m.body}
          </Bubble>
        ))}
      </div>

      <form onSubmit={send} className="space-y-2 border-t border-border bg-card p-3">
        {!email && (
          <div className="grid grid-cols-2 gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder={t("namePlaceholder")} aria-label={t("namePlaceholder")} autoComplete="name" className="h-9 rounded-lg border border-border bg-background px-3 text-xs outline-none focus:border-brand" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder={t("emailPlaceholder")} aria-label={t("emailPlaceholder")} autoComplete="email" className="h-9 rounded-lg border border-border bg-background px-3 text-xs outline-none focus:border-brand" />
          </div>
        )}
        {!threadKnown && <SiteTurnstile ref={cfRef} onToken={setCfToken} size="compact" action="chat" />}
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            rows={2}
            maxLength={2000}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className="min-h-11 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand"
          />
          <button type="submit" disabled={sending || !text.trim()} aria-label={t("send")} className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-cta text-white transition hover:bg-cta-strong disabled:opacity-50">
            {sending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-5" aria-hidden />}
          </button>
        </div>
        {error && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        {sentNote && !error && <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{t("sent")}</p>}
      </form>
    </section>
  );
}

function Bubble({ sender, label, children }: { sender: "VISITOR" | "TEAM"; label: string; children: React.ReactNode }) {
  const mine = sender === "VISITOR";
  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
      <span className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</span>
      <p className={cn("max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm", mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border border-border bg-card")}>{children}</p>
    </div>
  );
}
