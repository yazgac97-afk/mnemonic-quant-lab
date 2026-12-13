// Generates MQL 2.0 brand assets (SVG) into public/brand and assets/. Run: node scripts/brand.mjs
// App icons, favicons, splash screens and rasters come from scripts/brand-logos.py (run by scripts/brand-raster.sh).
import { mkdirSync, writeFileSync } from 'node:fs';
const ACC = '#6295F5', FG = '#F2F4F7', BG = '#0B0E13', DARK = '#14171C';
// Symbol (Dec 2026 logo B4, source brand-src/mql.svg): line brain with a gold bolt, scaled from the 512 grid to 64×64.
const ART = `<g fill="none" stroke="#F5F5F5" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M248 118 C 196 92 128 108 114 168 C 78 184 70 236 94 262 C 74 298 94 344 136 352 C 150 396 204 414 248 392 Z"/><path d="M264 118 C 316 92 384 108 398 168 C 434 184 442 236 418 262 C 438 298 418 344 376 352 C 362 396 308 414 264 392 Z"/></g>
<g fill="none" stroke="#F5F5F5" stroke-width="8" stroke-linecap="round" opacity=".85"><path d="M232 150 C 196 140 168 156 166 186"/><path d="M120 212 C 150 206 178 224 180 250"/><path d="M214 214 C 196 236 206 262 232 268"/><path d="M108 296 C 140 290 166 306 170 332"/><path d="M232 300 C 204 310 196 340 214 364"/><path d="M150 160 C 140 178 146 196 166 204"/><path d="M 280 150 C 316 140 344 156 346 186"/><path d="M 392 212 C 362 206 334 224 332 250"/><path d="M 298 214 C 316 236 306 262 280 268"/><path d="M 404 296 C 372 290 346 306 342 332"/><path d="M 280 300 C 308 310 316 340 298 364"/><path d="M 362 160 C 372 178 366 196 346 204"/></g>
<path d="M276 96 L 214 266 H 262 L 232 420 L 316 226 H 266 L 300 96 Z" fill="url(#g4)" stroke="#101010" stroke-width="10" stroke-linejoin="round"/>`;
export const symbol = (ringC = FG, pathC = '#F59E0B') => `<g transform="scale(0.125)">${ART.replaceAll('#F5F5F5', ringC).replace('url(#g4)', pathC)}</g>`;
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
};
mkdirSync('public/brand', { recursive: true });
for (const [n, s] of Object.entries(out)) writeFileSync(`public/brand/${n}`, s);
console.log('wrote', Object.keys(out).length, 'SVGs');
