#!/usr/bin/env bash
# Rasterise brand SVGs: Android/Capacitor sources, PWA icons, favicon and Windows ICO.
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/brand.mjs
B=public/brand
rsvg-convert -w 1024 -h 1024 $B/icon-only.svg -o assets/icon-only.png
rsvg-convert -w 1024 -h 1024 $B/icon-foreground.svg -o assets/icon-foreground.png
rsvg-convert -w 1024 -h 1024 $B/icon-background.svg -o assets/icon-background.png
rsvg-convert -w 2732 -h 2732 $B/splash.svg -o assets/splash.png
cp assets/splash.png assets/splash-dark.png
for s in 192 512; do rsvg-convert -w $s -h $s $B/icon-only.svg -o public/brand/icon-$s.png; done
rsvg-convert -w 512 -h 512 $B/icon-only.svg -o public/brand/icon-maskable-512.png
mkdir -p build
for s in 16 24 32 48 64 128 256; do rsvg-convert -w $s -h $s $B/favicon.svg -o /tmp/mql-ico-$s.png; done
convert /tmp/mql-ico-{16,24,32,48,64,128,256}.png build/icon.ico
convert /tmp/mql-ico-{16,32,48}.png public/favicon.ico
cp /tmp/mql-ico-256.png build/icon.png
echo "raster done"
