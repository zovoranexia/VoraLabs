/**
 * Dependency-free unit checks for the pure business logic (pricing, time/slots, ICS, upload sniffing, validation).
 *   npm run test:unit
 */
import assert from "node:assert/strict";
import { projects as seedProjects } from "../prisma/seed-data/projects";
import { demoSites, getDemoSite } from "../src/lib/demo-sites";
import { readDemoLogins } from "../src/lib/admin/forms";
import { passwordSchema } from "../src/lib/admin/password";
import { parseDemoLogins } from "../src/lib/content-types";
import { bookableRange, isSlotInGrid } from "../src/lib/booking-rules";
import { formatUsd, formatUsdRange } from "../src/lib/currency";
import { sniffKind } from "../src/lib/file-sniff";
import { buildIcs } from "../src/lib/ics";
import { extractHeadings, slugify } from "../src/lib/markdown";
import { calculateEstimate, type EstimateInput, estimateFromSearchParams, estimateToSearchParams, normalizeEstimateInput } from "../src/lib/pricing";
import { businessSlotsForDay, diliToUtc, isBusinessDay, toDiliDateKey } from "../src/lib/time";
import { turnstileEnabled, verifyTurnstile } from "../src/lib/turnstile";
import { checkLoginAttempt, LOGIN_LIMITS, type LoginGuardDeps } from "../src/lib/admin/login-guard";
import { base32Decode, base32Encode, decryptSecret, encryptSecret, generateRecoveryCodes, generateSecret, hashRecoveryCode, looksLikeRecoveryCode, normalizeRecoveryCode, otpauthUri, stepAt, totpAt, verifyTotp } from "../src/lib/admin/totp";
import { bookingSchema, chatMessageSchema, quoteFormSchema } from "../src/lib/validation";

let passed = 0;
const test = (name: string, fn: () => void) => {
  try {
    fn();
    passed++;
  } catch (error) {
    console.error(`✖ ${name}\n`, error);
    process.exit(1);
  }
};

// ── currency ────────────────────────────────────────────────────────────────
test("USD formatting is consistent", () => {
  assert.equal(formatUsd(499), "$499");
  assert.equal(formatUsd(1250), "$1,250");
  assert.equal(formatUsdRange(1200, 1800), "$1,200 – $1,800");
});

// ── pricing ─────────────────────────────────────────────────────────────────
test("base packages match the advertised starting prices", () => {
  assert.equal(calculateEstimate({ type: "LANDING_PAGE", pages: 1, addons: [], priority: "STANDARD" }).totalUsd, 499);
  assert.equal(calculateEstimate({ type: "COMPANY_PROFILE", pages: 8, addons: [], priority: "STANDARD" }).totalUsd, 790);
  assert.equal(calculateEstimate({ type: "ECOMMERCE", pages: 10, addons: [], priority: "STANDARD" }).totalUsd, 3200);
  assert.equal(calculateEstimate({ type: "CUSTOM_WEB_APP", pages: 10, addons: [], priority: "STANDARD" }).totalUsd, 3900);
});

test("extra pages, add-ons and express surcharge", () => {
  const r = calculateEstimate({ type: "COMPANY_PROFILE", pages: 12, addons: ["i18n", "seo"], priority: "EXPRESS" });
  assert.equal(r.extraPages, 4);
  assert.equal(r.extraPagesUsd, 240);
  assert.equal(r.addonsUsd, 700);
  assert.equal(r.expressUsd, 519); // 30% of 1,730
  assert.equal(r.totalUsd, 2249);
  assert.equal(r.minUsd, 2000);
  assert.equal(r.maxUsd, 2700);
  assert.deepEqual([r.minDays, r.maxDays], [14, 24]);
});

test("add-ons bundled with a package are free", () => {
  const r = calculateEstimate({ type: "ECOMMERCE", pages: 10, addons: ["payment", "cms", "chat"], priority: "STANDARD" });
  assert.equal(r.addonsUsd, 150);
  assert.equal(r.addons.filter((a) => a.included).length, 2);
});

test("express is never faster than 3 days and range brackets the estimate", () => {
  const r = calculateEstimate({ type: "LANDING_PAGE", pages: 1, addons: [], priority: "EXPRESS" });
  assert.ok(r.minDays >= 3 && r.maxDays > r.minDays);
  assert.ok(r.minUsd <= r.totalUsd && r.totalUsd <= r.maxUsd);
});

