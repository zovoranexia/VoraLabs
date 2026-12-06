# Vora Labs — Web agency & digital product showcase

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL + Prisma 6 · next-intl · Auth.js

> **Status:** All four phases complete — foundation, public showcase, conversion tools + trust modules, and the admin CMS + SEO engine + Docker setup.

## Quick start

```powershell
npm install
copy .env.example .env          # then edit values
docker compose up -d db         # PostgreSQL 16 (set DB_PORT in your shell if 5432 is taken)
npx prisma migrate dev          # apply migrations
npm run db:seed                 # 8 projects, 4 USD packages, 6 testimonials, 6 FAQs, 3 posts, admin user
npm run dev                     # http://localhost:3000  → redirects to /en
```

If you change `DB_PORT`, update the port in `DATABASE_URL` too.

Default seeded logins (development only — change before deploying):

| Role   | Email                    | Password                                  |
| ------ | ------------------------ | ----------------------------------------- |
| ADMIN  | `admin@voradev.example`  | `SEED_ADMIN_PASSWORD` (default `ChangeMe!2026`) |
| EDITOR | `editor@voradev.example` | same as admin unless `SEED_EDITOR_PASSWORD` is set |

The seed never overwrites an existing user's password, and refuses to use the default password when `NODE_ENV=production`.

## Scripts

| Command                  | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `npm run dev`            | Dev server                                                            |
| `npm run build` / `start`| Production build (runs `prisma generate`) / serve                     |
| `npm run typecheck`      | `tsc --noEmit`                                                        |
| `npm run test:unit`      | Pure-logic checks: pricing, Dili slot rules, ICS output, upload sniffing, Zod schemas, TOC slugs |
| `npm run i18n:check`     | Verifies all 13 dictionaries: same keys, valid ICU syntax, same `{placeholders}` (`tsx scripts/check-i18n.ts th` checks one locale) |
| `npm run icons:generate` | Regenerates the Vora Labs logo lockups, favicon (`src/app/icon.svg`, `favicon.ico`, `apple-icon.png`), 192/512 px icons and the Open Graph image from one mark definition |
| `npm run previews:generate` | Regenerates the SVG project mockups, blog covers and logos in `public/` |
| `npm run db:migrate` / `db:deploy` / `db:seed` / `db:studio` | Prisma helpers                      |

## Conversion tools (Phase 3)

| Feature | Route | Notes |
| --- | --- | --- |
| Cost estimator | `/estimator` | Pricing in [`src/lib/pricing.ts`](src/lib/pricing.ts), shared by the UI and the server. "Lock Estimate" opens `/quote?...&from=estimator`; the server **recomputes** the estimate before saving it on the lead. |
| Request a quote | `/quote` → `POST /api/quote` | multipart, Zod-validated, optional attachment (PDF/DOCX/PNG/JPG ≤ 10 MB). Files are verified by magic bytes (extension, MIME and content must agree) and stored via the storage abstraction (`STORAGE_DRIVER=local` or `s3`). |
| Consultation booking | `/booking` → `GET /api/booking/slots`, `POST /api/booking`, `GET /api/booking/ics/<uid>` | Mon–Fri 09:00–17:00 TLT, 45-min slots, 12 h notice, 30-day horizon (tune in `BOOKING`). Double-booking is blocked by the database. |
| WhatsApp + live chat | floating widget on every public page | WhatsApp needs `NEXT_PUBLIC_WHATSAPP_NUMBER` (button is hidden otherwise). Chat messages are stored as `ChatThread`/`ChatMessage` for the CMS inbox; the drawer polls every 8 s for team replies. |
| Bot protection (Cloudflare Turnstile) | quote, booking, chat (first message), `/admin/login` | Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public, baked in at build) and `TURNSTILE_SECRET_KEY` (server only). Tokens are verified server-side in [`src/lib/turnstile.ts`](src/lib/turnstile.ts); it fails closed if Cloudflare is unreachable. With the secret unset the check is skipped (local dev). On `/admin/login` the sign-in throttle and Turnstile are enforced inside Auth.js's `authorize()` ([`src/lib/admin/login-guard.ts`](src/lib/admin/login-guard.ts)), so they also cover direct POSTs to `/api/auth/callback/credentials`. |
| Two-factor sign-in (admin) | Admin → My account | TOTP (RFC 6238, any authenticator app) + 10 single-use recovery codes, per user. Secrets are AES-256-GCM encrypted with a key derived from `AUTH_SECRET`, replay-proof (each 30 s step works once), throttled (5 code attempts / 15 min / account). Checked inside Auth.js's `authorize()` ([`src/auth.ts`](src/auth.ts)) so the direct `/api/auth/callback/credentials` endpoint cannot skip it. Admins can reset another user (Users → edit); `ADMIN_REQUIRE_2FA=true` makes it mandatory. Logic: [`totp.ts`](src/lib/admin/totp.ts), [`two-factor.ts`](src/lib/admin/two-factor.ts). |
| Testimonials, client/tech marquee, blog, FAQ | home, `/blog`, `/blog/<slug>`, `/faq` | Blog renders Markdown safely (no raw HTML) with a table of contents; FAQ has FAQPage structured data. |

