/**
 * Stochastic Studio checks. Each identity is a known closed form; the simulation estimates it with a
 * standard error so the learner sees agreement within noise, not a fabricated match.
 */
import { Rng } from '../core/rng';
import { bsm } from './fin/options';
import { L } from '../i18n/core';

export interface IdentityResult { id: string; name: L; tex: string; theory: number; estimate: number; se: number; z: number }

/** Monte Carlo estimates of Brownian identities over n paths with `steps` increments on [0, T]. */
export function itoChecks(T: number, sigma: number, n: number, steps: number, seed: number): IdentityResult[] {
  const rng = new Rng(seed), dt = T / steps, sdt = Math.sqrt(dt);
  const acc = { w2: [0, 0], w4: [0, 0], eW: [0, 0], qv: [0, 0], itoErr: [0, 0], strat: [0, 0] };
  const add = (k: keyof typeof acc, x: number) => { acc[k][0] += x; acc[k][1] += x * x; };
  for (let p = 0; p < n; p++) {
    let W = 0, qv = 0, ito = 0, strat = 0;
    for (let i = 0; i < steps; i++) {
      const dW = sdt * rng.normal();
      ito += W * dW; // left-point (Itô) sum
      strat += (W + dW / 2) * dW; // midpoint (Stratonovich) sum
      W += dW; qv += dW * dW;
    }
    add('w2', W * W); add('w4', W ** 4); add('eW', Math.exp(sigma * W)); add('qv', qv);
    add('itoErr', ito - (W * W - T) / 2); // ∫W dW − (W_T² − T)/2: exactly −(QV − T)/2, mean 0
    add('strat', strat - (W * W) / 2); // Stratonovich: ∫W∘dW = W_T²/2 exactly for this midpoint rule
  }
  const est = (k: keyof typeof acc) => { const m = acc[k][0] / n; const v = Math.max(0, acc[k][1] / n - m * m); return { m, se: Math.sqrt(v / Math.max(1, n - 1)) }; };
  const mk = (id: keyof typeof acc, name: L, tex: string, theory: number): IdentityResult => {
    const { m, se } = est(id);
    return { id, name, tex, theory, estimate: m, se, z: Math.abs(m - theory) < 1e-9 ? 0 : se > 0 ? (m - theory) / se : Infinity };
  };
  return [
    mk('w2', L('Second moment of Brownian motion', 'Brown hareketinin ikinci momenti'), 'E[W_T^2] = T', T),
    mk('w4', L('Fourth moment (Gaussian kurtosis 3)', 'Dördüncü moment (Gauss basıklığı 3)'), 'E[W_T^4] = 3T^2', 3 * T * T),
    mk('eW', L('Exponential martingale normaliser', 'Üstel martingal normalleştiricisi'), 'E[e^{\\sigma W_T}] = e^{\\sigma^2 T/2}', Math.exp((sigma * sigma * T) / 2)),
    mk('qv', L('Quadratic variation', 'Kuadratik varyasyon'), '\\sum (\\Delta W)^2 \\to T', T),
    mk('itoErr', L('Itô integral vs closed form', 'Itô integrali ve kapalı form'), '\\int_0^T W\\,dW - \\tfrac{1}{2}(W_T^2 - T) \\to 0', 0),
    mk('strat', L('Stratonovich (midpoint) integral', 'Stratonovich (orta nokta) integrali'), '\\int_0^T W\\circ dW - \\tfrac{1}{2}W_T^2 = 0', 0),
  ];
}

/** Monte Carlo price of a European call under GBM vs Black–Scholes, with the convergence trace. */
export function mcCall(S: number, K: number, T: number, r: number, sigma: number, n: number, seed: number) {
  const rng = new Rng(seed), N = Math.max(10, Math.round(n));
  const drift = (r - 0.5 * sigma * sigma) * T, vol = sigma * Math.sqrt(T), df = Math.exp(-r * T);
  let s = 0, s2 = 0;
  const trace: { n: number; est: number; se: number }[] = [];
  for (let k = 1; k <= N; k++) {
    const x = df * Math.max(0, S * Math.exp(drift + vol * rng.normal()) - K);
    s += x; s2 += x * x;
    if ((k & (k - 1)) === 0 || k === N) { const m = s / k; trace.push({ n: k, est: m, se: k > 1 ? Math.sqrt(Math.max(0, s2 / k - m * m) / (k - 1)) : NaN }); }
  }
  const mean = s / N, se = Math.sqrt(Math.max(0, s2 / N - mean * mean) / (N - 1));
  const exact = bsm({ S, K, T, r, q: 0, sigma, type: 'call' }).price;
  return { mean, se, exact, ci95: [mean - 1.959964 * se, mean + 1.959964 * se] as [number, number], trace };
}
