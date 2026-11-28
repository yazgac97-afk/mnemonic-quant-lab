// Generates MQL 2.0 brand assets (SVG) into public/brand and assets/. Run: node scripts/brand.mjs
// Rasterisation to PNG/ICO is done by scripts/brand-raster.sh (rsvg-convert + ImageMagick).
import { mkdirSync, writeFileSync } from 'node:fs';
const ACC = '#6295F5', FG = '#F2F4F7', BG = '#0B0E13', DARK = '#14171C';
// Symbol geometry on a 64×64 grid: Q ring + tail, M-shaped price path ending in a dot (last print).
const ring = (c) => `<rect x="11" y="10" width="40" height="40" rx="14" fill="none" stroke="${c}" stroke-width="4.6"/><path d="M40 41 L51.5 52.5" stroke="${c}" stroke-width="4.6" stroke-linecap="round"/>`;
const path = (c) => `<polyline points="19,37 24.5,22.5 31,31.5 37.5,22.5 41.5,31.5" fill="none" stroke="${c}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="41.5" cy="31.5" r="3" fill="${c}"/>`;
export const symbol = (ringC = FG, pathC = ACC) => `${ring(ringC)}${path(pathC)}`;
const svg = (w, h, body, vb = `0 0 ${w} ${h}`) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>\n`;
const word = (c, sub) => `<text x="0" y="0" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-weight="650" font-size="20" letter-spacing="3.2" fill="${c}">MNEMONIC QUANT LAB</text>` + (sub ? `<text x="0" y="20" font-family="'JetBrains Mono', Consolas, monospace" font-size="9.5" letter-spacing="2.4" fill="${sub}">MEMORY · MATHEMATICS · MARKETS</text>` : '');
const out = {
  'symbol.svg': svg(64, 64, symbol()),
  'symbol-dark.svg': svg(64, 64, `<rect width="64" height="64" rx="14" fill="${BG}"/>${symbol()}`),
  'symbol-light.svg': svg(64, 64, `<rect width="64" height="64" rx="14" fill="#FFFFFF"/>${symbol(DARK, '#2F62C9')}`),
  'symbol-mono.svg': svg(64, 64, symbol('#000', '#000')),
  'logo-horizontal-dark.svg': svg(380, 64, `<rect width="380" height="64" fill="${BG}"/>${symbol()}<g transform="translate(76 31)">${word(FG, '#818D9D')}</g>`),
  'logo-horizontal-light.svg': svg(380, 64, `<rect width="380" height="64" fill="#FFFFFF"/>${symbol(DARK, '#2F62C9')}<g transform="translate(76 31)">${word(DARK, '#66717F')}</g>`),
  'logo-horizontal-mono.svg': svg(380, 64, `${symbol('#000', '#000')}<g transform="translate(76 31)">${word('#000', '#000')}</g>`),
  'logo-vertical-dark.svg': svg(420, 170, `<rect width="420" height="170" fill="${BG}"/><g transform="translate(178 10)">${symbol()}</g><g transform="translate(63 112)">${word(FG, '#818D9D')}</g>`),
  'wordmark.svg': svg(300, 30, `<g transform="translate(0 22)">${word(FG)}</g>`),
  // App icon (full bleed, 1024 grid via viewBox scaling)
  'icon-only.svg': svg(1024, 1024, `<rect width="64" height="64" fill="${BG}"/><g transform="translate(3.2 3.6) scale(0.9)">${symbol()}</g>`, '0 0 64 64'),
  // Android adaptive foreground: content inside the 66% safe zone
  'icon-foreground.svg': svg(1024, 1024, `<g transform="translate(4.5 4.6) scale(0.86)">${symbol()}</g>`, '0 0 64 64'),
  'icon-background.svg': svg(1024, 1024, `<rect width="64" height="64" fill="${BG}"/>`, '0 0 64 64'),
  'splash.svg': svg(2732, 2732, `<rect width="2732" height="2732" fill="${BG}"/><g transform="translate(1166 1100) scale(6.25)">${symbol()}</g><g transform="translate(1046 1640) scale(2.1)">${word(FG, '#818D9D')}</g>`),
  'favicon.svg': svg(64, 64, `<rect width="64" height="64" rx="14" fill="${BG}"/>${symbol()}`),
};
mkdirSync('public/brand', { recursive: true });
for (const [n, s] of Object.entries(out)) writeFileSync(`public/brand/${n}`, s);
writeFileSync('public/icon.svg', out['favicon.svg']);
console.log('wrote', Object.keys(out).length, 'SVGs');
