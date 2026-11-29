/** Advanced-mathematics practice generators (exact where a closed form exists). */
import { Fraction } from '../../core/fraction';
import { normCdf } from '../../core/expr';
import { L, Lf } from '../../i18n/core';
import type { Generator, Method } from '../math/types';

const M = (title: L, ...steps: L[]): Method => ({ title, steps });
const F = (n: number) => new Fraction(BigInt(n));

function polyStr(c: number[]): string {
  // c[i] = coefficient of x^i
  const terms: string[] = [];
  for (let i = c.length - 1; i >= 0; i--) {
    if (!c[i]) continue;
    const a = Math.abs(c[i]);
    const coef = a === 1 && i > 0 ? '' : String(a);
    const x = i === 0 ? '' : i === 1 ? 'x' : `x^${i}`;
    terms.push(`${c[i] < 0 ? '− ' : terms.length ? '+ ' : ''}${coef}${x}`);
  }
  return terms.join(' ') || '0';
}

export const derivative: Generator = {
  id: 'derivative', category: 'advanced', name: L('Derivatives (power rule)', 'Türevler (kuvvet kuralı)'), minLevel: 1,
  make(rng, level) {
    const deg = level >= 17 ? 6 : level >= 13 ? 5 : Math.min(4, 1 + Math.ceil(level / 3));
    const c = Array.from({ length: deg + 1 }, () => (level >= 11 ? rng.int(-9, 9) : rng.int(-6, 6)));
    if (!c[deg]) c[deg] = 2;
    const a = rng.int(-3, 3);
    let v = 0;
    const dc = c.map((ci, i) => ci * i).slice(1);
    dc.forEach((d, i) => (v += d * a ** i));
    return {
      prompt: Lf('f(x) = {0}.  f′({1}) = ?', 'f(x) = {0}.  f′({1}) = ?', polyStr(c), a),
      exact: F(v), value: v, answerText: Lf('{0}', '{0}', v), unit: 'plain', tolerance: { kind: 'exact' }, nature: 'exact',
      fastest: M(L('Power rule term by term', 'Terim terim kuvvet kuralı'), L('d/dx xⁿ = n·xⁿ⁻¹', 'd/dx xⁿ = n·xⁿ⁻¹'), Lf('f′(x) = {0}', 'f′(x) = {0}', polyStr(dc)), Lf('f′({0}) = {1}', 'f′({0}) = {1}', a, v)),
      alternatives: [], targetMs: 15000 + Math.max(0, deg - 4) * 6000 + (level >= 11 ? 3000 : 0),
    };
  },
};

export const integral: Generator = {
  id: 'integral', category: 'advanced', name: L('Definite integrals (polynomials)', 'Belirli integraller (polinomlar)'), minLevel: 2,
  make(rng, level) {
    const deg = level >= 15 ? 4 : Math.min(3, 1 + Math.floor(level / 4));
    const c = Array.from({ length: deg + 1 }, () => rng.int(-5, 6));
    if (!c[deg]) c[deg] = 3;
    const a = rng.int(-2, 1);
    const b = a + rng.int(1, level >= 11 ? 4 : 3);
    let v = new Fraction(0n);
    c.forEach((ci, i) => (v = v.add(new Fraction(BigInt(ci), BigInt(i + 1)).mul(new Fraction(BigInt(b) ** BigInt(i + 1) - BigInt(a) ** BigInt(i + 1))))));
    return {
      prompt: Lf('∫ from {0} to {1} of ({2}) dx', '∫ {0}’dan {1}’e ({2}) dx', a, b, polyStr(c)),
      exact: v, value: v.toNumber(), answerText: Lf('{0}', '{0}', v.isInteger() ? v.toString() : `${v.toString()} ≈ ${v.toNumber().toFixed(4)}`), unit: 'plain', tolerance: { kind: 'exact' }, nature: 'exact', decimalFallback: 0.0005,
      fastest: M(L('Antiderivative, then F(b) − F(a)', 'İlkel fonksiyon, sonra F(b) − F(a)'), L('∫ xⁿ dx = xⁿ⁺¹/(n+1)', '∫ xⁿ dx = xⁿ⁺¹/(n+1)'), Lf('Result = {0}', 'Sonuç = {0}', v.toString())),
      alternatives: [], targetMs: 30000 + (deg > 3 ? 12000 : 0) + (level >= 11 ? 5000 : 0), inputHint: L('Fraction or decimal', 'Kesir veya ondalık'),
    };
  },
};

