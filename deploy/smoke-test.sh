#!/usr/bin/env bash
# Smoke test for a running Vora Labs instance: pages, live demos, preview viewer, security gates.
# Read-only: it sends GET/HEAD requests (plus one unauthenticated POST that must be rejected) and creates no data.
#
#   ./deploy/smoke-test.sh                              # http://127.0.0.1:3000
#   ./deploy/smoke-test.sh https://labs.vorakai.com     # the public site
#
# Exit code is 1 if any check fails (warnings do not fail the run).
set -u

BASE="${1:-http://127.0.0.1:3000}"
BASE="${BASE%/}"
LOCALES=(en tet pt id ms fil vi th my km lo zh ko)
pass=0; fail=0; warn=0

ok()   { printf '  \033[32m✔\033[0m %s\n' "$1"; pass=$((pass + 1)); }
bad()  { printf '  \033[31m✖\033[0m %s\n' "$1"; fail=$((fail + 1)); }
note() { printf '  \033[33m!\033[0m %s\n' "$1"; warn=$((warn + 1)); }
section() { printf '\n\033[1m%s\033[0m\n' "$1"; }

code() { curl -s -o /dev/null -w '%{http_code}' --max-time 45 "$@"; }

has() { # has <text> <grep-pattern> <ok message> <fail message>
  if printf '%s' "$1" | grep -qi -- "$2"; then ok "$3"; else bad "$4"; fi
}

expect() { # expect <status> <url> <label> [curl args…]
  local want="$1" url="$2" label="$3"; shift 3
  local got; got="$(code "$@" "$url")"
  if [ "$got" = "$want" ]; then ok "$label ($got)"; else bad "$label — expected $want, got $got"; fi
}

echo "Vora Labs smoke test → $BASE"

section "Core"
health="$(curl -s --max-time 20 "$BASE/api/health" || true)"
if printf '%s' "$health" | grep -q '"db":"up"'; then ok "/api/health reports database up"; else bad "/api/health: ${health:-no response}"; fi
for l in "${LOCALES[@]}"; do expect 200 "$BASE/$l" "home /$l"; done
for p in portfolio estimator booking quote blog faq; do expect 200 "$BASE/en/$p" "/en/$p"; done
expect 404 "$BASE/en/this-page-does-not-exist" "unknown page returns 404"
expect 200 "$BASE/robots.txt" "robots.txt"
expect 200 "$BASE/sitemap.xml" "sitemap.xml"
for asset in /icon.svg /favicon.ico /apple-icon.png /brand/og-default.png; do expect 200 "$BASE$asset" "asset $asset"; done

section "Live demos (portfolio projects)"
sitemap="$(curl -s --max-time 45 "$BASE/sitemap.xml" || true)"
mapfile -t slugs < <(printf '%s' "$sitemap" | grep -o '/en/portfolio/[^<]*</loc>' | sed 's#/en/portfolio/##; s#</loc>##' | sort -u)
if [ "${#slugs[@]}" -eq 0 ]; then
  bad "no published projects found in sitemap.xml"
else
  ok "${#slugs[@]} published project(s) in the sitemap"
fi

for slug in "${slugs[@]}"; do
  printf '\n  \033[1m%s\033[0m\n' "$slug"
  expect 200 "$BASE/en/portfolio/$slug" "case study page"
  expect 200 "$BASE/en/portfolio/$slug/preview" "live preview viewer"

  demo_code="$(code "$BASE/demo/$slug")"
  if [ "$demo_code" = "200" ]; then
    ok "built-in demo /demo/$slug (200)"
    headers="$(curl -sI --max-time 30 "$BASE/demo/$slug")"
    has "$headers" '^x-frame-options: *sameorigin' "embeddable by this site only (X-Frame-Options: SAMEORIGIN)" "missing X-Frame-Options: SAMEORIGIN"
    html="$(curl -s --max-time 30 "$BASE/demo/$slug")"
    has "$html" 'name="robots" content="noindex' "noindex (not shown in search engines)" "demo is missing the noindex robots tag"
    has "$html" 'name="viewport"' "responsive viewport meta tag present" "viewport meta tag missing (mobile preview would not be responsive)"
  else
    note "/demo/$slug returned $demo_code — expected if this project uses an external Demo URL (check it in the CMS)"
  fi
done

section "Security gates (must be refused without signing in)"
r="$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 30 "$BASE/admin")"
case "$r" in 30*"/admin/login"*) ok "/admin redirects to the login page" ;; *) bad "/admin did not redirect to login: $r" ;; esac
expect 401 "$BASE/admin/leads/export" "lead CSV export requires login"
expect 401 "$BASE/api/admin/upload" "CMS upload requires login" -X POST
expect 401 "$BASE/api/files/uploads/2026/01/none.pdf" "visitor attachments require login"
expect 404 "$BASE/api/files/media/2026/01/none.png" "unknown public media returns 404"
expect 400 "$BASE/api/booking/slots?date=not-a-date" "booking API rejects invalid dates"

printf '\nResult: \033[32m%d passed\033[0m, \033[31m%d failed\033[0m, \033[33m%d warning(s)\033[0m\n' "$pass" "$fail" "$warn"
[ "$fail" -eq 0 ]
