/**
 * Linear algebra (validated), portfolio mathematics, VaR / Expected Shortfall, Kelly, performance
 * statistics and Monte Carlo path simulation. Dimension mismatches, non-PSD covariance matrices and
 * near-singular systems are detected and reported instead of returning garbage.
 */
import { normCdf, normPdf } from '../../core/expr';
import { Rng } from '../../core/rng';
import { fail, finite, pos, prob, req } from './core';
import { invNorm } from '../finance/finance';

export type Vec = number[];
export type Mat = number[][];

// ------------------------------------------------------------------ linear algebra
export function shape(A: Mat): [number, number] {
  req(A.length > 0 && A.every((r) => r.length === A[0].length), 'shape', 'Matrix rows have different lengths.', 'Matris satırlarının uzunlukları farklı.');
  A.forEach((r) => r.forEach((x) => finite(x, 'matrix entry')));
  return [A.length, A[0].length];
}
export function matmul(A: Mat, B: Mat): Mat {
  const [m, n] = shape(A), [n2, p] = shape(B);
  req(n === n2, 'dims', `Cannot multiply ${m}×${n} by ${n2}×${p}: inner dimensions differ.`, `${m}×${n} ile ${n2}×${p} çarpılamaz: iç boyutlar farklı.`);
  return Array.from({ length: m }, (_, i) => Array.from({ length: p }, (_, j) => A[i].reduce((s, a, k) => s + a * B[k][j], 0)));
}
export const transpose = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));
export const matvec = (A: Mat, x: Vec): Vec => matmul(A, x.map((v) => [v])).map((r) => r[0]);
export const dot = (a: Vec, b: Vec) => (req(a.length === b.length, 'dims', 'Vector lengths differ.', 'Vektör uzunlukları farklı.'), a.reduce((s, x, i) => s + x * b[i], 0));

/** LU with partial pivoting → determinant, inverse, 1-norm condition estimate. */
export function luInverse(A: Mat) {
  const [n, m] = shape(A);
  req(n === m, 'square', 'Inverse/determinant need a square matrix.', 'Ters/determinant kare matris gerektirir.');
  const M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  let det = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) return { det: 0, inverse: null as Mat | null, cond: Infinity };
    if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; det = -det; }
    det *= M[c][c];
    const piv = M[c][c];
    for (let j = 0; j < 2 * n; j++) M[c][j] /= piv;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
  }
  const inv = M.map((r) => r.slice(n));
  const norm1 = (X: Mat) => Math.max(...X[0].map((_, j) => X.reduce((s, r) => s + Math.abs(r[j]), 0)));
  return { det, inverse: inv as Mat | null, cond: norm1(A) * norm1(inv) };
}
export function rank(A: Mat, tol = 1e-10): number {
  const M = A.map((r) => [...r]);
  const [m, n] = shape(M);
  let rk = 0;
  for (let c = 0; c < n && rk < m; c++) {
    let p = rk;
    for (let r = rk + 1; r < m; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < tol) continue;
    [M[p], M[rk]] = [M[rk], M[p]];
    for (let r = rk + 1; r < m; r++) { const f = M[r][c] / M[rk][c]; for (let j = c; j < n; j++) M[r][j] -= f * M[rk][j]; }
    rk++;
  }
  return rk;
}
export function isSymmetric(A: Mat, tol = 1e-10) {
  const [n, m] = shape(A);
  return n === m && A.every((r, i) => r.every((x, j) => Math.abs(x - A[j][i]) <= tol * Math.max(1, Math.abs(x))));
}
/** Cholesky; returns null when the matrix is not positive definite. */
export function cholesky(A: Mat): Mat | null {
  const n = A.length;
  const Lm: Mat = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j];
    for (let k = 0; k < j; k++) s -= Lm[i][k] * Lm[j][k];
    if (i === j) { if (s <= 1e-14) return null; Lm[i][i] = Math.sqrt(s); } else Lm[i][j] = s / Lm[j][j];
  }
  return Lm;
}
/** Symmetric eigen-decomposition (cyclic Jacobi). Eigenvalues descending; columns of `vectors` are eigenvectors. */
export function eigSym(A: Mat): { values: Vec; vectors: Mat } {
  req(isSymmetric(A, 1e-8), 'symmetric', 'Eigen-decomposition here requires a symmetric matrix.', 'Buradaki özdeğer ayrışımı simetrik matris gerektirir.');
  const n = A.length;
  const a = A.map((r) => [...r]);
  const V: Mat = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  const idx = a.map((_, i) => i).sort((i, j) => a[j][j] - a[i][i]);
  return { values: idx.map((i) => a[i][i]), vectors: V.map((r) => idx.map((i) => r[i])) };
}

