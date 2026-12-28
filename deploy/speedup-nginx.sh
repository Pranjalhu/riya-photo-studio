#!/usr/bin/env bash
# One-time speed fix for the live nginx site (run on the VPS as root):
#   sudo bash deploy/speedup-nginx.sh
# 1) Turns on HTTP/2: the phone downloads all photos/files over ONE connection instead of 6 slow ones.
# 2) Landing page cache ignores ?fbclid=... (every ad click has a different one), so ad visitors get the cached page.
# Makes a backup first; if nginx does not accept the change, the backup is put back automatically.
set -e
CONF=/etc/nginx/sites-available/riya-landing
[ -f "$CONF" ] || { echo "Nginx file $CONF nahi mili"; exit 1; }
BK="$CONF.bak-$(date +%Y%m%d-%H%M%S)"
cp "$CONF" "$BK"

# HTTP/2 on the SSL listen lines that certbot added
sed -i -E '/listen[^;]*443[^;]*ssl/{/http2/!s/ssl/ssl http2/}' "$CONF"

# Cache key without the query string for the landing page only
if ! grep -q 'proxy_cache_key "\$scheme\$host\$uri"' "$CONF"; then
  sed -i -E '0,/proxy_cache riya;/s//proxy_cache riya;\n        proxy_cache_key "$scheme$host$uri";/' "$CONF"
fi

if nginx -t 2>/tmp/nginx-test.log; then
  systemctl reload nginx
  echo "Ho gaya: HTTP/2 aur fast cache chalu. (Backup: $BK)"
  grep -n -E "listen .*443|proxy_cache_key" "$CONF" || true
else
  cat /tmp/nginx-test.log
  cp "$BK" "$CONF"
  echo "Nginx ne change accept nahi kiya, purani setting wapas laga di. Kuch nahi bigda."
  exit 1
fi
