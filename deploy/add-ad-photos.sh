#!/usr/bin/env bash
# Ads mein chal rahi photos ko front page ke photo slider mein jodta hai, phir site update karta hai.
#   cd /var/www/riya-photo-studio && git pull && bash deploy/add-ad-photos.sh
set -e
cd "$(dirname "$0")/.."
APP_DIR="$(pwd)"
DATA_DIR="$APP_DIR/data" node scripts/add-slider-photos.mjs
bash deploy/update.sh