// ------------------------------------------------------------------ portfolio
export function covFromCorr(vols: Vec, corr: Mat): Mat {
  const [n, m] = shape(corr);
  req(n === m && n === vols.length, 'dims', 'Correlation matrix size must match the number of assets.', 'Korelasyon matrisi boyutu varlık sayısıyla eşleşmeli.');
  corr.forEach((r, i) => { req(Math.abs(r[i] - 1) < 1e-9, 'corr-diag', 'Correlation diagonal must be 1.', 'Korelasyon köşegeni 1 olmalı.'); r.forEach((x) => req(x >= -1 - 1e-12 && x <= 1 + 1e-12, 'corr-range', 'Correlations must lie in [−1, 1].', 'Korelasyonlar [−1, 1] aralığında olmalı.')); });
  return corr.map((r, i) => r.map((x, j) => x * vols[i] * vols[j]));
}
export interface PortfolioStats { ret: number; variance: number; vol: number; sharpe: number | null; mctr: Vec; contrib: Vec; contribPct: Vec; psd: boolean; minEig: number }
export function portfolioStats(w: Vec, mu: Vec, cov: Mat, rf = 0): PortfolioStats {
  const [n, m] = shape(cov);
  req(n === m && w.length === n && mu.length === n, 'dims', 'Weights, returns and covariance must have the same number of assets.', 'Ağırlıklar, getiriler ve kovaryans aynı varlık sayısına sahip olmalı.');
  req(isSymmetric(cov, 1e-9), 'cov-sym', 'Covariance matrix must be symmetric.', 'Kovaryans matrisi simetrik olmalı.');
  const minEig = Math.min(...eigSym(cov).values);
  req(minEig > -1e-10, 'cov-psd', `Covariance matrix is not positive semi-definite (smallest eigenvalue ${minEig.toExponential(3)}). Correlations are inconsistent.`, `Kovaryans matrisi pozitif yarı-tanımlı değil (en küçük özdeğer ${minEig.toExponential(3)}). Korelasyonlar tutarsız.`);
  const Sw = matvec(cov, w);
  const variance = Math.max(0, dot(w, Sw));
  const vol = Math.sqrt(variance);
  const ret = dot(w, mu);
  const mctr = Sw.map((x) => (vol > 0 ? x / vol : 0));
  const contrib = mctr.map((x, i) => x * w[i]);
  return { ret, variance, vol, sharpe: vol > 0 ? (ret - rf) / vol : null, mctr, contrib, contribPct: contrib.map((c) => (vol > 0 ? c / vol : 0)), psd: minEig > 1e-12, minEig };
}
/** Fully-invested minimum-variance weights w = Σ⁻¹1 / 1ᵀΣ⁻¹1 (short sales allowed). */
export function minVarianceWeights(cov: Mat): { w: Vec; cond: number } {
  const { inverse, cond } = luInverse(cov);
  req(!!inverse && cond < 1e12, 'singular', 'Covariance matrix is singular or ill-conditioned; minimum-variance weights are not unique.', 'Kovaryans matrisi tekil veya kötü koşullu; minimum varyans ağırlıkları tek değil.');
  const x = inverse!.map((r) => r.reduce((a, b) => a + b, 0));
  const s = x.reduce((a, b) => a + b, 0);
  return { w: x.map((v) => v / s), cond };
}
export function pca(cov: Mat) {
  const { values, vectors } = eigSym(cov);
  const total = values.reduce((a, b) => a + Math.max(0, b), 0);
  return values.map((v, k) => ({ variance: v, share: total > 0 ? Math.max(0, v) / total : 0, loadings: vectors.map((r) => r[k]) }));
}

