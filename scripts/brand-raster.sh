#!/usr/bin/env bash
# Brand assets: wordmark/lockup SVGs (brand.mjs), then every app icon, favicon, splash and Windows ICO for both apps
# from brand-src/*.svg (brand-logos.py; needs rsvg-convert + ImageMagick).
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/brand.mjs
python3 scripts/brand-logos.py
echo "raster done"
