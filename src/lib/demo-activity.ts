import { createHash } from "node:crypto";
import { isIP } from "node:net";

/**
 * Privacy-minded visitor log for the Live Preview viewer (the iframe page of every portfolio demo).
 *
 * What is stored per event: the demo, the kind of event, a SHORTENED IP address (IPv4 last octet and IPv6 everything below /48
 * zeroed, unless DEMO_LOG_FULL_IP=true), a salted per-day visitor hash (unique visitors without a stable identifier),
 * the country if Cloudflare supplies one, browser/OS/device, and where the visitor came from (origin + path, no query string).
 * Visitors who send Do-Not-Track or Global-Privacy-Control are not logged. Rows older than DEMO_LOG_RETENTION_DAYS (default 90) are deleted.
 *
 * This file holds only pure helpers (no database, no Next.js) so they can be tested on their own; the database writes live in
 * src/lib/demo-activity-server.ts.
 */

export const DEMO_EVENTS = ["view", "open_new_tab", "show_logins", "copy_login", "viewport"] as const;
export type DemoEvent = (typeof DEMO_EVENTS)[number];

export const DEMO_EVENT_LABEL: Record<DemoEvent, string> = {
  view: "Viewed",
  open_new_tab: "Opened in new tab",
  show_logins: "Opened demo logins",
  copy_login: "Copied a login",
  viewport: "Changed device size",
};

export const DEFAULT_RETENTION_DAYS = 90;

export function retentionDays(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.DEMO_LOG_RETENTION_DAYS);
  return Number.isFinite(n) && n >= 1 && n <= 3650 ? Math.floor(n) : DEFAULT_RETENTION_DAYS;
}

export const logFullIp = (env: NodeJS.ProcessEnv = process.env): boolean => env.DEMO_LOG_FULL_IP === "true";

/** Expand an IPv6 address to its 8 groups, or null when it is not valid IPv6. */
function ipv6Groups(ip: string): string[] | null {
  if (isIP(ip) !== 6) return null;
  const [head = "", tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail !== undefined && tail ? tail.split(":") : [];
  // An embedded IPv4 tail (::ffff:1.2.3.4) counts as two groups.
  const widen = (parts: string[]) => parts.flatMap((p) => (p.includes(".") ? ["0", "0"] : [p]));
  const l = widen(left);
  const r = widen(right);
  const fill = ip.includes("::") ? 8 - l.length - r.length : 0;
  const groups = [...l, ...Array<string>(Math.max(0, fill)).fill("0"), ...r];
  return groups.length === 8 ? groups : null;
}

/**
 * Shorten an address so it no longer identifies a single device: 203.0.113.57 → 203.0.113.0, 2001:db8:1:2::9 → 2001:db8:1::.
 * Returns null for anything that is not an IP address ("unknown", garbage).
 */
export function maskIp(ip: string | null | undefined): string | null {
  const value = (ip ?? "").trim();
  const kind = isIP(value);
  if (kind === 4) return value.replace(/\.\d+$/, ".0");
  if (kind === 6) {
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(value);
    if (mapped?.[1]) return mapped[1].replace(/\.\d+$/, ".0");
    const g = ipv6Groups(value);
    if (!g) return null;
    return `${g[0]}:${g[1]}:${g[2]}::`.toLowerCase();
  }
  return null;
}

/** What to store for an address: the shortened form by default, the full one only when explicitly enabled. */
export function ipToStore(ip: string | null | undefined, full = logFullIp()): string | null {
  const value = (ip ?? "").trim();
  if (!isIP(value)) return null;
  return full ? value : maskIp(value);
}

/**
 * Salted hash that is the same for one (address, browser) on one UTC day and different the next day, so it can count unique
 * visitors per day but cannot follow a person across days. The salt is the server secret.
 */
export function visitorHash(ip: string, userAgent: string, at: Date, secret: string): string {
  const day = at.toISOString().slice(0, 10);
  return createHash("sha256").update(`${secret}|${day}|${ip}|${userAgent}`).digest("hex").slice(0, 16);
}

const BOT_PATTERN =
  /bot|crawl|spider|slurp|fetch|monitor|headless|lighthouse|pagespeed|pingdom|uptime|curl|wget|python|axios|httpclient|java\/|go-http|scrapy|facebookexternalhit|whatsapp|telegram|discord|slack|embedly|preview|validator|phantom|puppeteer|playwright/i;

export interface ParsedAgent {
  device: "desktop" | "mobile" | "tablet" | "bot";
  browser: string | null;
  os: string | null;
  isBot: boolean;
}

/** A small, dependency-free user-agent reader: good enough for "who is looking at the demos", not for fingerprinting. */
export function parseUserAgent(ua: string | null | undefined): ParsedAgent {
  const s = (ua ?? "").trim();
  if (!s || BOT_PATTERN.test(s)) return { device: "bot", browser: null, os: null, isBot: true };

  const browser = /Edg(?:e|A|iOS)?\//.test(s)
    ? "Edge"
    : /OPR\/|Opera/.test(s)
      ? "Opera"
      : /SamsungBrowser\//.test(s)
        ? "Samsung Internet"
        : /Firefox\/|FxiOS\//.test(s)
          ? "Firefox"
          : /Chrome\/|CriOS\//.test(s)
            ? "Chrome"
            : /Safari\//.test(s)
              ? "Safari"
              : null;

  const os = /Windows/.test(s)
    ? "Windows"
    : /Android/.test(s)
      ? "Android"
      : /iPhone|iPad|iPod/.test(s)
        ? "iOS"
        : /Mac OS X|Macintosh/.test(s)
          ? "macOS"
          : /CrOS/.test(s)
            ? "ChromeOS"
            : /Linux|X11/.test(s)
              ? "Linux"
              : null;

  const tablet = /iPad|Tablet/.test(s) || (/Android/.test(s) && !/Mobile/.test(s));
  const mobile = /Mobi|iPhone|iPod|Android/.test(s);
  return { device: tablet ? "tablet" : mobile ? "mobile" : "desktop", browser, os, isBot: false };
}

/** Two-letter country from Cloudflare's CF-IPCountry; XX (unknown) and T1 (Tor) are dropped. */
export function countryFromHeader(value: string | null | undefined): string | null {
  const v = (value ?? "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(v) && v !== "XX" && v !== "T1" ? v : null;
}

/** Keep only where the visitor came from: origin + path (no query string or fragment), or "internal" for our own pages. */
export function cleanReferrer(value: string | null | undefined, ownHost: string | null | undefined): string | null {
  const raw = (value ?? "").trim();
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (ownHost && u.host === ownHost) return "internal";
    return `${u.origin}${u.pathname}`.slice(0, 200);
  } catch {
    return null;
  }
}

/** Visitors who ask not to be tracked (Do-Not-Track or Global Privacy Control) are not logged at all. */
export function optedOut(headers: { get(name: string): string | null }): boolean {
  return headers.get("dnt") === "1" || headers.get("sec-gpc") === "1";
}
