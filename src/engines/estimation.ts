/**
 * Estimation Lab (MASTER EXPANSION, phase 5): approximation shortcuts, each with the exact value computed alongside,
 * the error and its sign (bias), the input range where it is good, and when it breaks. Deterministic by seed.
 * Nothing here is presented as an identity: every item carries its exact counterpart.
 */
import { Rng } from '../core/rng';
import { bsm } from './fin/options';
import { L, type L as Lt } from '../i18n/core';

export interface EstItem {
  shortcut: string;
  /** what is asked, plain text with $…$ math */
  prompt: Lt;
  approx: number;
  exact: number;
  /** the approximation written out */
  approxTex: string;
  exactTex: string;
  /** decimals to show */
  dp: number;
}
export interface Shortcut {
  id: string;
  group: 'core' | 'advanced' | 'finance';
  name: Lt;
  tex: string;
  /** where it is good and where it breaks */
  range: Lt;
  /** sign of the error in the usual range */
  bias: Lt;
  make: (r: Rng) => EstItem;
}

const pick = <T,>(r: Rng, xs: T[]) => xs[r.int(0, xs.length - 1)];
const f = (x: number, dp = 4) => (Math.abs(x) >= 1e5 ? x.toExponential(3) : x.toFixed(dp));

export const SHORTCUTS: Shortcut[] = [
  {
    id: 'sqrt', group: 'core', name: L('Square root by the nearest square', 'En yakın kareyle karekök'),
    tex: '\\sqrt{a^2 + h} \\approx a + \\frac{h}{2a}',
    range: L('Good when $|h|$ is small next to $a^2$; the error grows like $h^2/(8a^3)$.', '$|h|$, $a^2$ yanında küçükken iyi; hata $h^2/(8a^3)$ gibi büyür.'),
    bias: L('Always overestimates (the square root is concave).', 'Her zaman fazla tahmin eder (karekök içbükeydir).'),
    make: (r) => { const a = r.int(4, 40), h = r.int(-a, 2 * a); const x = a * a + h; return { shortcut: 'sqrt', prompt: L(`Estimate $\\sqrt{${x}}$.`, `$\\sqrt{${x}}$'i tahmin et.`), approx: a + h / (2 * a), exact: Math.sqrt(x), approxTex: `${a} + \\frac{${h}}{2\\cdot${a}}`, exactTex: `\\sqrt{${x}}`, dp: 4 }; },
  },
  {
    id: 'recip', group: 'core', name: L('Reciprocal near a round number', 'Yuvarlak sayıya yakın ters'),
    tex: '\\frac{1}{a+h} \\approx \\frac{1}{a} - \\frac{h}{a^2}',
    range: L('Good for $|h/a| < 5\\%$; at 10% the error is about 1%.', '$|h/a| < \\%5$ için iyi; %10\'da hata yaklaşık %1.'),
    bias: L('Underestimates (the next term $+h^2/a^3$ is positive).', 'Eksik tahmin eder (sonraki terim $+h^2/a^3$ pozitif).'),
    make: (r) => { const a = pick(r, [10, 20, 25, 50, 100]); const h = +(a * (r.next() * 0.16 - 0.08)).toFixed(1); return { shortcut: 'recip', prompt: L(`Estimate $1/${f(a + h, 1)}$.`, `$1/${f(a + h, 1)}$'i tahmin et.`), approx: 1 / a - h / (a * a), exact: 1 / (a + h), approxTex: `\\frac{1}{${a}} - \\frac{${h}}{${a}^2}`, exactTex: `\\frac{1}{${f(a + h, 1)}}`, dp: 6 }; },
  },
  {
    id: 'binom1', group: 'advanced', name: L('Binomial, first order', 'Binom, birinci derece'),
    tex: '(1+x)^n \\approx 1 + nx',
    range: L('Good while $|nx| \\ll 1$; for growth over many periods it badly understates.', '$|nx| \\ll 1$ oldukça iyi; çok dönemli büyümede ciddi biçimde eksik kalır.'),
    bias: L('For $x>0$, $n>1$ it underestimates.', '$x>0$, $n>1$ için eksik tahmin eder.'),
    make: (r) => { const x = +(r.next() * 0.06 + 0.005).toFixed(3), n = r.int(2, 12); return { shortcut: 'binom1', prompt: L(`Estimate $(1+${x})^{${n}}$.`, `$(1+${x})^{${n}}$'i tahmin et.`), approx: 1 + n * x, exact: (1 + x) ** n, approxTex: `1 + ${n}\\cdot${x}`, exactTex: `(1+${x})^{${n}}`, dp: 5 }; },
  },
  {
    id: 'binom2', group: 'advanced', name: L('Binomial, second order', 'Binom, ikinci derece'),
    tex: '(1+x)^n \\approx 1 + nx + \\tfrac{n(n-1)}{2}x^2',
    range: L('Much better than first order while $|nx| < 0.5$.', '$|nx| < 0.5$ iken birinci dereceden çok daha iyi.'),
    bias: L('For $x>0$, $n>2$ still slightly under.', '$x>0$, $n>2$ için hâlâ biraz eksik.'),
    make: (r) => { const x = +(r.next() * 0.06 + 0.005).toFixed(3), n = r.int(3, 12); return { shortcut: 'binom2', prompt: L(`Estimate $(1+${x})^{${n}}$ to second order.`, `$(1+${x})^{${n}}$'i ikinci dereceye kadar tahmin et.`), approx: 1 + n * x + (n * (n - 1) / 2) * x * x, exact: (1 + x) ** n, approxTex: `1 + ${n}\\cdot${x} + ${n * (n - 1) / 2}\\cdot${x}^2`, exactTex: `(1+${x})^{${n}}`, dp: 5 }; },
  },
  {
    id: 'ln', group: 'advanced', name: L('Log of 1 + x', '1 + x’in logaritması'),
    tex: '\\ln(1+x) \\approx x - \\tfrac{x^2}{2}',
    range: L('Within 0.1% of the value for $|x| < 0.1$; useless near $x = -1$.', '$|x| < 0.1$ için değerin %0.1 yakınında; $x = -1$ yakınında işe yaramaz.'),
    bias: L('Under for $x>0$ (the dropped tail $+x^3/3 - \\dots$ is positive), over for $x<0$; the first-order $x$ alone always overestimates.', '$x>0$ için eksik (atılan kuyruk $+x^3/3 - \\dots$ pozitif), $x<0$ için fazla; yalnız birinci derece $x$ her zaman fazla tahmin eder.'),
    make: (r) => { const x = +(r.next() * 0.3 - 0.1).toFixed(3); return { shortcut: 'ln', prompt: L(`Estimate $\\ln(1 ${x < 0 ? '-' : '+'} ${Math.abs(x)})$.`, `$\\ln(1 ${x < 0 ? '-' : '+'} ${Math.abs(x)})$'i tahmin et.`), approx: x - x * x / 2, exact: Math.log(1 + x), approxTex: `${x} - \\frac{(${x})^2}{2}`, exactTex: `\\ln(1${x < 0 ? '' : '+'}${x})`, dp: 5 }; },
  },
  {
    id: 'exp', group: 'advanced', name: L('Exponential, second order', 'Üstel, ikinci derece'),
    tex: 'e^x \\approx 1 + x + \\tfrac{x^2}{2}',
    range: L('Good for $|x| < 0.3$.', '$|x| < 0.3$ için iyi.'),
    bias: L('Underestimates for $x > 0$.', '$x > 0$ için eksik tahmin eder.'),
    make: (r) => { const x = +(r.next() * 0.5 - 0.2).toFixed(2); return { shortcut: 'exp', prompt: L(`Estimate $e^{${x}}$.`, `$e^{${x}}$'i tahmin et.`), approx: 1 + x + x * x / 2, exact: Math.exp(x), approxTex: `1 + (${x}) + \\frac{(${x})^2}{2}`, exactTex: `e^{${x}}`, dp: 5 }; },
  },
  {
    id: 'r72', group: 'finance', name: L('Rule of 72', '72 kuralı'),
    tex: 'T_{2\\times} \\approx \\frac{72}{100r}',
    range: L('Closest around 8%; at 1% the exact is 69.7 years (72 overshoots), at 30% it is 2.64 (72/30 = 2.4 undershoots).', 'En iyi %8 civarında; %1\'de kesin değer 69.7 yıl (72 fazla verir), %30\'da 2.64 (72/30 = 2.4 eksik verir).'),
    bias: L('Over for low rates, under for high rates; 69.3 is right for continuous compounding.', 'Düşük oranlarda fazla, yüksek oranlarda eksik; sürekli bileşikte 69.3 doğrudur.'),
    make: (r) => { const pct = r.int(1, 30); return { shortcut: 'r72', prompt: L(`Years to double at ${pct}% a year (annual compounding)?`, `Yıllık %${pct} ile ikiye katlanma süresi kaç yıl (yıllık bileşik)?`), approx: 72 / pct, exact: Math.log(2) / Math.log(1 + pct / 100), approxTex: `\\frac{72}{${pct}}`, exactTex: `\\frac{\\ln 2}{\\ln(1.${String(pct).padStart(2, '0')})}`, dp: 3 }; },
  },
  {
    id: 'volscale', group: 'finance', name: L('Volatility scaling by √t', '√t ile volatilite ölçekleme'),
    tex: '\\sigma_{T} \\approx \\sigma_{\\text{annual}}\\sqrt{T}',
    range: L('Exact only for independent returns with constant variance; autocorrelation and fat tails break it.', 'Yalnızca sabit varyanslı bağımsız getirilerde kesin; otokorelasyon ve kalın kuyruklar bozar.'),
    bias: L('The rounded roots: $1/16$ for 1 day is slightly under ($\\sqrt{1/252} = 0.0630$), $1/7$ for a week slightly over ($0.1409$).', 'Yuvarlanmış kökler: 1 gün için $1/16$ biraz eksik ($\\sqrt{1/252} = 0.0630$), bir hafta için $1/7$ biraz fazla ($0.1409$).'),
    make: (r) => { const s = r.int(10, 60), d = pick(r, [1, 5, 10, 21, 63]); const approxRoot = d === 1 ? 1 / 16 : d === 5 ? 1 / 7 : d === 10 ? 0.2 : d === 21 ? 0.29 : 0.5; return { shortcut: 'volscale', prompt: L(`Annual vol ${s}%. One-sigma move over ${d} trading day${d > 1 ? 's' : ''} (252 a year), in %?`, `Yıllık vol %${s}. ${d} işlem günündeki (yılda 252) bir sigma hareket, % olarak?`), approx: s * approxRoot, exact: s * Math.sqrt(d / 252), approxTex: `${s}\\times ${d === 1 ? '\\tfrac{1}{16}' : d === 5 ? '\\tfrac{1}{7}' : approxRoot}`, exactTex: `${s}\\sqrt{${d}/252}`, dp: 3 }; },
  },
  {
    id: 'atm', group: 'finance', name: L('ATM option ≈ 0.4 σ√T S', 'ATM opsiyon ≈ 0.4 σ√T S'),
    tex: 'C_{\\text{ATM}} \\approx 0.4\\,\\sigma\\sqrt{T}\\,S',
    range: L('Zero rates and dividends, at-the-money forward, short to medium $\\sigma\\sqrt T$; worse as $\\sigma\\sqrt T$ grows.', 'Sıfır faiz ve temettü, forward\'da ATM, kısa-orta $\\sigma\\sqrt T$; $\\sigma\\sqrt T$ büyüdükçe kötüleşir.'),
    bias: L('Slightly over ($0.4 > 1/\\sqrt{2\\pi} = 0.3989$) for small $\\sigma\\sqrt T$; under for large.', 'Küçük $\\sigma\\sqrt T$\'de biraz fazla ($0.4 > 1/\\sqrt{2\\pi} = 0.3989$); büyükte eksik.'),
    make: (r) => { const S = pick(r, [50, 100, 200, 1000]), sig = r.int(10, 80) / 100, T = pick(r, [1 / 12, 0.25, 0.5, 1]); const ex = bsm({ S, K: S, T, r: 0, q: 0, sigma: sig, type: 'call' }).price; return { shortcut: 'atm', prompt: L(`ATM call, S = K = ${S}, σ = ${Math.round(sig * 100)}%, T = ${f(T, 3)} y, no rates. Premium?`, `ATM call, S = K = ${S}, σ = %${Math.round(sig * 100)}, T = ${f(T, 3)} yıl, faiz yok. Prim?`), approx: 0.4 * sig * Math.sqrt(T) * S, exact: ex, approxTex: `0.4\\cdot${sig}\\cdot\\sqrt{${f(T, 3)}}\\cdot${S}`, exactTex: `\\text{Black–Scholes}`, dp: 4 }; },
  },
  {
    id: 'durpnl', group: 'finance', name: L('Duration P&L (zero-coupon bond)', 'Süre (duration) K/Z (sıfır kuponlu tahvil)'),
    tex: '\\Delta P \\approx -D_{\\text{mod}}\\,P\\,\\Delta y',
    range: L('Good for small yield moves; convexity makes it wrong by about $\\tfrac12 C P \\Delta y^2$.', 'Küçük getiri hareketlerinde iyi; konveksite yüzünden yaklaşık $\\tfrac12 C P \\Delta y^2$ kadar yanlış.'),
    bias: L('Understates gains and overstates losses (price–yield curve is convex).', 'Kazançları eksik, kayıpları fazla gösterir (fiyat–getiri eğrisi dışbükey).'),
    make: (r) => { const T = r.int(2, 30), y = r.int(2, 12) / 100, dy = pick(r, [-200, -100, -50, -25, 25, 50, 100, 200]) / 10000; const P = 100 / (1 + y) ** T; const D = T / (1 + y); return { shortcut: 'durpnl', prompt: L(`Zero-coupon, ${T} years, yield ${Math.round(y * 100)}% (annual). Yield moves ${dy > 0 ? '+' : ''}${Math.round(dy * 10000)} bp. Price change per 100 nominal?`, `Sıfır kuponlu, ${T} yıl, getiri %${Math.round(y * 100)} (yıllık). Getiri ${dy > 0 ? '+' : ''}${Math.round(dy * 10000)} bp. 100 nominal başına fiyat değişimi?`), approx: -D * P * dy, exact: 100 / (1 + y + dy) ** T - P, approxTex: `-\\frac{${T}}{1+${y}}\\cdot${f(P, 3)}\\cdot(${dy})`, exactTex: `\\frac{100}{(1+${f(y + dy, 4)})^{${T}}} - ${f(P, 3)}`, dp: 4 }; },
  },
  {
    id: 'fwd', group: 'finance', name: L('FX forward by rate differential', 'Faiz farkıyla FX forward'),
    tex: 'F \\approx S\\,(1 + (r_d - r_f)\\,t)',
    range: L('Fine for short tenors and small rates; with TRY-size rates the cross term $r_f t$ matters.', 'Kısa vadeler ve küçük faizlerde yeterli; TL büyüklüğündeki faizlerde $r_f t$ çapraz terimi önemli.'),
    bias: L('With $r_d > r_f$ it overstates the forward (it ignores the division by $1 + r_f t$).', '$r_d > r_f$ iken forward\'ı fazla gösterir ($1 + r_f t$ ile bölmeyi yok sayar).'),
    make: (r) => { const S = +(r.next() * 20 + 30).toFixed(2), rd = r.int(20, 50) / 100, rf = r.int(1, 6) / 100, t = pick(r, [1 / 12, 0.25, 0.5, 1]); return { shortcut: 'fwd', prompt: L(`Spot ${S}, domestic rate ${Math.round(rd * 100)}%, foreign ${Math.round(rf * 100)}%, simple, ${f(t, 3)} y. Forward?`, `Spot ${S}, yerel faiz %${Math.round(rd * 100)}, yabancı %${Math.round(rf * 100)}, basit, ${f(t, 3)} yıl. Forward?`), approx: S * (1 + (rd - rf) * t), exact: (S * (1 + rd * t)) / (1 + rf * t), approxTex: `${S}(1 + (${rd} - ${rf})\\cdot${f(t, 3)})`, exactTex: `${S}\\frac{1 + ${rd}\\cdot${f(t, 3)}}{1 + ${rf}\\cdot${f(t, 3)}}`, dp: 4 }; },
  },
  {
    id: 'deltagamma', group: 'finance', name: L('Delta–gamma P&L', 'Delta–gamma K/Z'),
    tex: '\\Delta V \\approx \\Delta\\,\\delta S + \\tfrac12\\Gamma\\,\\delta S^2',
    range: L('Good for moves up to about one daily sigma; misses vega and theta.', 'Yaklaşık bir günlük sigmaya kadar hareketlerde iyi; vega ve theta\'yı kaçırır.'),
    bias: L('Error is third order in $\\delta S$; for big moves it can go either way.', 'Hata $\\delta S$\'de üçüncü derecedendir; büyük hareketlerde iki yöne de gidebilir.'),
    make: (r) => { const S = 100, K = pick(r, [90, 100, 110]), sig = r.int(15, 50) / 100, T = pick(r, [0.25, 0.5, 1]), dS = pick(r, [-8, -4, -2, 2, 4, 8]); const g0 = bsm({ S, K, T, r: 0, q: 0, sigma: sig, type: 'call' }), g1 = bsm({ S: S + dS, K, T, r: 0, q: 0, sigma: sig, type: 'call' }); return { shortcut: 'deltagamma', prompt: L(`Call K = ${K}, S = 100, σ = ${Math.round(sig * 100)}%, T = ${T} y, no rates (Δ = ${f(g0.delta, 3)}, Γ = ${f(g0.gamma, 4)}). S moves ${dS > 0 ? '+' : ''}${dS}. Option P&L?`, `Call K = ${K}, S = 100, σ = %${Math.round(sig * 100)}, T = ${T} yıl, faiz yok (Δ = ${f(g0.delta, 3)}, Γ = ${f(g0.gamma, 4)}). S ${dS > 0 ? '+' : ''}${dS} hareket ediyor. Opsiyon K/Z?`), approx: g0.delta * dS + 0.5 * g0.gamma * dS * dS, exact: g1.price - g0.price, approxTex: `${f(g0.delta, 3)}\\cdot(${dS}) + \\tfrac12\\cdot${f(g0.gamma, 4)}\\cdot(${dS})^2`, exactTex: `C(S+\\delta S) - C(S)`, dp: 4 }; },
  },
];
export const SHORTCUT_BY_ID: Record<string, Shortcut> = Object.fromEntries(SHORTCUTS.map((s) => [s.id, s]));

export function estItem(id: string, seed: number): EstItem { return SHORTCUT_BY_ID[id].make(new Rng(seed)); }
export function errors(it: { approx: number; exact: number }) {
  const abs = it.approx - it.exact;
  return { abs, rel: it.exact !== 0 ? abs / Math.abs(it.exact) : NaN };
}
/** A user's estimate scores against the exact value with a relative tolerance. */
export function withinTol(guess: number, exact: number, tol: number): boolean {
  if (!Number.isFinite(guess)) return false;
  if (exact === 0) return Math.abs(guess) <= tol;
  return Math.abs(guess - exact) / Math.abs(exact) <= tol;
}
/** "Which shortcut fits?" — the item's own shortcut plus three others from any group. */
export function shortcutChoices(id: string, seed: number): string[] {
  const r = new Rng(seed);
  const others = SHORTCUTS.map((s) => s.id).filter((x) => x !== id);
  for (let i = others.length - 1; i > 0; i--) { const j = r.int(0, i); [others[i], others[j]] = [others[j], others[i]]; }
  const opts = [id, ...others.slice(0, 3)];
  for (let i = opts.length - 1; i > 0; i--) { const j = r.int(0, i); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return opts;
}
