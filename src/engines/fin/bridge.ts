/**
 * Excel and Python bridge. Each entry renders the equation, a numeric substitution, an Excel formula
 * and a Python expression for the SAME inputs. Tests evaluate the Excel and Python strings with the
 * app's safe parser and compare them with the internal engine, so the snippets cannot drift.
 *
 * Locale note: Turkish-locale Excel uses ';' between arguments and ',' as the decimal mark; function
 * names can also be localised. The "TR" rendering only changes separators — check function names in your Excel.
 */
import { L } from '../../i18n/core';

export interface BridgeOut { tex: string; excel: string; python: string; value: number; mental?: L }
const n = (x: number) => (Number.isInteger(x) ? String(x) : String(+x.toPrecision(12)));

export const bridges = {
  annualSimple: (R: number, d: number, B: number): BridgeOut => ({ tex: `${n(R)}\\times\\frac{${n(B)}}{${n(d)}}`, excel: `=${n(R)}*${n(B)}/${n(d)}`, python: `${n(R)} * ${n(B)} / ${n(d)}`, value: (R * B) / d, mental: L('Scale the period return by days-per-year.', 'Dönem getirisini yıldaki gün oranıyla ölçekleyin.') }),
  annualEffective: (R: number, d: number, B: number): BridgeOut => ({ tex: `(1+${n(R)})^{${n(B)}/${n(d)}}-1`, excel: `=(1+${n(R)})^(${n(B)}/${n(d)})-1`, python: `(1 + ${n(R)}) ** (${n(B)} / ${n(d)}) - 1`, value: Math.pow(1 + R, B / d) - 1, mental: L('≈ simple + (simple²)/2 for small rates.', 'Küçük oranlarda ≈ basit + (basit²)/2.') }),
  annualContinuous: (R: number, d: number, B: number): BridgeOut => ({ tex: `\\frac{${n(B)}}{${n(d)}}\\ln(1+${n(R)})`, excel: `=${n(B)}/${n(d)}*LN(1+${n(R)})`, python: `${n(B)} / ${n(d)} * math.log(1 + ${n(R)})`, value: (B / d) * Math.log1p(R), mental: L('ln(1+R) ≈ R − R²/2.', 'ln(1+R) ≈ R − R²/2.') }),
  annualDaily: (R: number, d: number, B: number): BridgeOut => ({ tex: `${n(B)}\\left[(1+${n(R)})^{1/${n(d)}}-1\\right]`, excel: `=${n(B)}*((1+${n(R)})^(1/${n(d)})-1)`, python: `${n(B)} * ((1 + ${n(R)}) ** (1 / ${n(d)}) - 1)`, value: B * (Math.pow(1 + R, 1 / d) - 1) }),
  cipForward: (S: number, rq: number, rb: number, d: number, Bq: number, Bb: number): BridgeOut => ({ tex: `${n(S)}\\cdot\\frac{1+${n(rq)}\\cdot ${n(d)}/${n(Bq)}}{1+${n(rb)}\\cdot ${n(d)}/${n(Bb)}}`, excel: `=${n(S)}*(1+${n(rq)}*${n(d)}/${n(Bq)})/(1+${n(rb)}*${n(d)}/${n(Bb)})`, python: `${n(S)} * (1 + ${n(rq)} * ${n(d)} / ${n(Bq)}) / (1 + ${n(rb)} * ${n(d)} / ${n(Bb)})`, value: (S * (1 + (rq * d) / Bq)) / (1 + (rb * d) / Bb), mental: L('Forward ≈ spot × (1 + rate differential × T).', 'Forward ≈ spot × (1 + faiz farkı × T).') }),
  impliedQuoteYield: (S: number, F: number, rb: number, d: number, Bq: number, Bb: number): BridgeOut => ({ tex: `\\left[\\frac{${n(F)}}{${n(S)}}\\left(1+${n(rb)}\\cdot\\frac{${n(d)}}{${n(Bb)}}\\right)-1\\right]\\frac{${n(Bq)}}{${n(d)}}`, excel: `=((${n(F)}/${n(S)})*(1+${n(rb)}*${n(d)}/${n(Bb)})-1)*${n(Bq)}/${n(d)}`, python: `((${n(F)} / ${n(S)}) * (1 + ${n(rb)} * ${n(d)} / ${n(Bb)}) - 1) * ${n(Bq)} / ${n(d)}`, value: ((F / S) * (1 + (rb * d) / Bb) - 1) * (Bq / d) }),
  basisYieldEffective: (S: number, F: number, d: number, B: number): BridgeOut => ({ tex: `\\left(1+\\frac{${n(F)}-${n(S)}}{${n(S)}}\\right)^{${n(B)}/${n(d)}}-1`, excel: `=((1+(${n(F)}-${n(S)})/${n(S)})^(${n(B)}/${n(d)}))-1`, python: `(1 + (${n(F)} - ${n(S)}) / ${n(S)}) ** (${n(B)} / ${n(d)}) - 1`, value: Math.pow(F / S, B / d) - 1 }),
  futuresFair: (S: number, pvD: number, r: number, d: number, B: number): BridgeOut => ({ tex: `(${n(S)}-${n(pvD)})\\left(1+${n(r)}\\cdot\\frac{${n(d)}}{${n(B)}}\\right)`, excel: `=(${n(S)}-${n(pvD)})*(1+${n(r)}*${n(d)}/${n(B)})`, python: `(${n(S)} - ${n(pvD)}) * (1 + ${n(r)} * ${n(d)} / ${n(B)})`, value: (S - pvD) * (1 + (r * d) / B) }),
  bsmCall: (S: number, K: number, T: number, r: number, q: number, s: number): BridgeOut => {
    const d1 = `(LN(${n(S)}/${n(K)})+(${n(r)}-${n(q)}+${n(s)}^2/2)*${n(T)})/(${n(s)}*SQRT(${n(T)}))`;
    const d1p = `(math.log(${n(S)} / ${n(K)}) + (${n(r)} - ${n(q)} + ${n(s)} ** 2 / 2) * ${n(T)}) / (${n(s)} * math.sqrt(${n(T)}))`;
    const sq = s * Math.sqrt(T);
    const dd1 = (Math.log(S / K) + (r - q + (s * s) / 2) * T) / sq;
    const Nf = (x: number) => 0.5 * erfc(-x / Math.SQRT2);
    return {
      tex: `${n(S)}e^{-${n(q)}\\cdot ${n(T)}}N(d_1)-${n(K)}e^{-${n(r)}\\cdot ${n(T)}}N(d_2)`,
      excel: `=${n(S)}*EXP(-${n(q)}*${n(T)})*NORM.S.DIST(${d1},TRUE)-${n(K)}*EXP(-${n(r)}*${n(T)})*NORM.S.DIST(${d1}-${n(s)}*SQRT(${n(T)}),TRUE)`,
      python: `${n(S)} * math.exp(-${n(q)} * ${n(T)}) * norm.cdf(${d1p}) - ${n(K)} * math.exp(-${n(r)} * ${n(T)}) * norm.cdf(${d1p} - ${n(s)} * math.sqrt(${n(T)}))`,
      value: S * Math.exp(-q * T) * Nf(dd1) - K * Math.exp(-r * T) * Nf(dd1 - sq),
      mental: L('ATM: call ≈ 0.4·S·σ·√T.', 'ATM: alım ≈ 0,4·S·σ·√T.'),
    };
  },
  parametricVaR: (value: number, sigmaDaily: number, z: number, days: number): BridgeOut => ({ tex: `${n(z)}\\cdot ${n(sigmaDaily)}\\cdot\\sqrt{${n(days)}}\\cdot ${n(value)}`, excel: `=${n(z)}*${n(sigmaDaily)}*SQRT(${n(days)})*${n(value)}`, python: `${n(z)} * ${n(sigmaDaily)} * math.sqrt(${n(days)}) * ${n(value)}`, value: z * sigmaDaily * Math.sqrt(days) * value }),
  portfolioVol2: (w1: number, s1: number, w2: number, s2: number, rho: number): BridgeOut => ({ tex: `\\sqrt{${n(w1)}^2${n(s1)}^2+${n(w2)}^2${n(s2)}^2+2\\cdot${n(w1)}\\cdot${n(w2)}\\cdot${n(rho)}\\cdot${n(s1)}\\cdot${n(s2)}}`, excel: `=SQRT(${n(w1)}^2*${n(s1)}^2+${n(w2)}^2*${n(s2)}^2+2*${n(w1)}*${n(w2)}*${n(rho)}*${n(s1)}*${n(s2)})`, python: `math.sqrt(${n(w1)} ** 2 * ${n(s1)} ** 2 + ${n(w2)} ** 2 * ${n(s2)} ** 2 + 2 * ${n(w1)} * ${n(w2)} * ${n(rho)} * ${n(s1)} * ${n(s2)})`, value: Math.sqrt(w1 * w1 * s1 * s1 + w2 * w2 * s2 * s2 + 2 * w1 * w2 * rho * s1 * s2) }),
  kelly: (p: number, b: number): BridgeOut => ({ tex: `\\frac{${n(b)}\\cdot${n(p)}-(1-${n(p)})}{${n(b)}}`, excel: `=(${n(b)}*${n(p)}-(1-${n(p)}))/${n(b)}`, python: `(${n(b)} * ${n(p)} - (1 - ${n(p)})) / ${n(b)}`, value: (b * p - (1 - p)) / b, mental: L('Edge ÷ odds.', 'Avantaj ÷ oran.') }),
};

/** Turkish-locale rendering: decimal comma, ';' argument separator (function names unchanged). */
export function excelTR(f: string): string {
  return f.replace(/(\d)\.(\d)/g, '$1§$2').replace(/,/g, ';').replace(/§/g, ',');
}

/** Converts bridge Excel / Python text into the app's expression language (used by tests and the "verify" button). */
export function excelToExpr(f: string): string {
  return f.replace(/^=/, '').replace(/NORM\.S\.DIST\(/g, 'N(').replace(/,TRUE\)/g, ')').replace(/\bLN\(/g, 'ln(').replace(/\bEXP\(/g, 'exp(').replace(/\bSQRT\(/g, 'sqrt(');
}
export function pythonToExpr(f: string): string {
  return f.replace(/\*\*/g, '^').replace(/math\.log\(/g, 'ln(').replace(/math\.exp\(/g, 'exp(').replace(/math\.sqrt\(/g, 'sqrt(').replace(/norm\.cdf\(/g, 'N(');
}

function erfc(x: number): number {
  // Numerical Recipes erfc (fractional error < 1.2e-7) — used only for the bridge reference value.
  const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
