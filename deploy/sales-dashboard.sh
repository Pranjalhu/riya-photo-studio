#!/usr/bin/env bash
# Turns on the admin "💰 Sales" tab: updates the bot (sales list) and the site, then checks the link.
#   bash deploy/sales-dashboard.sh
# Needs Meta tracking already set up (same META_CAPI_SECRET in both .env files).
set -e
cd "$(dirname "$0")/.."
SITE_DIR="$(pwd)"
BOT_DIR="${BOT_DIR:-/opt/telegram_business}"
SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"

SECRET="$(grep -E '^META_CAPI_SECRET=' "$SITE_DIR/.env" 2>/dev/null | tail -1 | cut -d= -f2-)"
if [ "${#SECRET}" -lt 24 ]; then
  echo "❌ Website .env me META_CAPI_SECRET nahi hai. Pehle: bash deploy/meta-tracking.sh"; exit 1
fi

echo "1/3 Bot ka naya code la rahe hain…"
( cd "$BOT_DIR" && git -c credential.helper= pull )
$SUDO systemctl restart payment-webhook
sleep 3
$SUDO systemctl is-active --quiet payment-webhook && echo "   ✅ payment-webhook chal raha hai." || { echo "   ❌ payment-webhook start nahi hua! Ye chalao: sudo journalctl -u payment-webhook -n 50"; exit 1; }

echo "2/3 Website update ho rahi hai (2-4 minute)…"
bash deploy/update.sh

echo "3/3 Connection check…"
PORT="$(grep -E '^PAYMENT_WEBHOOK_PORT=' "$BOT_DIR/.env" 2>/dev/null | tail -1 | cut -d= -f2-)"; PORT="${PORT:-18082}"
OUT="$(curl -s -m 10 -H "x-capi-secret: $SECRET" "http://127.0.0.1:$PORT/internal/sales?days=1" || true)"
if echo "$OUT" | grep -q '"bots": \[[0-9]'; then
  echo "   ✅ Sab ready! Admin panel kholo → 💰 Sales"
elif echo "$OUT" | grep -q '"bots": \[\]'; then
  echo "   ⚠️ Bot nahi mila. Bot .env me SALES_BOT_USERNAME=<bot ka username> likh kar ye script dobara chalao."
else
  echo "   ❌ Bot se jawab nahi aaya: ${OUT:0:200}"; exit 1
fi