test("untrusted input is clamped and de-duplicated", () => {
  const n = normalizeEstimateInput({ type: "HACK", pages: 9999, addons: ["seo", "seo", "nope"], priority: "x" });
  assert.deepEqual(n, { type: "COMPANY_PROFILE", pages: 30, addons: ["seo"], priority: "STANDARD" });
  assert.equal(normalizeEstimateInput({ type: "LANDING_PAGE", pages: -5, addons: [], priority: "STANDARD" }).pages, 1);
});

test("estimate survives the URL round trip to the quote page", () => {
  const input: EstimateInput = { type: "ECOMMERCE", pages: 14, addons: ["booking", "api"], priority: "EXPRESS" };
  const params = Object.fromEntries(estimateToSearchParams(input));
  assert.deepEqual(estimateFromSearchParams(params), input);
  assert.equal(estimateFromSearchParams({ service: "ECOMMERCE" }), null);
});

// ── time & booking slots ────────────────────────────────────────────────────
test("Dili business slots: Mon–Fri 09:00–17:00 TLT", () => {
  assert.ok(isBusinessDay("2026-12-07") && !isBusinessDay("2026-12-05") && !isBusinessDay("2026-12-06"));
  const slots = businessSlotsForDay("2026-12-07");
  assert.equal(slots.length, 8);
  assert.equal(slots[0]?.toISOString(), "2026-12-07T00:00:00.000Z"); // 09:00 TLT
  assert.equal(slots.at(-1)?.toISOString(), "2026-12-07T07:00:00.000Z"); // 16:00 TLT (ends 16:45)
  assert.equal(businessSlotsForDay("2026-12-06").length, 0);
});

test("slot rules: notice period, horizon, grid membership", () => {
  const now = new Date("2026-12-07T00:00:00Z"); // Mon 09:00 TLT
  const key = (d: string, h: number, m = 0) => diliToUtc(d, h, m);
  assert.equal(isSlotInGrid(key("2026-12-07", 10), now), false); // < 12h notice
  assert.equal(isSlotInGrid(key("2026-12-08", 10), now), true);
  assert.equal(isSlotInGrid(key("2026-12-08", 10, 30), now), false); // off-grid
  assert.equal(isSlotInGrid(key("2026-12-12", 10), now), false); // Saturday
  assert.equal(isSlotInGrid(key("2027-02-01", 10), now), false); // beyond 30-day horizon
  assert.deepEqual(bookableRange(now), { first: "2026-12-07", last: "2027-01-06" });
  assert.equal(toDiliDateKey(new Date("2026-12-06T16:00:00Z")), "2026-12-07");
});

