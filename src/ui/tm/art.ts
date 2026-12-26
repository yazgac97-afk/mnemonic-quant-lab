/**
 * Line illustrations for hub cards (320 × 150). Drawn here, not taken from anywhere: dice, a wheel, cards,
 * chips, a crown, a probability curve… Colours come from the theme (--tm-acc, --text-2, --line).
 * Groups m1–m4 animate a little on hover (see tm.css).
 */
const S = (d: string, w = 1.6) => `<path d="${d}" fill="none" stroke="var(--tm-ink)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const A = (d: string) => `<path d="${d}" fill="var(--tm-acc)" opacity=".9"/>`;
const C = (x: number, y: number, r: number, acc = false) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${acc ? 'var(--tm-acc)' : 'none'}" stroke="var(--tm-ink)" stroke-width="1.6"/>`;
const R = (x: number, y: number, w: number, h: number, rx = 6, acc = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${acc ? 'var(--tm-soft)' : 'var(--tm-card)'}" stroke="var(--tm-ink)" stroke-width="1.6"/>`;
const T = (x: number, y: number, s: string, size = 16, acc = false) => `<text x="${x}" y="${y}" font-size="${size}" font-family="var(--mono)" text-anchor="middle" fill="${acc ? 'var(--tm-acc)' : 'var(--tm-ink)'}">${s}</text>`;
const G = (n: number, inner: string) => `<g class="m${n}">${inner}</g>`;
const pips = (x: number, y: number, n: number, s = 30) => {
  const p: Record<number, [number, number][]> = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] };
  return p[n].map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${s / 14}" fill="var(--tm-ink)"/>`).join('');
};
const die = (x: number, y: number, n: number, s = 44, acc = false) => R(x, y, s, s, 8, acc) + pips(x, y, n, s);
const card = (x: number, y: number, rank: string, suit: string, red = false, rot = 0) =>
  `<g transform="rotate(${rot} ${x + 24} ${y + 34})">${R(x, y, 48, 68, 6)}${T(x + 12, y + 18, rank, 13, red)}${T(x + 24, y + 46, suit, 22, red)}</g>`;
const curve = (x0: number, y0: number, w: number, h: number) => {
  let d = ''; for (let i = 0; i <= 40; i++) { const t = -3 + (6 * i) / 40; const y = Math.exp(-t * t / 2); d += `${i ? 'L' : 'M'}${(x0 + (w * i) / 40).toFixed(1)} ${(y0 - h * y).toFixed(1)}`; }
  return d;
};