// ------------------------------------------------------------------ VaR / ES
/** Normal parametric VaR & ES of a P&L with mean μ and sd σ over the horizon (losses positive). */
export function parametricVaR(mu: number, sigma: number, conf: number) {
  prob(conf, 'confidence'); pos(sigma, 'σ');
  req(conf > 0.5 && conf < 1, 'conf', 'Confidence must be between 50% and 100%.', 'Güven düzeyi %50 ile %100 arasında olmalı.');
  const z = invNorm(conf);
  return { var: -mu + z * sigma, es: -mu + (sigma * normPdf(z)) / (1 - conf), z };
}
/** Historical VaR/ES from P&L observations (losses positive). Uses the empirical quantile without interpolation. */
export function historicalVaR(pnl: Vec, conf: number) {
  req(pnl.length >= 20, 'sample', 'Historical VaR needs at least 20 observations.', 'Tarihsel RMD en az 20 gözlem gerektirir.');
  const losses = pnl.map((x) => -finite(x, 'P&L')).sort((a, b) => a - b);
  const k = Math.ceil(conf * losses.length) - 1;
  const tail = losses.slice(k);
  return { var: losses[k], es: tail.reduce((a, b) => a + b, 0) / tail.length, n: losses.length, tailCount: tail.length };
}
/** Monte Carlo VaR for a linear portfolio of exposures with normal factor returns (seeded). */
export function monteCarloVaR(exposures: Vec, cov: Mat, conf: number, sims: number, seed: number) {
  const Lc = cholesky(cov);
  req(!!Lc, 'cov-pd', 'Covariance matrix must be positive definite for simulation.', 'Simülasyon için kovaryans matrisi pozitif tanımlı olmalı.');
  const rng = new Rng(seed), n = exposures.length, N = Math.max(1000, Math.min(500_000, Math.round(sims)));
  const pnl = new Float64Array(N);
  for (let s = 0; s < N; s++) {
    const z = Array.from({ length: n }, () => rng.normal());
    let p = 0;
    for (let i = 0; i < n; i++) { let r = 0; for (let k = 0; k <= i; k++) r += Lc![i][k] * z[k]; p += exposures[i] * r; }
    pnl[s] = p;
  }
  const h = historicalVaR(Array.from(pnl), conf);
  // standard error of the quantile via binomial order-statistic band
  const sd = Math.sqrt(conf * (1 - conf) / N);
  const sorted = Array.from(pnl, (x) => -x).sort((a, b) => a - b);
  const band = [sorted[Math.max(0, Math.floor((conf - 1.96 * sd) * N))], sorted[Math.min(N - 1, Math.ceil((conf + 1.96 * sd) * N))]];
  return { ...h, sims: N, var95Band: band as [number, number] };
}

// ------------------------------------------------------------------ Kelly
export function kellyBinary(p: number, b: number) {
  prob(p, 'p'); pos(b, 'b (net odds)');
  const f = (b * p - (1 - p)) / b;
  const growth = (x: number) => (x >= 1 ? -Infinity : p * Math.log1p(b * x) + (1 - p) * Math.log1p(-x));
  return { f, edge: b * p - (1 - p), growth: f > 0 ? growth(f) : 0, growthAt: growth };
}
/** Sensitivity: how the Kelly fraction moves when p is mis-estimated by ±dp. */
export function kellySensitivity(p: number, b: number, dp: number) {
  const base = kellyBinary(p, b).f;
  return [-dp, 0, dp].map((d) => { const pp = Math.min(1, Math.max(0, p + d)); const f = kellyBinary(pp, b).f; return { p: pp, f, changeVsBase: f - base, overbetGrowthIfTrueIsBase: kellyBinary(p, b).growthAt(Math.max(0, f)) }; });
}
/** Simulated equity paths betting a fixed fraction (drawdown study), seeded. */
export function kellyPaths(p: number, b: number, fraction: number, bets: number, paths: number, seed: number) {
  const rng = new Rng(seed);
  const out = [] as { final: number; maxDD: number; curve: number[] }[];
  for (let k = 0; k < paths; k++) {
    let eq = 1, peak = 1, mdd = 0;
    const curve = [1];
    for (let n = 0; n < bets; n++) { eq *= rng.next() < p ? 1 + b * fraction : 1 - fraction; peak = Math.max(peak, eq); mdd = Math.max(mdd, 1 - eq / peak); if (n % Math.ceil(bets / 100) === 0) curve.push(eq); }
    out.push({ final: eq, maxDD: mdd, curve });
  }
  return out;
}