export const det: Generator = {
  id: 'det', category: 'advanced', name: L('Determinants', 'Determinantlar'), minLevel: 1,
  make(rng, level) {
    if (level < 5) {
      const [a, b, c, d] = Array.from({ length: 4 }, () => rng.int(-9, 9));
      const v = a * d - b * c;
      return { prompt: Lf('det [[{0}, {1}], [{2}, {3}]]', 'det [[{0}, {1}], [{2}, {3}]]', a, b, c, d), exact: F(v), value: v, answerText: Lf('{0}', '{0}', v), unit: 'plain', tolerance: { kind: 'exact' }, nature: 'exact', fastest: M(L('ad − bc', 'ad − bc'), Lf('{0}·{1} − {2}·{3} = {4}', '{0}·{1} − {2}·{3} = {4}', a, d, b, c, v)), alternatives: [M(L('Geometric meaning', 'Geometrik anlam'), L('Signed area scaling factor of the linear map.', 'Doğrusal dönüşümün işaretli alan ölçek çarpanı.'))], targetMs: 8000 };
    }
    const m = Array.from({ length: 9 }, () => (level >= 11 ? rng.int(level >= 16 ? -15 : -9, level >= 16 ? 15 : 9) : rng.int(-5, 5)));
    const v = m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
    return { prompt: Lf('det [[{0},{1},{2}],[{3},{4},{5}],[{6},{7},{8}]]', 'det [[{0},{1},{2}],[{3},{4},{5}],[{6},{7},{8}]]', ...m), exact: F(v), value: v, answerText: Lf('{0}', '{0}', v), unit: 'plain', tolerance: { kind: 'exact' }, nature: 'exact', fastest: M(L('Cofactor expansion along row 1', '1. satır boyunca kofaktör açılımı'), Lf('{0}·({1}) − {2}·({3}) + {4}·({5}) = {6}', '{0}·({1}) − {2}·({3}) + {4}·({5}) = {6}', m[0], m[4] * m[8] - m[5] * m[7], m[1], m[3] * m[8] - m[5] * m[6], m[2], m[3] * m[7] - m[4] * m[6], v)), alternatives: [], targetMs: 30000 };
  },
};

export const zscore: Generator = {
  id: 'zscore', category: 'advanced', name: L('Normal distribution probabilities', 'Normal dağılım olasılıkları'), minLevel: 2,
  make(rng) {
    const mu = rng.pick([0, 50, 100, 1000]);
    const sd = rng.pick([1, 5, 10, 15, 20]);
    const z = rng.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 1.96, 2.33, 1.645]);
    const x = mu + z * sd;
    const v = normCdf(z);
    return {
      prompt: Lf('X ~ N({0}, {1}²). P(X < {2}) to 3 dp?', 'X ~ N({0}, {1}²). P(X < {2}) (3 ondalık)?', mu, sd, +x.toFixed(3)),
      exact: null, value: v, answerText: Lf('{0}', '{0}', +v.toFixed(4)), unit: 'plain', tolerance: { kind: 'abs', value: 0.006 }, nature: 'approximation',
      fastest: M(L('Standardise, then use anchors', 'Standartlaştırın, sonra referans değerleri kullanın'), Lf('z = ({0} − {1})/{2} = {3}', 'z = ({0} − {1})/{2} = {3}', +x.toFixed(3), mu, sd, z), L('Anchors: Φ(0.5)≈.691, Φ(1)≈.841, Φ(1.5)≈.933, Φ(1.645)≈.95, Φ(1.96)≈.975, Φ(2)≈.977, Φ(2.33)≈.99; Φ(−z)=1−Φ(z)', 'Referanslar: Φ(0,5)≈,691, Φ(1)≈,841, Φ(1,5)≈,933, Φ(1,645)≈,95, Φ(1,96)≈,975, Φ(2)≈,977, Φ(2,33)≈,99; Φ(−z)=1−Φ(z)')),
      alternatives: [M(L('No closed form', 'Kapalı formu yok'), L('Φ has no elementary closed form: exact values require numerical methods (here: a rational erfc approximation).', 'Φ’nin temel kapalı formu yoktur: kesin değerler sayısal yöntem gerektirir (burada: rasyonel erfc yaklaşımı).'))],
      targetMs: 12000, inputHint: L('±0.006 accepted', '±0,006 kabul edilir'),
    };
  },
};

export const volScale: Generator = {
  id: 'volScale', category: 'advanced', name: L('√T volatility scaling', '√T volatilite ölçekleme'), minLevel: 2,
  make(rng) {
    const annual = rng.pick([16, 20, 25, 32, 40, 48, 64]);
    const kind = rng.pick(['daily', 'weekly', 'monthly'] as const);
    const n = { daily: 252, weekly: 52, monthly: 12 }[kind];
    const v = annual / Math.sqrt(n);
    return {
      prompt: Lf('Annual vol {0}%. {1} vol in % (±2%)?', 'Yıllık vol %{0}. {1} vol % (±%2)?', annual, kind === 'daily' ? L('Daily (252 days)', 'Günlük (252 gün)') : kind === 'weekly' ? L('Weekly (52)', 'Haftalık (52)') : L('Monthly (12)', 'Aylık (12)')),
      exact: null, value: v, answerText: Lf('{0}%', '%{0}', +v.toFixed(3)), unit: 'pct', tolerance: { kind: 'rel', value: 0.02 }, nature: 'approximation',
      fastest: M(L('Divide by √n', '√n’ye bölün'), L('√252 ≈ 15.87 (≈16), √52 ≈ 7.21, √12 ≈ 3.46', '√252 ≈ 15,87 (≈16), √52 ≈ 7,21, √12 ≈ 3,46'), Lf('{0} / √{1} ≈ {2}%', '{0} / √{1} ≈ %{2}', annual, n, +v.toFixed(2))),
      alternatives: [], targetMs: 8000,
    };
  },
};

export const ADV_GENERATORS: Generator[] = [derivative, integral, det, zscore, volScale];
