export function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
}
export function median(xs: number[]): number {
  return quantile(xs, 0.5);
}
export function quantile(xs: number[], q: number): number {
  if (!xs.length) return NaN;
  const a = xs.slice().sort((x, y) => x - y);
  const pos = (a.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return a[lo] + (a[hi] - a[lo]) * (pos - lo);
}
export function stdev(xs: number[]): number {
  if (xs.length < 2) return NaN;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}
/** Ordinary least squares slope of y on x (for improvement trends). */
export function slope(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return NaN;
  const mx = mean(xs.slice(0, n));
  const my = mean(ys.slice(0, n));
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  return den === 0 ? NaN : num / den;
}
export function histogram(xs: number[], bins: number, lo?: number, hi?: number): { x0: number; x1: number; n: number }[] {
  if (!xs.length) return [];
  const a = lo ?? Math.min(...xs);
  const b = hi ?? Math.max(...xs);
  const w = (b - a) / bins || 1;
  const out = Array.from({ length: bins }, (_, i) => ({ x0: a + i * w, x1: a + (i + 1) * w, n: 0 }));
  for (const x of xs) out[Math.min(bins - 1, Math.max(0, Math.floor((x - a) / w)))].n++;
  return out;
}
export function dayKey(t: number | Date): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