// ── ICS ─────────────────────────────────────────────────────────────────────
test("ICS output is RFC 5545 shaped (CRLF, escapes, folding, UTC)", () => {
  const ics = buildIcs({
    uid: "abc",
    start: new Date("2026-12-08T01:00:00Z"),
    end: new Date("2026-12-08T01:45:00Z"),
    summary: "Consult, intro; test",
    description: "Line one\nLine two " + "x".repeat(120),
    location: "Zoom",
    attendeeEmail: "a@b.co",
  });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(ics.includes("DTSTART:20261208T010000Z") && ics.includes("DTEND:20261208T014500Z"));
  assert.ok(ics.includes("SUMMARY:Consult\\, intro\\; test"));
  assert.ok(ics.includes("\\n"));
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line}`);
  assert.ok(!/[^\r]\n/.test(ics), "bare LF found");
});

// ── upload sniffing ─────────────────────────────────────────────────────────
test("uploads are identified by content, not by name", () => {
  assert.equal(sniffKind(Buffer.from("%PDF-1.7\n...")), "pdf");
  assert.equal(sniffKind(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "png");
  assert.equal(sniffKind(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0])), "jpg");
  assert.equal(sniffKind(Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("....word/document.xml....")])), "docx");
  assert.equal(sniffKind(Buffer.from([0x50, 0x4b, 0x03, 0x04, 1, 2, 3])), null); // zip that is not a docx
  assert.equal(sniffKind(Buffer.from("<?php echo 1; ?>")), null);
  assert.equal(sniffKind(Buffer.from("MZ\x90\x00")), null); // exe
});

// ── validation ──────────────────────────────────────────────────────────────
const validQuote = { fullName: "Maria Silva", email: "Maria@Example.com", phone: "+670 7700 0000", serviceType: "ECOMMERCE", brief: "We need an online store for our coffee shop." };

test("quote schema accepts a valid form and returns translatable codes on errors", () => {
  assert.ok(quoteFormSchema.safeParse(validQuote).success);
  const bad = quoteFormSchema.safeParse({ ...validQuote, email: "nope", phone: "x", brief: "short", budgetUsd: "5", referenceUrls: "not a url", targetLaunch: "2001-01-01" });
  assert.ok(!bad.success);
  const codes = Object.fromEntries(bad.error.issues.map((i) => [i.path[0], i.message]));
  assert.deepEqual(codes, { email: "email", phone: "phone", brief: "minLength:20", budgetUsd: "budget:100:1000000", referenceUrls: "url", targetLaunch: "dateFuture" });
  assert.equal(quoteFormSchema.safeParse({ ...validQuote, serviceType: "X" }).success, false);
});

test("booking and chat schemas", () => {
  const ok = bookingSchema.safeParse({ name: "Ana", email: "ana@x.co", platform: "ZOOM", slot: "2026-12-08T01:00:00.000Z" });
  assert.ok(ok.success);
  assert.equal(bookingSchema.safeParse({ name: "Ana", email: "ana@x.co", platform: "SKYPE", slot: "2026-12-08T01:00:00.000Z" }).success, false);
  assert.equal(bookingSchema.safeParse({ name: "Ana", email: "ana@x.co", platform: "ZOOM", slot: "tomorrow" }).success, false);
  assert.ok(chatMessageSchema.safeParse({ message: "Hi" }).success);
  assert.equal(chatMessageSchema.safeParse({ message: "   " }).success, false);
  assert.equal(chatMessageSchema.safeParse({ message: "hi", email: "bad" }).success, false);
});

// ── markdown headings ───────────────────────────────────────────────────────
test("TOC headings match rendered ids (dedupe, code fences, CJK)", () => {
  const md = "# Title\n## What's new?\n### Details\n```\n## not a heading\n```\n## What's new?\n## 为什么\n";
  const h = extractHeadings(md);
  assert.deepEqual(h.map((x) => x.id), ["whats-new", "details", "whats-new-1", "为什么"]);
  assert.equal(slugify("  Hello,  World!  "), "hello-world");
});