const ART: Record<string, () => string> = {
  arith: () => R(46, 30, 228, 92, 10) + G(1, T(112, 70, '47', 26) + T(112, 104, '×36', 22)) + S('M80 80h64', 1.4) + G(2, T(208, 70, '+', 30, true) + T(240, 70, '−', 30)) + G(3, T(208, 106, '÷', 28) + T(240, 106, '=', 28, true)),
  prob: () => { let a = 'M140 118'; for (let i = 0; i <= 10; i++) { const t = -0.6 + (1.2 * i) / 10; a += `L${(160 + (t * 200) / 6).toFixed(1)} ${(118 - 80 * Math.exp(-t * t / 2)).toFixed(1)}`; } a += 'L180 118Z'; return S('M40 120h240', 1.2) + `<path d="${a}" fill="var(--tm-soft)"/>` + G(1, S(curve(60, 118, 200, 80), 2)) + T(160, 30, 'P(A)', 14, true); },
  combi: () => { let s = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) s += `<circle cx="${92 + c * 22}" cy="${40 + r * 22}" r="7" fill="${(r + c) % 3 === 0 ? 'var(--tm-acc)' : 'none'}" stroke="var(--tm-ink)" stroke-width="1.4"/>`; return G(1, s) + T(160, 140, 'C(n,k)', 13); },
  roulette: () => { let s = C(160, 75, 58) + C(160, 75, 40); for (let i = 0; i < 18; i++) { const a = (i * Math.PI) / 9; s += S(`M${160 + 40 * Math.cos(a)} ${75 + 40 * Math.sin(a)}L${160 + 58 * Math.cos(a)} ${75 + 58 * Math.sin(a)}`, 1.2); if (i % 2 === 0) s += `<path d="M${160 + 40 * Math.cos(a)} ${75 + 40 * Math.sin(a)}L${160 + 58 * Math.cos(a)} ${75 + 58 * Math.sin(a)}L${160 + 58 * Math.cos(a + Math.PI / 9)} ${75 + 58 * Math.sin(a + Math.PI / 9)}L${160 + 40 * Math.cos(a + Math.PI / 9)} ${75 + 40 * Math.sin(a + Math.PI / 9)}Z" fill="var(--tm-soft)"/>`; } return G(3, s) + C(160, 75, 10, true) + G(1, C(206, 38, 5, true)); },
  craps: () => G(1, die(96, 50, 5)) + G(3, die(176, 44, 2, 44, true)) + S('M60 120q100 20 200 0', 1.2),
  baccarat: () => G(1, S('M118 98l-10-46 30 22 22-34 22 34 30-22-10 46z', 1.8)) + A('M118 98h84v10h-84z') + G(2, card(214, 44, '9', '♦', true, 12)) + T(160, 136, 'Banker · Player', 12),
  blackjack: () => G(1, card(118, 36, 'A', '♠', false, -10)) + G(2, card(156, 40, 'K', '♥', true, 8)) + T(160, 136, '21', 16, true),
  holdem: () => G(1, card(70, 40, 'A', '♣')) + G(1, card(124, 40, 'Q', '♦', true)) + G(2, card(178, 40, '7', '♠')) + `<g opacity=".45">${card(232, 40, '?', '·')}</g>`,
  omaha: () => [0, 1, 2, 3].map((i) => card(92 + i * 34, 42 + (i % 2) * 6, ['A', 'K', '5', '2'][i], ['♠', '♥', '♦', '♣'][i], i % 2 === 1, -12 + i * 8)).join('') + T(160, 140, 'Hi · Lo', 12, true),
  dice: () => G(1, die(100, 52, 3)) + G(3, die(176, 52, 5, 44, true)),
  courses: () => G(1, S('M90 40q35-12 70 6 35-18 70-6v76q-35-12-70 6-35-18-70-6z', 1.8)) + S('M160 46v76', 1.4) + G(2, A('M200 34h8v30l-4-4-4 4z')),
  library: () => [0, 1, 2, 3, 4].map((i) => G(i % 2 ? 1 : 2, R(96 + i * 26, 36 + (i % 2) * 8, 20, 84 - (i % 2) * 8, 3, i === 2))).join('') + S('M80 122h170', 1.4),
  cards: () => G(1, R(110, 38, 84, 58, 8)) + G(2, R(126, 52, 84, 58, 8, true)) + T(168, 88, 'Q ↔ A', 14),
  sims: () => G(1, C(116, 76, 26)) + G(3, C(116, 76, 16, true)) + G(2, C(204, 70, 26)) + C(204, 70, 9) + S('M78 120h164', 1.2),
  tools: () => R(110, 30, 100, 96, 10) + R(122, 42, 76, 24, 4, true) + [0, 1, 2].map((r) => [0, 1, 2].map((c) => G(c === 1 ? 1 : 4, R(124 + c * 26, 76 + r * 16, 20, 11, 3))).join('')).join(''),
  tests: () => R(118, 26, 84, 104, 8) + [0, 1, 2].map((i) => S(`M132 ${54 + i * 24}l6 6 10-12M156 ${56 + i * 24}h32`, 1.6)).join('') + G(3, C(214, 40, 16)) + S('M214 32v8l6 4', 1.4),
  daily: () => G(3, C(160, 70, 22, true)) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return S(`M${160 + 32 * Math.cos(a)} ${70 + 32 * Math.sin(a)}L${160 + 44 * Math.cos(a)} ${70 + 44 * Math.sin(a)}`, 2); }).join('') + S('M60 124h200', 1.2),
  mistakes: () => R(116, 30, 88, 98, 8) + S('M132 56h56M132 76h40M132 96h48', 1.4) + G(4, A('M196 88l18 18-6 6-18-18zM214 106l-6 6 8 6z')),
  mixed: () => G(1, die(78, 60, 4, 38)) + G(2, card(136, 44, 'J', '♣')) + G(3, C(232, 76, 22)) + C(232, 76, 9, true),
};

export const hasArt = (id: string) => !!ART[id];
export const artSvg = (id: string) => `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${(ART[id] ?? ART.mixed)()}</svg>`;
