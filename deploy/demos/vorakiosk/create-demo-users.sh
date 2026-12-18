#!/usr/bin/env bash
# Seeds the Vora Kiosk live demo (kiosk1.vorakai.com) with the upstream development data: seven staff accounts with fixed
# passwords and authenticator seeds, five agents with a PIN, USD 50,000 of simulated EDTL prefund and opening float.
# The public page https://kiosk1.vorakai.com/demo-access lists these logins and shows their live authenticator codes.
#
# Run it from the clone (/opt/demos/kiosk1) after `docker compose up -d --build`. Safe to repeat: the upstream seed does
# nothing once agents exist. To undo what visitors changed (passwords, re-enrolled authenticators, sales), run
# ./reset-demo.sh instead, which wipes the database first.
set -euo pipefail
cd "$(dirname "$0")"

docker compose run --rm seed

cat <<'EOF'

Demo logins (also on https://kiosk1.vorakai.com/demo-access, with live authenticator codes):
  Back office  https://kiosk1.vorakai.com/back-office/login
               aadmin, sadmin, lbelo, mguterres, adasilva, itilman, jsoares   password vorakiosk-dev-2026
  Web POS      https://kiosk1.vorakai.com/pos
               agents MA-DIL-0001, SA-DIL-0001, SA-DIL-0002, MA-BAU-0001, SA-BAU-0001   PIN 246810
EOF