// ── built-in live demos ─────────────────────────────────────────────────────
test("every seeded project has a demo (built-in or external), and every built-in demo is well-formed", () => {
  for (const p of seedProjects) {
    if (p.demoUrl) assert.match(p.demoUrl, /^https:\/\//, `seeded project "${p.slug}": external demoUrl must be https`);
    else assert.ok(getDemoSite(p.slug), `seeded project "${p.slug}" has no demo in src/lib/demo-sites.ts`);
  }
  assert.equal(new Set(demoSites.map((d) => d.slug)).size, demoSites.length, "duplicate demo slug");
  for (const d of demoSites) {
    assert.match(d.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad slug ${d.slug}`);
    assert.ok(d.nav.length >= 3 && d.cards.length >= 3 && d.stats.length >= 3, `${d.slug}: needs ≥3 nav items, cards and stats`);
    for (const [k, v] of Object.entries(d.pal)) assert.match(v, /^#[0-9a-fA-F]{6}$/, `${d.slug}: palette.${k} must be a #RRGGBB colour`);
    if (d.kind === "dashboard") assert.ok(d.stats.length >= 4, `${d.slug}: dashboard shows four KPI tiles`);
  }
});

// ── demo logins ─────────────────────────────────────────────────────────────
test("demo logins: form rows are read in order, incomplete rows dropped, JSON parsed defensively", () => {
  const fd = new FormData();
  fd.set("demoLogins[0].label", "Admin");
  fd.set("demoLogins[0].username", "admin@example.test");
  fd.set("demoLogins[0].password", "admin12345");
  fd.set("demoLogins[1].label", "Empty");
  fd.set("demoLogins[1].username", "only-user");
  fd.set("demoLogins[2].username", "barista@example.test");
  fd.set("demoLogins[2].password", "barista12345");
  assert.deepEqual(readDemoLogins(fd), [
    { label: "Admin", username: "admin@example.test", password: "admin12345" },
    { label: "", username: "barista@example.test", password: "barista12345" },
  ]);
  assert.deepEqual(parseDemoLogins([{ label: "A", username: "u", password: "p" }, { username: "x" }, null, "str", { username: "u2", password: "p2" }]), [
    { label: "A", username: "u", password: "p" },
    { label: "", username: "u2", password: "p2" },
  ]);
  assert.deepEqual(parseDemoLogins(null), []);
  assert.deepEqual(parseDemoLogins({ not: "an array" }), []);
});

// ── admin password policy ───────────────────────────────────────────────────
test("password policy rejects weak and default passwords", () => {
  for (const bad of ["short1!", "onlyletterslong", "1234567890123", "ChangeMe!2026", "password123", "Admin-1234567"]) {
    assert.equal(passwordSchema.safeParse(bad).success, false, `should reject ${bad}`);
  }
  assert.ok(passwordSchema.safeParse("Correct-horse-battery-9").success);
});

// ── two-factor (TOTP, RFC 6238) ────────────────────────────────────────────────
process.env.AUTH_SECRET ||= "unit-test-auth-secret-value";
// RFC 6238 appendix B, HMAC-SHA1, secret "12345678901234567890" (the RFC lists 8 digits; we use the last 6).
const RFC_SECRET = base32Encode(Buffer.from("12345678901234567890"));

test("base32 round-trips and matches the RFC secret", () => {
  assert.equal(RFC_SECRET, "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  assert.equal(base32Decode(RFC_SECRET).toString(), "12345678901234567890");
  const s = generateSecret();
  assert.equal(s.length, 32);
  assert.deepEqual(base32Decode(s), base32Decode(s.toLowerCase().replace(/(.{4})/g, "$1 ")));
});

test("TOTP matches the RFC 6238 test vectors", () => {
  const vectors: Array<[number, string]> = [
    [59, "287082"],
    [1111111109, "081804"],
    [1111111111, "050471"],
    [1234567890, "005924"],
    [2000000000, "279037"],
    [20000000000, "353130"],
  ];
  for (const [seconds, expected] of vectors) assert.equal(totpAt(RFC_SECRET, seconds * 1000), expected, `t=${seconds}`);
});

test("TOTP verification allows one step of clock drift, not more", () => {
  const now = 1234567890 * 1000;
  const code = totpAt(RFC_SECRET, now);
  assert.equal(verifyTotp(RFC_SECRET, code, { now }), stepAt(now));
  assert.equal(verifyTotp(RFC_SECRET, code, { now: now + 30_000 }), stepAt(now), "one step later still ok");
  assert.equal(verifyTotp(RFC_SECRET, code, { now: now - 30_000 }), stepAt(now), "one step earlier still ok");
  assert.equal(verifyTotp(RFC_SECRET, code, { now: now + 90_000 }), null, "three steps away is rejected");
  assert.equal(verifyTotp(RFC_SECRET, " " + code.slice(0, 3) + " " + code.slice(3), { now }), stepAt(now), "spaces are ignored");
  for (const bad of ["", "12345", "1234567", "abcdef", "000000x"]) assert.equal(verifyTotp(RFC_SECRET, bad, { now }), null, bad);
});

test("TOTP codes cannot be replayed once their step was accepted", () => {
  const now = 1234567890 * 1000;
  const code = totpAt(RFC_SECRET, now);
  const step = verifyTotp(RFC_SECRET, code, { now });
  assert.ok(step !== null);
  assert.equal(verifyTotp(RFC_SECRET, code, { now, afterStep: step }), null);
  assert.equal(verifyTotp(RFC_SECRET, totpAt(RFC_SECRET, now + 30_000), { now: now + 30_000, afterStep: step }), stepAt(now) + 1);
});

test("otpauth link carries issuer, account and secret", () => {
  const uri = otpauthUri({ secret: RFC_SECRET, account: "admin@vorakai.com", issuer: "Vora Labs" });
  assert.ok(uri.startsWith("otpauth://totp/Vora%20Labs:admin%40vorakai.com?"));
  const params = new URL(uri).searchParams;
  assert.equal(params.get("secret"), RFC_SECRET);
  assert.equal(params.get("issuer"), "Vora Labs");
  assert.equal(params.get("digits"), "6");
  assert.equal(params.get("period"), "30");
});

test("recovery codes: format, uniqueness, normalisation and hashing", () => {
  const codes = generateRecoveryCodes(10);
  assert.equal(codes.length, 10);
  assert.equal(new Set(codes).size, 10);
  for (const c of codes) {
    assert.match(c, /^[A-Z2-7]{5}-[A-Z2-7]{5}$/);
    assert.ok(looksLikeRecoveryCode(c));
    assert.equal(hashRecoveryCode(c), hashRecoveryCode(c.toLowerCase()), "case-insensitive");
    assert.equal(hashRecoveryCode(c), hashRecoveryCode(c.replace("-", " ")), "separator-insensitive");
  }
  assert.equal(normalizeRecoveryCode("ab cd-ef 234"), "ABCDEF234");
  assert.notEqual(hashRecoveryCode(codes[0]!), hashRecoveryCode(codes[1]!));
  assert.ok(!looksLikeRecoveryCode("123456"), "a 6-digit app code is not a recovery code");
});

test("stored secret is encrypted, decryptable, and tamper-evident", () => {
  const secret = generateSecret();
  const blob = encryptSecret(secret);
  assert.ok(blob.startsWith("v1."));
  assert.ok(!blob.includes(secret));
  assert.equal(decryptSecret(blob), secret);
  assert.notEqual(encryptSecret(secret), blob, "fresh IV every time");
  const parts = blob.split(".");
  // Flip the FIRST character of the ciphertext: all 6 bits of it are real data. (The last base64 character carries unused padding
  // bits, so flipping it sometimes leaves the decoded bytes unchanged, which made this check fail about 1 run in 16.)
  parts[3] = ((parts[3] ?? "").startsWith("A") ? "B" : "A") + (parts[3] ?? "").slice(1);
  assert.throws(() => decryptSecret(parts.join(".")));
  const original = process.env.AUTH_SECRET;
  process.env.AUTH_SECRET = "a-different-auth-secret";
  assert.throws(() => decryptSecret(blob), "a different AUTH_SECRET cannot read it");
  process.env.AUTH_SECRET = original;
});

// ── Cloudflare Turnstile verification (network injected, no real calls) ───────
const asyncTests: Array<[string, () => Promise<void>]> = [];
const testAsync = (name: string, fn: () => Promise<void>) => void asyncTests.push([name, fn]);

const jsonResponse = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

testAsync("turnstile is skipped when no secret key is configured", async () => {
  delete process.env.TURNSTILE_SECRET_KEY;
  assert.equal(turnstileEnabled(), false);
  assert.deepEqual(await verifyTurnstile(undefined), { ok: true, skipped: true });
});

testAsync("turnstile rejects a missing, empty or oversized token without calling Cloudflare", async () => {
  process.env.TURNSTILE_SECRET_KEY = "test-secret";
  let calls = 0;
  const spy = (async () => {
    calls++;
    return new Response("{}");
  }) as typeof fetch;
  for (const bad of [undefined, null, "", "   ", 42, {}, "x".repeat(2049)]) {
    assert.deepEqual(await verifyTurnstile(bad, "1.2.3.4", spy), { ok: false, reason: "missing" });
  }
  assert.equal(calls, 0);
});

testAsync("turnstile accepts a token Cloudflare confirms and sends secret, token and ip", async () => {
  process.env.TURNSTILE_SECRET_KEY = "test-secret";
  let sent: URLSearchParams | undefined;
  const fake = (async (_url: unknown, init?: RequestInit) => {
    sent = init?.body as URLSearchParams;
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as typeof fetch;
  assert.deepEqual(await verifyTurnstile(" good-token ", "203.0.113.9", fake), { ok: true, skipped: false });
  assert.equal(sent?.get("secret"), "test-secret");
  assert.equal(sent?.get("response"), "good-token");
  assert.equal(sent?.get("remoteip"), "203.0.113.9");
  await verifyTurnstile("t", "unknown", (async (_u: unknown, init?: RequestInit) => {
    sent = init?.body as URLSearchParams;
    return new Response(JSON.stringify({ success: true }));
  }) as typeof fetch);
  assert.equal(sent?.has("remoteip"), false);
});

testAsync("turnstile rejects a token Cloudflare refuses and keeps the error codes", async () => {
  process.env.TURNSTILE_SECRET_KEY = "test-secret";
  const r = await verifyTurnstile("bad", undefined, jsonResponse({ success: false, "error-codes": ["invalid-input-response"] }) as typeof fetch);
  assert.deepEqual(r, { ok: false, reason: "failed", codes: ["invalid-input-response"] });
});

testAsync("turnstile fails closed when Cloudflare is down, slow or answers with an error", async () => {
  process.env.TURNSTILE_SECRET_KEY = "test-secret";
  const down = (async () => {
    throw new Error("network down");
  }) as typeof fetch;
  assert.deepEqual(await verifyTurnstile("t", undefined, down), { ok: false, reason: "unavailable" });
  assert.deepEqual(await verifyTurnstile("t", undefined, jsonResponse({}, 500) as typeof fetch), { ok: false, reason: "unavailable" });
});

// ── admin login guard (throttle + Turnstile order) ─────────────────────────────
/** Fixed-window counters like the real limiter, but local to one test. */
function fakeDeps(captcha: "pass" | "missing" | "unavailable"): LoginGuardDeps & { counted: string[] } {
  const counts = new Map<string, number>();
  const counted: string[] = [];
  return {
    counted,
    rateLimit: (key, limit) => {
      counted.push(key);
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return { ok: n <= limit };
    },
    verifyTurnstile: async () => (captcha === "pass" ? { ok: true, skipped: false } : { ok: false, reason: captcha === "missing" ? "missing" : "unavailable" }),
  };
}

testAsync("login guard lets a normal attempt through", async () => {
  assert.equal(await checkLoginAttempt({ email: "a@x.com", ip: "1.1.1.1", turnstileToken: "t" }, fakeDeps("pass")), null);
});

testAsync("login guard maps Turnstile failures to distinct reasons", async () => {
  assert.equal(await checkLoginAttempt({ email: "a@x.com", ip: "1.1.1.1", turnstileToken: undefined }, fakeDeps("missing")), "captcha");
  assert.equal(await checkLoginAttempt({ email: "a@x.com", ip: "1.1.1.1", turnstileToken: "t" }, fakeDeps("unavailable")), "captcha_unavailable");
});

testAsync("login guard caps one account from one address after the 5th attempt", async () => {
  const deps = fakeDeps("pass");
  for (let i = 1; i <= LOGIN_LIMITS.perIpAndEmail; i++) assert.equal(await checkLoginAttempt({ email: "a@x.com", ip: "2.2.2.2", turnstileToken: "t" }, deps), null, `attempt ${i}`);
  assert.equal(await checkLoginAttempt({ email: "a@x.com", ip: "2.2.2.2", turnstileToken: "t" }, deps), "rate_limited");
  // another address is not affected
  assert.equal(await checkLoginAttempt({ email: "a@x.com", ip: "3.3.3.3", turnstileToken: "t" }, deps), null);
});

testAsync("login guard caps everything one address sends, whatever the account", async () => {
  const deps = fakeDeps("pass");
  for (let i = 1; i <= LOGIN_LIMITS.perIp; i++) assert.equal(await checkLoginAttempt({ email: `u${i}@x.com`, ip: "4.4.4.4", turnstileToken: "t" }, deps), null, `request ${i}`);
  assert.equal(await checkLoginAttempt({ email: "another@x.com", ip: "4.4.4.4", turnstileToken: "t" }, deps), "rate_limited");
});

testAsync("login guard: attempts that fail Turnstile never use up the account's budget (no lock-out by strangers)", async () => {
  const deps = fakeDeps("missing");
  // 15 different addresses hammer the admin's e-mail without ever passing the challenge...
  for (let i = 1; i <= 15; i++) assert.equal(await checkLoginAttempt({ email: "admin@x.com", ip: `9.9.9.${i}`, turnstileToken: undefined }, deps), "captcha");
  assert.equal(deps.counted.filter((k) => k.startsWith("login-pair:") || k.startsWith("login-email:")).length, 0, "per-account buckets must not be touched");
  // ...and the real admin, who does pass it, is still welcome.
  const real = fakeDeps("pass");
  assert.equal(await checkLoginAttempt({ email: "admin@x.com", ip: "8.8.8.8", turnstileToken: "t" }, real), null);
});

async function runAsyncTests() {
  for (const [name, fn] of asyncTests) {
    try {
      await fn();
      passed++;
    } catch (error) {
      console.error(`✖ ${name}\n`, error);
      process.exit(1);
    }
  }
  delete process.env.TURNSTILE_SECRET_KEY;
}

void runAsyncTests().then(() => {
  console.log(`✔ ${passed} unit checks passed`);
});
