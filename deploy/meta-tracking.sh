#!/usr/bin/env bash
# Meta purchase tracking setup — asks for the token, fills both .env files, updates site + bot.
#   bash deploy/meta-tracking.sh          -> setup / change token (asks questions)
#   bash deploy/meta-tracking.sh --live   -> testing done: remove the test code, update site
set -e
cd "$(dirname "$0")/.."
SITE_DIR="$(pwd)"
SITE_ENV="$SITE_DIR/.env"
BOT_DIR="${BOT_DIR:-/opt/telegram_business}"
BOT_ENV="$BOT_DIR/.env"
SITE_URL_DEFAULT="https://riyaphotostudio.shop"
SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"

set_kv() { # file key value  (replaces the line if it exists, else adds it)
  local f="$1" k="$2" v="$3"
  touch "$f"
  grep -v "^${k}=" "$f" > "$f.tmp" || true
  printf '%s=%s\n' "$k" "$v" >> "$f.tmp"
  cat "$f.tmp" > "$f"; rm -f "$f.tmp"
}
del_kv() { local f="$1" k="$2"; [ -f "$f" ] || return 0; grep -v "^${k}=" "$f" > "$f.tmp" || true; cat "$f.tmp" > "$f"; rm -f "$f.tmp"; }
get_kv() { [ -f "$1" ] && grep -E "^$2=" "$1" | tail -1 | cut -d= -f2- || true; }

if [ "$1" = "--live" ]; then
  del_kv "$SITE_ENV" META_TEST_EVENT_CODE
  echo ">>> Test code hata diya. Website update ho rahi hai..."
  bash deploy/update.sh
  echo ""
  echo "✅ Ho gaya! Ab asli purchases Meta ko jaayengi (Test events mein nahi, Overview mein dikhengi)."
  exit 0
fi

echo "=============================================="
echo "  Meta Purchase Tracking setup"
echo "=============================================="
[ -d "$BOT_DIR" ] || { echo "❌ Bot folder $BOT_DIR nahi mila."; exit 1; }

echo ""
echo "1) Events Manager se copy kiya hua ACCESS TOKEN paste karo aur Enter dabao."
echo "   (Paste karte waqt screen par kuch nahi dikhega — ye normal hai.)"
read -r -s -p "   Token: " TOKEN; echo ""
TOKEN="$(printf '%s' "$TOKEN" | tr -d '[:space:]')"
if ! printf '%s' "$TOKEN" | grep -Eq '^[A-Za-z0-9]{60,600}$'; then
  echo "❌ Ye token sahi nahi lag raha (bahut chhota ya galat characters). Dobara copy karke chalao."; exit 1
fi

echo ""
echo "2) Test events wala TEST CODE paste karo (jaise TEST12345)."
echo "   Nahi hai to sirf Enter daba do."
read -r -p "   Test code: " TESTCODE
TESTCODE="$(printf '%s' "$TESTCODE" | tr -d '[:space:]')"
if [ -n "$TESTCODE" ] && ! printf '%s' "$TESTCODE" | grep -Eq '^[A-Za-z0-9]{4,40}$'; then
  echo "❌ Test code galat lag raha hai."; exit 1
fi

# Shared secret between site and bot (kept if it already exists)
SECRET="$(get_kv "$SITE_ENV" META_CAPI_SECRET)"
[ ${#SECRET} -ge 24 ] || SECRET="$(openssl rand -hex 24)"
SITE_URL="$(get_kv "$SITE_ENV" SITE_URL)"; SITE_URL="${SITE_URL:-$SITE_URL_DEFAULT}"

cp -n "$SITE_ENV" "$SITE_ENV.bak-before-meta" 2>/dev/null || true
cp -n "$BOT_ENV" "$BOT_ENV.bak-before-meta" 2>/dev/null || true
set_kv "$SITE_ENV" META_CAPI_TOKEN "$TOKEN"
set_kv "$SITE_ENV" META_CAPI_SECRET "$SECRET"
if [ -n "$TESTCODE" ]; then set_kv "$SITE_ENV" META_TEST_EVENT_CODE "$TESTCODE"; else del_kv "$SITE_ENV" META_TEST_EVENT_CODE; fi
set_kv "$BOT_ENV" META_CAPI_URL "${SITE_URL%/}/api/meta/purchase"
set_kv "$BOT_ENV" META_CAPI_SECRET "$SECRET"
chmod 600 "$SITE_ENV" "$BOT_ENV" 2>/dev/null || true
echo ""
echo "✅ Settings dono .env files mein save ho gayi."

echo ""
echo "3) Token check kar raha hoon (Meta se)..."
CHECK="$(printf 'header = "Authorization: OAuth %s"\n' "$TOKEN" | curl -s -m 20 -K - "https://graph.facebook.com/v24.0/1641976287732166?fields=id" || true)"
if printf '%s' "$CHECK" | grep -q '"id":"1641976287732166"'; then
  echo "   ✅ Token sahi hai, Pixel mil gaya."
elif printf '%s' "$CHECK" | grep -qi 'invalid\|expired\|malformed\|OAuthException.*190'; then
  echo "   ❌ Meta ne token reject kar diya: $(printf '%s' "$CHECK" | head -c 200)"
  echo "   Naya token banakar ye script dobara chalao."; exit 1
else
  echo "   ⚠️  Token pakka check nahi ho paaya (ye kabhi-kabhi normal hai). Setup aage chal raha hai,"
  echo "      test purchase se confirm ho jaayega."
fi

echo ""
echo "4) Website update ho rahi hai (site band nahi hogi)..."
bash deploy/update.sh

echo ""
echo "5) Bot update + restart (5-10 second)..."
( cd "$BOT_DIR" && git -c credential.helper= pull )
$SUDO systemctl restart master-admin-bot
# payment confirmations run in a separate service that loads the bot code too
$SUDO systemctl restart payment-webhook 2>/dev/null || true
sleep 8
$SUDO systemctl is-active --quiet master-admin-bot && echo "   ✅ Bot chal raha hai." || { echo "   ❌ Bot start nahi hua! Ye chalao: sudo journalctl -u master-admin-bot -n 50"; exit 1; }

echo ""
echo "6) Website aur bot ka connection check..."
sleep 3
CODE="$(printf 'header = "x-capi-secret: %s"\n' "$SECRET" | curl -s -o /dev/null -w '%{http_code}' -m 20 -K - -X POST "${SITE_URL%/}/api/meta/purchase" \
  -H 'content-type: application/json' \
  -d '{"ref":"zzzzzzzz","order_id":"setup_check","value":1,"currency":"INR"}' || true)"
if [ "$CODE" = "404" ]; then
  echo "   ✅ Website aur bot jud gaye (secret sahi hai)."
else
  echo "   ⚠️  Website ne $CODE diya (404 aana chahiye tha). Mujhe screenshot bhejo."
fi

echo ""
echo "=============================================="
echo "  ✅ SETUP POORA HO GAYA"
echo "=============================================="
if [ -n "$TESTCODE" ]; then
  echo "Ab phone se riyaphotostudio.shop kholo -> Join Now -> ₹9 ka plan khareedo."
  echo "1-2 minute mein Events Manager > Test events mein 'Purchase' dikhega."
  echo "Dikh jaye to ye chalao:   bash deploy/meta-tracking.sh --live"
fi