Public form endpoints are rate-limited per IP (in-memory, per instance — move to Redis if you run several instances) and use a honeypot field.
Every submission lands in `Lead` (sources `QUOTE`, `ESTIMATOR`, `BOOKING`, `CHAT`). No emails are sent yet; leads are reviewed in the admin CMS.
Uploads are stored under `./storage` (override with `STORAGE_LOCAL_DIR`), outside `/public`; staff download them from the lead page through the authenticated `/api/files/uploads/…` route.

## Admin CMS (`/admin`)

Sign in at `/admin` (English-only UI; content fields are multi-language). Auth.js credentials + JWT sessions; every request re-checks the user in the database, so deactivating a user or changing a role takes effect immediately. Sign-in is throttled (5 attempts / 15 min per account, 20 per IP).

| Area | Admin | Editor |
| --- | :-: | :-: |
| Dashboard (new leads, upcoming consultations in Dili time, active portfolio, conversion funnel) | ✔ | ✔ |
| Leads CRM: pipeline `NEW → CONTACTED → PROPOSAL_SENT → NEGOTIATION → WON / LOST`, notes, attachments | ✔ | ✔ |
| Consultations (cancel frees the slot), Live-chat inbox with replies | ✔ | ✔ |
| Create / edit / publish / unpublish: portfolio, services, testimonials, blog, FAQ (EN · TET · PT · ID · ZH · KO tabs, image upload) | ✔ | ✔ |
| **Delete** content and leads | ✔ | — |
| **Export leads to CSV** (formula-injection safe, Dili timestamps, Excel-friendly UTF-8) | ✔ | — |
| **SEO & analytics** (meta, Open Graph, Search Console / Bing tokens, GA4 / GTM IDs, contact details, trust metrics, per-page overrides + no-index) | ✔ | — |
| **Users** (create, roles, deactivate, reset password; the last active admin can't be removed) | ✔ | — |
| My account (profile, change password) | ✔ | ✔ |

Notes
- **Change the seeded admin password immediately** (My account). The seed refuses the default password in production.
- Publishing from the CMS invalidates the public cache instantly (`revalidateTag("content")`); otherwise public data is cached for 5 minutes.
- CMS images are uploaded as PNG / JPEG / WebP ≤ 5 MB (content-sniffed; SVG is rejected) to `media/…`, served publicly and immutably from `/api/files/media/…`. Visitor attachments (`uploads/…`) are only downloadable by signed-in staff.
- **Analytics:** GA4 / GTM load only when an ID is saved. Add a consent mechanism and privacy policy wherever your visitors' laws require one.
- **Sitemap & robots:** `/sitemap.xml` is generated per request from published projects and posts across all 13 locales (with hreflang alternates; no-index pages are omitted). `/robots.txt` blocks `/admin`, `/api/` and `/demo/`.
- Health check for orchestrators: `GET /api/health`.

## Docker

> **Deploying to a VPS?** Follow the step-by-step guide for Ubuntu 26.04 (hardening, Docker, Caddy + HTTPS, backups, updates): [`docs/panduan-instalasi-ubuntu-vps.md`](docs/panduan-instalasi-ubuntu-vps.md) (Bahasa Indonesia). Live demos (setup, adding demos, testing): [`docs/panduan-live-demos.md`](docs/panduan-live-demos.md). Helper scripts (backup, update, smoke test) live in [`deploy/`](deploy/).

```powershell
copy .env.example .env                 # set AUTH_SECRET (openssl rand -base64 32), POSTGRES_PASSWORD, NEXT_PUBLIC_SITE_URL …
docker compose up -d --build           # PostgreSQL + the app (migrations run automatically on start)
docker compose --profile tools run --rm seed   # first run only: demo content + default admin
```

- The app binds to `127.0.0.1:3000` by default (`APP_BIND`/`APP_PORT`); expose it through a reverse proxy — Docker-published ports bypass UFW.
- The image is a multi-stage build (Next.js standalone output, non-root user, health check). `RUN_MIGRATIONS=false` skips `prisma migrate deploy` at start.
- Uploads persist in the `voradev_storage` volume (or use `STORAGE_DRIVER=s3` with the `S3_*` variables); the database in `voradev_pgdata`.
- `NEXT_PUBLIC_*` values are inlined at **build** time — rebuild after changing them. WhatsApp number and contact email can instead be set in the CMS without a rebuild.
- Put a TLS-terminating reverse proxy (Caddy, Nginx, Cloudflare) in front and set `NEXT_PUBLIC_SITE_URL` to the public https URL. For production seed with `SEED_ADMIN_PASSWORD` and `SEED_NODE_ENV=production`.

## Branding

The brand is **Vora Labs** (name in [`src/config/site.ts`](src/config/site.ts), editable per language in the CMS under SEO & analytics). The logo is the two-shard "V" from the original artwork (`public/brand/vora-labs-original.png`), redrawn as a vector in the site palette: deep navy `#0F172A` + electric blue `#0EA5E9` (orange `#F97316` stays reserved for primary CTAs). `LogoMark` / `LogoWordmark` in `src/components/layout/logo.tsx` adapt to light and dark mode; ready-made files live in `public/brand/` (`vora-labs-logo[-light].svg`, `vora-labs-mark[-light].svg`). Technical identifiers (Docker project `voradev`, database name, seeded `@voradev.example` emails, package name) are intentionally unchanged.

## Global conventions

- **Brand / currency / timezone** live in [`src/config/site.ts`](src/config/site.ts). Currency is USD everywhere (`formatUsd` in [`src/lib/currency.ts`](src/lib/currency.ts) → `$499`, `$1,250`).
- **Timezone:** the database stores UTC; all scheduling, lead logs and CMS timestamps are shown in `Asia/Dili` (UTC+9, no DST) via [`src/lib/time.ts`](src/lib/time.ts). `next-intl` is configured with `timeZone: "Asia/Dili"`.
- **Languages (13):** `en` (default), `tet` Tetun, `pt` Português, `id` Bahasa Indonesia, `ms` Bahasa Melayu, `fil` Filipino, `vi` Tiếng Việt, `th` ไทย, `my` မြန်မာ, `km` ខ្មែរ, `lo` ລາວ, `zh` 简体中文, `ko` 한국어 — defined once in [`src/i18n/languages.ts`](src/i18n/languages.ts). URLs are always prefixed (`/en/...`); the choice is persisted in the `NEXT_LOCALE` cookie. The navbar picker is a flag grid (flags: [flag-icons](https://github.com/lipis/flag-icons), MIT, in `public/flags/`). Tetun has no CLDR data, so number/date formatting uses `pt-TL` conventions; Thai, Burmese, Khmer and Lao pin the Gregorian calendar / Latin digits. Thai, Burmese, Khmer and Lao use Noto Sans fonts that load only when a page contains that script. The seven languages added after launch were machine-translated and should be reviewed by native speakers.
- **UI strings** live in `messages/<locale>.json` (English is the typed source of truth).
- **Database content** (projects, services, FAQs, posts…) stores localised text as JSON `{ en, tet?, pt?, id?, ms?, fil?, vi?, th?, my?, km?, lo?, zh?, ko? }`; a missing translation falls back to English via `pickText()` in [`src/lib/content-types.ts`](src/lib/content-types.ts). Seeded short fields are translated into the original six languages (en, tet, pt, id, zh, ko; the other seven fall back to English until translated in the CMS); long case-study and blog bodies are English until translated in the CMS.
- **Double-booking** is prevented in the database: `Booking.slotKey` is `UNIQUE` while a booking is confirmed and set to `NULL` on cancellation.
- `/admin`, `/api`, `/demo` (the standalone demo sites the preview viewer loads) and `/uploads` are excluded from locale routing (middleware matcher).

## Project layout

```
prisma/            schema.prisma, migrations/, seed.ts, seed-data/*
messages/          en.json tet.json pt.json id.json zh.json ko.json
public/            projects/<slug>/{desktop,inner,mobile}.svg · blog/ · logos/ · brand/
scripts/           check-i18n.ts · generate-previews.mjs
src/app/[locale]/  localised public site (home, portfolio + viewer, estimator, quote, booking, blog, FAQ)
src/app/admin/     admin CMS (login + protected panel)
src/app/api/       form endpoints, auth, uploads, files, health
src/app/demo/      built-in demo sites loaded by the preview viewer
src/components/    shared UI (locale switcher so far)
src/config/        site-wide constants
src/i18n/          languages, routing, navigation, request config
src/lib/           prisma client, USD + Dili-time helpers, localised-content helpers
```

## Notes

- Four seeded projects use generated SVG mockups of fictional client sites with built-in demos (`/demo/<slug>`). The other four are **real, live sites** with real screenshots in `public/projects/<slug>/` and demo logins beside the demo: Brew & Bubble (`cafe1`), Kafe Atsabe (`cafe2`), Lorosa'e Express (`travel1`) and Aura Dili (`shop1`). Re-capture screenshots with `[COOKIES="name=value"] [WAIT_MS=12000] node scripts/capture-demo-screenshots.mjs <slug> <baseUrl> [innerPath] [homePath]` (needs Edge/Chrome). A seeded project can set `imageExt`, `demoUrl`, `demoLogins` and `replaces` (see `prisma/seed-data/projects.ts`); seeding renames the replaced row instead of duplicating it and drops that client's testimonials. Their Lighthouse numbers are placeholders until measured.
- **Seeding without losing CMS edits:** a full seed rewrites every seeded row from the seed files (prices, texts…). To write only some portfolio projects, run a targeted seed: `SEED_PROJECT_SLUGS=fonehouse docker compose --profile tools run --build --rm seed` (or `SEED_PROJECT_SLUGS=a,b npm run db:seed`). Everything else is left untouched. Keep `--build`: the seed image contains the seed files, and `docker compose up -d --build` does **not** rebuild it (it belongs to the `tools` profile), so without `--build` the job runs the OLD seed data and silently writes nothing for a project added since the last build.
- **Domains & hosting:** Vorakai, Lda. also sells domains and hosting through its own store. The site shows a homepage teaser and a `/domains` page that link to the matching product pages on <https://domains.vorakai.com>. Store URL and product list live in [`src/config/domains.ts`](src/config/domains.ts); prices are deliberately not copied (they change on the store). Copy is in the `domains` namespace of `messages/<locale>.json`, and the page has its own SEO override in the CMS (SEO & analytics → Domains & hosting).
- `public/brand/vora-labs-logo.png` is the supplied Vora Labs logo, kept as a reference asset.
