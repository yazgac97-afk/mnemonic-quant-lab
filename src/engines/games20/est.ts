/** Estimation — 20 levels. Every question states its tolerance; tolerances tighten and structures deepen. */
import type { Rng } from '../../core/rng';
import { L, Lf, fmtNum } from '../../i18n/core';
import { approx, M } from '../math/generators';
import type { Game20, LevelSpec, Q } from './types';

const P = (en: string, tr: string, ...a: (number | string | L)[]) => Lf(en, tr, ...a);
const n = (x: number, d = 3): L => ({ en: fmtNum(x, 'en', d), tr: fmtNum(x, 'tr', d) });
/** relative tolerance tol (e.g. 0.05 = ±5%) */
const est = (prompt: L, v: number, tol: number, how: L[], title: L, ms: number, variant: string): Q =>
  approx(Lf('{0} — {1}', '{0} — {1}', prompt, Lf('within ±{0}%', '±%{0} içinde', +(tol * 100).toFixed(2))), v, { kind: 'rel', value: tol }, M(title, ...how), [], ms, { variant });
const fact = (k: number) => { let x = 1; for (let i = 2; i <= k; i++) x *= i; return x; };
const C = (a: number, b: number) => { let x = 1; for (let i = 1; i <= b; i++) x = (x * (a - b + i)) / i; return Math.round(x); };

