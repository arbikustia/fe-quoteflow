#!/usr/bin/env bash
# Build dan deploy QuoteFlow ke nginx (sonic.bantuit.com).
set -euo pipefail
cd "$(dirname "$0")/.."
TARGET=/var/www/sonic.bantuit.com
npm run build
sudo mkdir -p "$TARGET"
sudo rsync -a --delete dist/ "$TARGET"/
sudo chown -R www-data:www-data "$TARGET"
echo "Deployed to $TARGET"