// ------------------------------------------------------------------ performance
export type Freq = 'daily' | 'weekly' | 'monthly' | 'annual';
export const PERIODS_PER_YEAR: Record<Freq, number> = { daily: 252, weekly: 52, monthly: 12, annual: 1 };
export function performance(returns: Vec, freq: Freq, rfAnnual = 0) {
  req(returns.length >= 2, 'sample', 'Need at least two period returns.', 'En az iki dönem getirisi gerekir.');
  returns.forEach((r) => req(Number.isFinite(r) && r > -1, 'ret', 'Each period return must be a finite number above −100%.', 'Her dönem getirisi −%100’ün üstünde sonlu bir sayı olmalı.'));
  const ppy = PERIODS_PER_YEAR[freq], n = returns.length;
  const arith = returns.reduce((a, b) => a + b, 0) / n;
  const growth = returns.reduce((a, r) => a * (1 + r), 1);
  const geo = Math.pow(growth, 1 / n) - 1;
  const logs = returns.map((r) => Math.log1p(r));
  const sd = Math.sqrt(returns.reduce((a, r) => a + (r - arith) ** 2, 0) / (n - 1));
  const rfp = Math.pow(1 + rfAnnual, 1 / ppy) - 1;
  const downside = Math.sqrt(returns.reduce((a, r) => a + Math.min(0, r - rfp) ** 2, 0) / n);
  let eq = 1, peak = 1, mdd = 0;
  for (const r of returns) { eq *= 1 + r; peak = Math.max(peak, eq); mdd = Math.max(mdd, 1 - eq / peak); }
  const cagr = Math.pow(growth, ppy / n) - 1;
  const wins = returns.filter((r) => r > 0), losses = returns.filter((r) => r < 0);
  const gw = wins.reduce((a, b) => a + b, 0), gl = -losses.reduce((a, b) => a + b, 0);
  return {
    n, arithmeticMean: arith, geometricMean: geo, meanLog: logs.reduce((a, b) => a + b, 0) / n, totalReturn: growth - 1, cagr,
    volAnnual: sd * Math.sqrt(ppy), sharpe: sd > 0 ? ((arith - rfp) / sd) * Math.sqrt(ppy) : null, sortino: downside > 0 ? ((arith - rfp) / downside) * Math.sqrt(ppy) : null,
    maxDrawdown: mdd, calmar: mdd > 0 ? cagr / mdd : null, hitRate: wins.length / n, avgWin: wins.length ? gw / wins.length : 0, avgLoss: losses.length ? -gl / losses.length : 0,
    profitFactor: gl > 0 ? gw / gl : null, expectancy: arith,
  };
}
/** Money-weighted return (IRR per period) for dated cash flows (t in periods, negative = investment). */
export function irr(flows: { t: number; cf: number }[]): number {
  req(flows.some((f) => f.cf < 0) && flows.some((f) => f.cf > 0), 'irr', 'IRR needs at least one negative and one positive cash flow.', 'İç verim en az bir negatif ve bir pozitif nakit akışı gerektirir.');
  const npv = (r: number) => flows.reduce((a, f) => a + f.cf / Math.pow(1 + r, f.t), 0);
  let lo = -0.9999, hi = 10;
  req(npv(lo) * npv(hi) < 0, 'irr-root', 'No IRR in (−100%, 1000%) for these flows.', 'Bu akışlar için (−%100, %1000) aralığında iç verim yok.');
  for (let k = 0; k < 300; k++) { const m = (lo + hi) / 2; if (npv(lo) * npv(m) <= 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
/** Time-weighted return from sub-period returns between external flows. */
export const twr = (subReturns: Vec) => subReturns.reduce((a, r) => a * (1 + r), 1) - 1;

// ------------------------------------------------------------------ paths
export interface PathSpec { model: 'gbm' | 'ou' | 'abm'; x0: number; mu: number; sigma: number; T: number; steps: number; paths: number; seed: number; kappa?: number; theta?: number }
/** Simulated paths with exact discretisation (GBM log-exact, OU exact). Returns paths (capped for display) and moment checks. */
export function simulatePaths(s: PathSpec) {
  pos(s.T, 'T'); pos(s.sigma, 'σ');
  const steps = Math.max(1, Math.min(2000, Math.round(s.steps))), P = Math.max(1, Math.min(20000, Math.round(s.paths)));
  if (s.model === 'gbm') pos(s.x0, 'S₀');
  const dt = s.T / steps, rng = new Rng(s.seed);
  const k = s.kappa ?? 1, th = s.theta ?? s.x0;
  const show: number[][] = [];
  const terminal = new Float64Array(P);
  const meanPath = new Float64Array(steps + 1);
  for (let p = 0; p < P; p++) {
    let x = s.x0;
    const keep = p < 60;
    const row = keep ? [x] : [];
    meanPath[0] += x;
    for (let i = 1; i <= steps; i++) {
      const z = rng.normal();
      if (s.model === 'gbm') x *= Math.exp((s.mu - 0.5 * s.sigma ** 2) * dt + s.sigma * Math.sqrt(dt) * z);
      else if (s.model === 'abm') x += s.mu * dt + s.sigma * Math.sqrt(dt) * z;
      else { const e = Math.exp(-k * dt); x = th + (x - th) * e + s.sigma * Math.sqrt((1 - e * e) / (2 * k)) * z; }
      meanPath[i] += x;
      if (keep) row.push(x);
    }
    terminal[p] = x;
    if (keep) show.push(row);
  }
  for (let i = 0; i <= steps; i++) meanPath[i] /= P;
  const term = Array.from(terminal);
  const m = term.reduce((a, b) => a + b, 0) / P;
  const v = term.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, P - 1);
  let theoryMean: number, theoryVar: number;
  if (s.model === 'gbm') { theoryMean = s.x0 * Math.exp(s.mu * s.T); theoryVar = s.x0 ** 2 * Math.exp(2 * s.mu * s.T) * (Math.exp(s.sigma ** 2 * s.T) - 1); }
  else if (s.model === 'abm') { theoryMean = s.x0 + s.mu * s.T; theoryVar = s.sigma ** 2 * s.T; }
  else { theoryMean = th + (s.x0 - th) * Math.exp(-k * s.T); theoryVar = (s.sigma ** 2 / (2 * k)) * (1 - Math.exp(-2 * k * s.T)); }
  const sorted = [...term].sort((a, b) => a - b);
  const q = (x: number) => sorted[Math.min(P - 1, Math.max(0, Math.floor(x * (P - 1))))];
  return { paths: show, meanPath: Array.from(meanPath), terminal: term, sample: { mean: m, variance: v, se: Math.sqrt(v / P) }, theory: { mean: theoryMean, variance: theoryVar }, quantiles: { q05: q(0.05), q25: q(0.25), q50: q(0.5), q75: q(0.75), q95: q(0.95) } };
}
/** Generic MC expectation with standard error and convergence trace. */
export function mcExpectation(sample: (rng: Rng) => number, n: number, seed: number) {
  const rng = new Rng(seed), N = Math.max(10, Math.round(n));
  let s = 0, s2 = 0;
  const conv: { n: number; est: number; se: number }[] = [];
  for (let k = 1; k <= N; k++) {
    const x = sample(rng);
    if (!Number.isFinite(x)) fail('mc', 'The simulated quantity produced a non-finite value.', 'Simüle edilen büyüklük sonlu olmayan değer üretti.');
    s += x; s2 += x * x;
    if ((k & (k - 1)) === 0 || k === N) { const m = s / k; conv.push({ n: k, est: m, se: k > 1 ? Math.sqrt(Math.max(0, s2 / k - m * m) / (k - 1)) : NaN }); }
  }
  const m = s / N, se = Math.sqrt(Math.max(0, s2 / N - m * m) / (N - 1));
  return { mean: m, se, ci95: [m - 1.959964 * se, m + 1.959964 * se] as [number, number], n: N, convergence: conv };
}
export { normCdf };