const LV: { spec: LevelSpec; make: (r: Rng) => Q }[] = [
  { spec: { changes: [L('Two-digit × two-digit, ±10%', 'İki basamaklı × iki basamaklı, ±%10'), L('Round both, multiply', 'İkisini yuvarla, çarp')] },
    make: (r) => { const a = r.int(11, 99), b = r.int(11, 99); return est(P('Estimate {0} × {1}', '{0} × {1} tahmin edin', a, b), a * b, 0.1, [P('≈ {0} × {1} = {2}', '≈ {0} × {1} = {2}', Math.round(a / 10) * 10, Math.round(b / 10) * 10, Math.round(a / 10) * Math.round(b / 10) * 100)], L('Round to tens', 'Onluğa yuvarla'), 5000, 'prod2'); } },
  { spec: { changes: [L('Sum of four three-digit numbers, ±5%', 'Dört üç basamaklı sayının toplamı, ±%5')] },
    make: (r) => { const xs = Array.from({ length: 4 }, () => r.int(101, 999)); return est(P('Estimate {0}', '{0} tahmin edin', xs.join(' + ')), xs.reduce((a, b) => a + b, 0), 0.05, [P('Round each to the nearest 50 and add', 'Her birini en yakın 50’ye yuvarla ve topla')], L('Front-end rounding', 'Baştan yuvarlama'), 6000, 'sum4'); } },
  { spec: { changes: [L('Four-digit ÷ two-digit, ±8%', 'Dört basamaklı ÷ iki basamaklı, ±%8')] },
    make: (r) => { const a = r.int(1100, 9900), b = r.int(12, 89); return est(P('Estimate {0} ÷ {1}', '{0} ÷ {1} tahmin edin', a, b), a / b, 0.08, [P('Compatible numbers: pick a nearby multiple of {0}', 'Uyumlu sayılar: {0}’ın yakın bir katını seç', b)], L('Compatible numbers', 'Uyumlu sayılar'), 7000, 'div'); } },
  { spec: { changes: [L('A fraction of a number (e.g. 7/12 of 4,830), ±5%', 'Bir sayının kesri (örn. 4.830’un 7/12’si), ±%5')] },
    make: (r) => { const d = r.pick([7, 9, 11, 12, 13, 15, 17]), k = r.int(1, d - 1), y = r.int(500, 9000); return est(P('Estimate {0}/{1} of {2}', '{2} sayısının {0}/{1}’ini tahmin edin', k, d, y), (k * y) / d, 0.05, [P('{0}/{1} ≈ {2}', '{0}/{1} ≈ {2}', k, d, n(k / d, 2)), P('× {0}', '× {0}', y)], L('Fraction as a decimal', 'Ondalık olarak kesir'), 8000, 'fraction-of'); } },
  { spec: { changes: [L('Awkward percentages (e.g. 17.5% of 2,345), ±3%', 'Garip yüzdeler (örn. 2.345’in %17,5’i), ±%3')] },
    make: (r) => { const p = r.int(31, 489) / 10, y = r.int(1000, 99000); return est(P('Estimate {0}% of {1}', '{1} sayısının %{0}’ini tahmin edin', p, y), (p * y) / 100, 0.03, [P('Build from 10%, 5%, 1%', '%10, %5, %1’den kur')], L('Benchmark percentages', 'Referans yüzdeler'), 8000, 'pct'); } },
  { spec: { changes: [L('Ratios of two large numbers, ±5%', 'İki büyük sayının oranı, ±%5')] },
    make: (r) => { const a = r.int(1000, 99000), b = r.int(1000, 99000); return est(P('Estimate {0} ÷ {1}', '{0} ÷ {1} tahmin edin', a, b), a / b, 0.05, [P('Keep two significant figures: {0} ÷ {1}', 'İki anlamlı rakam tut: {0} ÷ {1}', +a.toPrecision(2), +b.toPrecision(2))], L('Significant figures', 'Anlamlı rakamlar'), 9000, 'ratio'); } },
  { spec: { changes: [L('Three-digit × three-digit, ±4%', 'Üç basamaklı × üç basamaklı, ±%4')] },
    make: (r) => { const a = r.int(101, 999), b = r.int(101, 999); return est(P('Estimate {0} × {1}', '{0} × {1} tahmin edin', a, b), a * b, 0.04, [P('Round one up and one down to cancel errors', 'Hataları dengelemek için birini yukarı birini aşağı yuvarla')], L('Balanced rounding', 'Dengeli yuvarlama'), 10000, 'prod3'); } },
  { spec: { changes: [L('Square roots of 4–6 digit numbers, ±2%', '4–6 basamaklı sayıların karekökü, ±%2')] },
    make: (r) => { const x = r.int(1000, 900000); const a = Math.floor(Math.sqrt(x)); return est(P('Estimate √{0}', '√{0} tahmin edin', x), Math.sqrt(x), 0.02, [P('{0}² = {1}', '{0}² = {1}', a, a * a), P('√(a² + d) ≈ a + d/(2a) = {0}', '√(a² + d) ≈ a + d/(2a) = {0}', n(a + (x - a * a) / (2 * a), 2))], L('Bracket and interpolate', 'Sınırla ve ara değer bul'), 10000, 'sqrt'); } },
  { spec: { changes: [L('Compound growth factors (1 + g)ⁿ, ±3%', 'Bileşik büyüme çarpanları (1 + g)ⁿ, ±%3')] },
    make: (r) => { const g = r.int(2, 15), k = r.int(5, 25); return est(P('Estimate 1.{0}^{1} (growth of {2}% for {1} periods)', '1,{0}^{1} tahmin edin ({1} dönem %{2} büyüme)', String(g).padStart(2, '0'), k, g), (1 + g / 100) ** k, 0.03, [P('Rule of 72: doubling every {0} periods', '72 kuralı: her {0} dönemde ikiye katlanma', n(72 / g, 1)), P('Or e^(n·ln(1+g)) ≈ e^({0})', 'Ya da e^(n·ln(1+g)) ≈ e^({0})', n(k * Math.log(1 + g / 100), 3))], L('Doublings', 'İkiye katlanmalar'), 11000, 'compound'); } },
  { spec: { changes: [L('Exponentials e^x for x between 0.5 and 6, ±3%', '0,5–6 arası x için e^x, ±%3')] },
    make: (r) => { const x = r.int(5, 60) / 10; return est(P('Estimate e^{0}', 'e^{0} tahmin edin', x), Math.exp(x), 0.03, [P('e ≈ 2.718, e² ≈ 7.389, e³ ≈ 20.09; ln 2 ≈ 0.693, ln 10 ≈ 2.303', 'e ≈ 2,718, e² ≈ 7,389, e³ ≈ 20,09; ln 2 ≈ 0,693, ln 10 ≈ 2,303'), P('Split {0} into known pieces', '{0} değerini bilinen parçalara ayır', x)], L('Anchor exponents', 'Dayanak üsler'), 11000, 'exp'); } },
  { spec: { changes: [L('Natural logarithms of 2–6 digit numbers, ±1.5%', '2–6 basamaklı sayıların doğal logaritması, ±%1,5')] },
    make: (r) => { const x = r.int(12, 900) * 10 ** r.int(0, 3); return est(P('Estimate ln({0})', 'ln({0}) tahmin edin', x), Math.log(x), 0.015, [P('ln x = log₁₀ x × 2.303', 'ln x = log₁₀ x × 2,303'), P('log₁₀ {0} ≈ {1}', 'log₁₀ {0} ≈ {1}', x, n(Math.log10(x), 3))], L('Through log base 10', 'Log taban 10 üzerinden'), 12000, 'ln'); } },
  { spec: { changes: [L('Annualised return (CAGR) from a total return over several years, ±2%', 'Birkaç yıllık toplam getiriden yıllıklandırılmış getiri (CAGR), ±%2')] },
    make: (r) => { const tot = r.int(20, 400), y = r.int(3, 12); const v = ((1 + tot / 100) ** (1 / y) - 1) * 100; return est(P('An investment gains {0}% in total over {1} years. Annual compound rate, in percent?', 'Bir yatırım {1} yılda toplam %{0} kazanıyor. Yıllık bileşik oran, yüzde olarak?', tot, y), v, 0.02, [P('ln(1 + {0}) ÷ {1} ≈ {2}', 'ln(1 + {0}) ÷ {1} ≈ {2}', tot / 100, y, n(Math.log(1 + tot / 100) / y, 4)), P('e^that − 1', 'e^bu − 1')], L('Log, divide, exponentiate', 'Logaritma al, böl, üsle'), 15000, 'cagr'); } },
  { spec: { changes: [L('Expected value of a lottery with 3–4 outcomes, ±2%', '3–4 sonuçlu bir piyangonun beklenen değeri, ±%2')] },
    make: (r) => { const k = r.int(3, 4); const ps = Array.from({ length: k }, () => r.int(5, 40)); const s = ps.reduce((a, b) => a + b, 0); const pr = ps.map((x) => x / s); const pay = Array.from({ length: k }, () => r.int(-500, 3000)); let v = pr.reduce((a, p, i) => a + p * pay[i], 0);
      if (Math.abs(v) < 50) { pay[0] += 400; v = pr.reduce((a, p, i) => a + p * pay[i], 0); } const desc = pr.map((p, i) => `${+(p * 100).toFixed(1)}% → ${pay[i]}`).join('; '); return est(P('Outcomes (probability → payoff in TRY): {0}. Expected payoff?', 'Sonuçlar (olasılık → TRY getiri): {0}. Beklenen getiri?', desc), v, 0.02, [P('Σ p × payoff', 'Σ p × getiri')], L('Weighted sum', 'Ağırlıklı toplam'), 14000, 'ev'); } },
  { spec: { changes: [L('Products of three numbers with decimals, ±3%', 'Ondalıklı üç sayının çarpımı, ±%3')] },
    make: (r) => { const a = r.int(11, 99) / 10, b = r.int(101, 999), c = r.int(11, 99) / 100; return est(P('Estimate {0} × {1} × {2}', '{0} × {1} × {2} tahmin edin', a, b, c), a * b * c, 0.03, [P('Track the powers of ten separately', 'On’un kuvvetlerini ayrı izle')], L('Mantissa and exponent', 'Mantis ve üs'), 13000, 'prod-dec'); } },
  { spec: { changes: [L('Factorials 8!–16!, ±5%', 'Faktöriyeller 8!–16!, ±%5'), L('Stirling or anchoring on 10!', 'Stirling veya 10!’a dayanma')] },
    make: (r) => { const k = r.int(8, 16); return est(P('Estimate {0}!', '{0}! tahmin edin', k), fact(k), 0.05, [P('10! = 3,628,800', '10! = 3.628.800'), P('Stirling: √(2πn)(n/e)ⁿ', 'Stirling: √(2πn)(n/e)ⁿ')], L('Anchor and multiply', 'Dayan ve çarp'), 15000, 'factorial'); } },
  { spec: { changes: [L('Binomial coefficients C(n, k), ±5%', 'Binom katsayıları C(n, k), ±%5')] },
    make: (r) => { const a = r.int(20, 60), b = r.int(3, 6); return est(P('Estimate C({0}, {1})', 'C({0}, {1}) tahmin edin', a, b), C(a, b), 0.05, [P('≈ (n − (k−1)/2)^k ÷ k!', '≈ (n − (k−1)/2)^k ÷ k!')], L('Mid-point power', 'Orta nokta kuvveti'), 16000, 'binom'); } },
  { spec: { changes: [L('Multi-stage contract notional: contracts × multiplier × price, then converted, ±2%', 'Çok aşamalı kontrat nominali: kontrat × çarpan × fiyat, sonra çevrilmiş, ±%2')] },
    make: (r) => { const c = r.int(12, 480), mult = r.pick([10, 100, 1000]), px = r.int(1000, 99000) / 100, fx = r.int(3000, 4500) / 100; return est(P('{0} contracts, multiplier {1}, price {2} TRY. Notional in USD at USDTRY {3}?', '{0} kontrat, çarpan {1}, fiyat {2} TRY. USDTRY {3} ile USD cinsinden nominal?', c, mult, px, fx), (c * mult * px) / fx, 0.02, [P('{0} × {1} × {2} TRY', '{0} × {1} × {2} TRY', c, mult, px), P('÷ {0}', '÷ {0}', fx)], L('Chain, then convert', 'Zincirle, sonra çevir'), 18000, 'notional'); } },
  { spec: { changes: [L('Square roots of large non-squares, ±1%', 'Büyük kare olmayan sayıların karekökü, ±%1')] },
    make: (r) => { const x = r.int(1_000_000, 99_000_000); const a = Math.floor(Math.sqrt(x)); return est(P('Estimate √{0}', '√{0} tahmin edin', x), Math.sqrt(x), 0.01, [P('Pair digits from the right to size the root', 'Kökün büyüklüğü için rakamları sağdan çiftle'), P('≈ {0}', '≈ {0}', a)], L('Digit pairs + interpolation', 'Rakam çiftleri + ara değer'), 18000, 'sqrt-big'); } },
  { spec: { changes: [L('Present value of an annuity, ±1%', 'Bir rantın bugünkü değeri, ±%1')] },
    make: (r) => { const c = r.int(1, 20) * 1000, i = r.int(3, 40), k = r.int(3, 20); const v = (c * (1 - (1 + i / 100) ** -k)) / (i / 100); return est(P('{0} TRY paid at the end of each year for {1} years, discounted at {2}% a year (annual compounding). Present value?', '{1} yıl boyunca her yıl sonunda {0} TRY ödeniyor, yıllık %{2} ile iskonto (yıllık bileşik). Bugünkü değer?', c, k, i), v, 0.01, [P('PV = C × (1 − (1+i)^−n) / i', 'BD = C × (1 − (1+i)^−n) / i'), P('(1.{0})^−{1} ≈ {2}', '(1,{0})^−{1} ≈ {2}', String(i).padStart(2, '0'), k, n((1 + i / 100) ** -k, 4))], L('Annuity factor', 'Rant çarpanı'), 22000, 'annuity'); } },
  { spec: { changes: [L('Bond price from yield: several coupons, ±0.5%', 'Getiriden tahvil fiyatı: birkaç kupon, ±%0,5'), L('Combines discounting, compounding and summation', 'İskonto, bileşik ve toplamayı birleştirir')] },
    make: (r) => { const cp = r.int(2, 30), y = r.int(2, 35), k = r.int(2, 10); let v = 0; for (let t = 1; t <= k; t++) v += cp / (1 + y / 100) ** t; v += 100 / (1 + y / 100) ** k; return est(P('A {0}-year bond pays an annual coupon of {1}% on 100 face. Annual yield {2}%. Price per 100?', '{0} yıllık bir tahvil 100 nominal üzerinden yıllık %{1} kupon ödüyor. Yıllık getiri %{2}. 100 başına fiyat?', k, cp, y), v, 0.005, [P('Price = C × annuity factor + 100 × discount factor', 'Fiyat = C × rant çarpanı + 100 × iskonto çarpanı'), cp > y ? L('Coupon above yield → price above 100', 'Kupon getirinin üstünde → fiyat 100’ün üstünde') : cp < y ? L('Coupon below yield → price below 100', 'Kupon getirinin altında → fiyat 100’ün altında') : L('Coupon = yield → price 100', 'Kupon = getiri → fiyat 100')], L('Annuity + discounted face', 'Rant + iskonto edilmiş nominal'), 26000, 'bond'); } },
];

