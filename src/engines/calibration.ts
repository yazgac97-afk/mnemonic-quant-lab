/**
 * Estimation & calibration. Interval questions use only computable quantities (no facts about the world
 * that could be wrong or stale). Scores: hit rate against the stated confidence, the interval
 * (Winkler / Gneiting–Raftery) score on a log scale, and Brier on resolved forecasts only.
 */
import type { Rng } from '../core/rng';
import { L, Lf } from '../i18n/core';

export interface IntervalQ { id: string; prompt: L; truth: number; how: L }

function fact(n: number) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
function choose(n: number, k: number) { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); }

const FAMILIES: ((r: Rng) => IntervalQ)[] = [
  (r) => { const a = r.int(120, 990), b = r.int(120, 990), c = r.int(12, 99); return { id: 'prod3', prompt: Lf('{0} × {1} × {2}', '{0} × {1} × {2}', a, b, c), truth: a * b * c, how: L('Round each factor, multiply, then correct for the rounding direction.', 'Her çarpanı yuvarlayın, çarpın, sonra yuvarlama yönüne göre düzeltin.') }; },
  (r) => { const g = r.int(3, 15), n = r.int(5, 40); return { id: 'growth', prompt: Lf('1.{0}^{1}  (i.e. {2}% compounded for {1} periods)', '1,{0}^{1}  (yani {1} dönem %{2} bileşik)', String(g).padStart(2, '0'), n, g), truth: (1 + g / 100) ** n, how: L('Rule of 72 for doublings, then interpolate; or n·ln(1+g) ≈ n(g − g²/2).', 'İkiye katlanmalar için 72 kuralı, sonra ara değer; ya da n·ln(1+g) ≈ n(g − g²/2).') }; },
  (r) => { const x = r.int(2000, 900000); return { id: 'sqrt', prompt: Lf('√{0}', '√{0}', x), truth: Math.sqrt(x), how: L('Bracket by perfect squares, then linear interpolation: √(a²+d) ≈ a + d/(2a).', 'Tam karelerle sınırlayın, sonra doğrusal ara değer: √(a²+d) ≈ a + d/(2a).') }; },
  (r) => { const x = r.int(15, 80) / 10; return { id: 'exp', prompt: Lf('e^{0}', 'e^{0}', x), truth: Math.exp(x), how: L('e ≈ 2.718, e² ≈ 7.39, e³ ≈ 20.1, ln 10 ≈ 2.303 → split the exponent.', 'e ≈ 2,718, e² ≈ 7,39, e³ ≈ 20,1, ln 10 ≈ 2,303 → üssü bölün.') }; },
  (r) => { const n = r.int(8, 16); return { id: 'fact', prompt: Lf('{0}!', '{0}!', n), truth: fact(n), how: L('10! = 3 628 800 is the anchor; multiply up or divide down.', '10! = 3 628 800 dayanaktır; yukarı çarpın veya aşağı bölün.') }; },
  (r) => { const n = r.int(20, 60), k = r.int(3, 6); return { id: 'binom', prompt: Lf('C({0}, {1}) — ways to choose {1} of {0}', 'C({0}, {1}) — {0} içinden {1} seçme yolu', n, k), truth: choose(n, k), how: L('n^k / k! overestimates; use the product of the k factors around n − k/2.', 'n^k / k! fazla tahmin eder; n − k/2 civarındaki k çarpanın çarpımını kullanın.') }; },
  (r) => { const n = r.int(20, 64); return { id: 'pow2', prompt: Lf('2^{0}', '2^{0}', n), truth: 2 ** n, how: L('2^10 ≈ 1.024 × 10³: count groups of ten, then correct by 2.4% per group.', '2^10 ≈ 1,024 × 10³: onluk grupları sayın, sonra grup başına %2,4 düzeltin.') }; },
  (r) => { const x = r.int(2, 900) * 10 ** r.int(0, 4); return { id: 'ln', prompt: Lf('ln({0})', 'ln({0})', x), truth: Math.log(x), how: L('ln x = log10(x) × 2.303; ln 2 ≈ 0.693, ln 3 ≈ 1.099.', 'ln x = log10(x) × 2,303; ln 2 ≈ 0,693, ln 3 ≈ 1,099.') }; },
];

export function intervalQuestion(r: Rng): IntervalQ { return r.pick(FAMILIES)(r); }

/**
 * Interval score for a central (1−α) interval [lo, hi], computed on the log scale when all values are
 * positive so that one order of magnitude counts the same everywhere. Lower is better.
 */
export function intervalScore(lo: number, hi: number, x: number, alpha = 0.1): number {
  if (!(Number.isFinite(lo) && Number.isFinite(hi) && Number.isFinite(x)) || hi < lo) return NaN;
  const useLog = lo > 0 && x > 0;
  const [l, u, y] = useLog ? [Math.log(lo), Math.log(hi), Math.log(x)] : [lo, hi, x];
  return u - l + (2 / alpha) * Math.max(0, l - y) + (2 / alpha) * Math.max(0, y - u);
}

/** Brier score over resolved forecasts only; null when none are resolved (never a fabricated score). */
export function brier(fs: { p: number; outcome?: 0 | 1 }[]): { score: number; n: number } | null {
  const res = fs.filter((f) => f.outcome === 0 || f.outcome === 1);
  if (!res.length) return null;
  return { score: res.reduce((a, f) => a + (f.p - f.outcome!) ** 2, 0) / res.length, n: res.length };
}

/** Reliability table: forecasts grouped into 10 probability bins, with the observed frequency in each. */
export function reliability(fs: { p: number; outcome?: 0 | 1 }[]) {
  const bins = Array.from({ length: 10 }, (_, i) => ({ lo: i / 10, hi: (i + 1) / 10, n: 0, yes: 0, meanP: 0 }));
  for (const f of fs) {
    if (f.outcome !== 0 && f.outcome !== 1) continue;
    const b = bins[Math.min(9, Math.floor(f.p * 10))];
    b.n++; b.yes += f.outcome; b.meanP += f.p;
  }
  return bins.map((b) => ({ ...b, meanP: b.n ? b.meanP / b.n : NaN, freq: b.n ? b.yes / b.n : NaN }));
}