export const EST20: Game20 = {
  id: 'g20:est', version: '1', cat: 'math', category: 'advanced',
  name: L('Estimation', 'Tahmin'),
  desc: L('Approximate answers within a stated tolerance — from rounding to bond prices.', 'Belirtilen tolerans içinde yaklaşık cevaplar — yuvarlamadan tahvil fiyatlarına.'),
  dimensions: [L('Tolerance (±10% → ±0.5%)', 'Tolerans (±%10 → ±%0,5)'), L('Operation (sums, products, roots, exponentials, logs, discounting)', 'İşlem (toplam, çarpım, kök, üstel, logaritma, iskonto)'), L('Number of stages', 'Aşama sayısı')],
  levels: LV.map((x) => x.spec),
  make: (r, level) => LV[Math.max(1, Math.min(20, level)) - 1].make(r),
  guide: {
    overview: L('Give a number close enough to the exact value. The question shows how close is close enough.', 'Kesin değere yeterince yakın bir sayı verin. Ne kadar yakının yeterli olduğu soruda yazar.'),
    trains: [L('Fast approximation', 'Hızlı yaklaşık hesap'), L('Sense of magnitude', 'Büyüklük duygusu'), L('Known anchors (e, ln 2, 10!, rule of 72)', 'Bilinen dayanaklar (e, ln 2, 10!, 72 kuralı)')],
    objective: L('Answer within the stated relative tolerance.', 'Belirtilen göreli tolerans içinde cevaplayın.'),
    rules: [L('Scored as correct when |your answer − exact| ≤ tolerance × |exact|.', '|cevap − kesin| ≤ tolerans × |kesin| ise doğru sayılır.'), L('The exact value and the error are shown after each answer.', 'Her cevaptan sonra kesin değer ve hata gösterilir.')],
    steps: [L('Round to a convenient form.', 'Kullanışlı bir biçime yuvarlayın.'), L('Compute the rough value.', 'Kaba değeri hesaplayın.'), L('Correct for the direction of your rounding if the tolerance is tight.', 'Tolerans darsa yuvarlama yönünüzü düzeltin.')],
    scoring: [L('Correct/incorrect per question plus the size of your error, recorded per level.', 'Soru başına doğru/yanlış ve hatanın büyüklüğü, seviye başına kaydedilir.')],
    mistakes: [L('Rounding both factors the same way when the tolerance is tight.', 'Tolerans darken iki çarpanı da aynı yöne yuvarlamak.'), L('Losing a power of ten.', 'Bir on’un kuvvetini kaybetmek.')],
    techniques: [L('Balanced rounding (one up, one down).', 'Dengeli yuvarlama (biri yukarı, biri aşağı).'), L('Logs turn products and powers into sums.', 'Logaritmalar çarpım ve kuvvetleri toplamlara çevirir.')],
  },
};
