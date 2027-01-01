/**
 * MQL 2.0 question families (generator version 2). Same contract as v1: deterministic from
 * (rng, level), exact rational truth or an explicit tolerance, worked fastest method + an alternative,
 * prompts that state the unit and any convention.
 */
import { Fraction } from '../../core/fraction';
import type { Rng } from '../../core/rng';
import { L, Lf, fmtNum } from '../../i18n/core';
import { approx, exact, F, M, showFraction, tierOf } from './generators';
import type { Generator } from './types';
import { crissCross, decText, expand, FRACTION_FACTS, ROOT_ENDINGS, sqrtSteps } from '../../core/numfacts';

export const GENERATOR_VERSION: Record<string, string> = {};
const v2 = (g: Generator): Generator => ((GENERATOR_VERSION[g.id] = '2'), g);
const n = (x: number, d = 6) => ({ en: fmtNum(x, 'en', d), tr: fmtNum(x, 'tr', d) });
const fx = (x: number | Fraction) => F(typeof x === 'number' ? String(x) : x.toString());

// ------------------------------------------------------------------ arithmetic
const orderOps = v2({
  id: 'orderOps', category: 'arithmetic', name: L('Order of operations', 'İşlem önceliği'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const t = tierOf(lv, [4, 7, 12, 16]);
    const a = r.int(2, [20, 60, 150, 400, 900][t]), b = r.int(2, [9, 15, 25, 40, 75][t]), c = r.int(2, [9, 12, 19, 30, 49][t]);
    const e = r.int(2, [6, 9, 12, 19, 25][t]), q = r.int(2, [9, 15, 30, 45, 80][t]), d = e * q;
    const truth = a + b * c - q;
    const p = Lf('{0} + {1} × {2} − {3} ÷ {4}', '{0} + {1} × {2} − {3} ÷ {4}', a, b, c, d, e);
    return exact(p, F(truth),
      M(L('Multiply and divide first, then add/subtract left to right', 'Önce çarpma ve bölme, sonra soldan sağa toplama/çıkarma'), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', b, c, b * c), Lf('{0} ÷ {1} = {2}', '{0} ÷ {1} = {2}', d, e, q), Lf('{0} + {1} − {2} = {3}', '{0} + {1} − {2} = {3}', a, b * c, q, truth)),
      [M(L('Common mistake', 'Yaygın hata'), Lf('Left-to-right without precedence gives ({0}+{1})×{2}… — wrong.', 'Öncelik olmadan soldan sağa ({0}+{1})×{2}… verir — yanlış.', a, b, c))], 6000 + 1500 * t);
  },
});
const compensation = v2({
  id: 'compensation', category: 'shortcuts', name: L('Compensation (round and adjust)', 'Telafi (yuvarla ve düzelt)'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const t = tierOf(lv, [4, 7, 12, 16]);
    const base = [100, 1000, 1000, 10000, 10000][t] * r.int(1, [5, 9, 9, 9, 99][t]);
    const k = r.int(1, [3, 4, 9, 19, 49][t]), m = r.int(3, [9, 12, 25, 49, 99][t]);
    const x = base - k;
    const truth = x * m;
    return exact(Lf('{0} × {1}', '{0} × {1}', x, m), F(truth),
      M(L('Round up, multiply, subtract the overshoot', 'Yukarı yuvarla, çarp, fazlayı çıkar'), Lf('{0} = {1} − {2}', '{0} = {1} − {2}', x, base, k), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', base, m, base * m), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', k, m, k * m), Lf('{0} − {1} = {2}', '{0} − {1} = {2}', base * m, k * m, truth)),
      [M(L('Place-value split', 'Basamak ayırma'), Lf('Split {0} into hundreds/tens/units and add the partial products.', '{0} sayısını yüzler/onlar/birlere ayırıp kısmi çarpımları toplayın.', x))], 5000 + 2000 * t);
  },
});
const doubleHalve = v2({
  id: 'doubleHalve', category: 'shortcuts', name: L('Doubling and halving', 'İkiye katlama ve yarılama'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const t = tierOf(lv, [4, 7, 12, 16]);
    const a = 2 * r.int(4, [12, 24, 48, 120, 480][t]), b = 5 * (2 * r.int(1, [4, 9, 19, 49, 99][t]) + 1);
    const truth = a * b;
    return exact(Lf('{0} × {1}', '{0} × {1}', a, b), F(truth),
      M(L('Halve the even factor, double the one ending in 5', 'Çift çarpanı yarıla, 5 ile biteni ikiye katla'), Lf('{0} × {1} = {2} × {3}', '{0} × {1} = {2} × {3}', a, b, a / 2, b * 2), Lf('= {0}', '= {0}', truth)),
      [M(L('Why it works', 'Neden çalışır'), L('(a/2)·(2b) = a·b: the product is unchanged, but ×10 multiples are easy.', '(a/2)·(2b) = a·b: çarpım değişmez ama ×10 katları kolaydır.'))], 4500 + 1500 * t);
  },
});
const digitRemainder = v2({
  id: 'digitRemainder', category: 'shortcuts', name: L('Fast divisibility: remainder mod 9 / 3', 'Hızlı bölünebilme: mod 9 / 3 kalanı'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const t = tierOf(lv, [4, 7, 12, 16]);
    const N = r.int([100, 10000, 1000000, 100000000, 10000000000][t], [999, 99999, 9999999, 999999999, 99999999999][t]);
    const m = r.bool() ? 9 : 3;
    const ds = String(N).split('').reduce((a, c) => a + +c, 0);
    return exact(Lf('Remainder of {0} ÷ {1}', '{0} ÷ {1} işleminin kalanı', N, m), F(N % m),
      M(L('Digit-sum rule (10 ≡ 1 mod 9 and mod 3)', 'Rakam toplamı kuralı (10 ≡ 1, mod 9 ve mod 3)'), Lf('Digit sum = {0}', 'Rakam toplamı = {0}', ds), Lf('{0} mod {1} = {2}', '{0} mod {1} = {2}', ds, m, N % m)),
      [M(L('Casting out nines', 'Dokuzları atma'), L('Drop any 9s and digit groups summing to 9 before adding.', 'Toplamadan önce 9’ları ve toplamı 9 eden rakam gruplarını atın.'))], 5000 + 1500 * t);
  },
});

// ------------------------------------------------------------------ fractions
const fracOp = (id: string, name: L, op: '+' | '−' | '×' | '÷') => v2({
  id, category: 'fractions', name, minLevel: 1,
  make: (r: Rng, lv: number) => {
    const t = tierOf(lv, [4, 7, 12, 16]);
    const den = () => r.int(2, [9, 12, 20, 36, 60][t]);
    const a = F(r.int(1, 9)).div(F(den())), b = F(r.int(1, 9)).div(F(den()));
    const truth = op === '+' ? a.add(b) : op === '−' ? a.sub(b) : op === '×' ? a.mul(b) : a.div(b);
    const s = (f: Fraction) => f.toString();
    const how = op === '+' || op === '−'
      ? M(L('Common denominator, then reduce', 'Ortak payda, sonra sadeleştir'), Lf('{0} {1} {2}: bring to denominator lcm', '{0} {1} {2}: ekok paydaya getir', s(a), op, s(b)), Lf('= {0} (lowest terms)', '= {0} (en sade)', s(truth)))
      : op === '×' ? M(L('Cancel first, then multiply', 'Önce sadeleştir, sonra çarp'), Lf('{0} × {1}: cross-cancel common factors', '{0} × {1}: çapraz sadeleştirin', s(a), s(b)), Lf('= {0}', '= {0}', s(truth)))
        : M(L('Multiply by the reciprocal', 'Tersiyle çarp'), Lf('{0} ÷ {1} = {0} × {2}', '{0} ÷ {1} = {0} × {2}', s(a), s(b), s(F(1).div(b))), Lf('= {0}', '= {0}', s(truth)));
    return exact(Lf('{0} {1} {2} (answer as a/b in lowest terms)', '{0} {1} {2} (cevap en sade a/b)', s(a), op, s(b)), truth, how, [M(L('Check', 'Kontrol'), Lf('As decimals: ≈ {0}', 'Ondalık: ≈ {0}', +truth.toNumber().toFixed(4)))], 9000 + 3000 * t,
      truth.isInteger() ? {} : { requireLowestTerms: true, inputHint: L('Type a/b, e.g. 7/12', 'a/b yazın, örn. 7/12') });
  },
});
const fracAdd = fracOp('fracAdd', L('Fraction addition', 'Kesir toplama'), '+');
const fracSub = fracOp('fracSub', L('Fraction subtraction', 'Kesir çıkarma'), '−');
const fracMul = fracOp('fracMul', L('Fraction multiplication', 'Kesir çarpma'), '×');
const fracDiv = fracOp('fracDiv', L('Fraction division', 'Kesir bölme'), '÷');
const repeating = v2({
  id: 'repeating', category: 'fractions', name: L('Repeating decimals → fraction', 'Devirli ondalık → kesir'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const t = tierOf(lv, [5]);
    const len = t ? 2 : 1;
    let rep = r.int(1, 10 ** len - 2);
    if (len === 2 && rep % 11 === 0) rep += 1;
    const block = String(rep).padStart(len, '0');
    const truth = F(rep).div(F(10 ** len - 1));
    const shown = `0.${block.repeat(4)}…`;
    return exact(Lf('Write {0} as a fraction in lowest terms', '{0} sayısını en sade kesir olarak yazın', shown), truth,
      M(L('Repeating block over 9s', 'Tekrar eden blok / 9’lar'), Lf('Block “{0}” of length {1} → {0}/{2}', '{1} uzunluğunda “{0}” bloğu → {0}/{2}', block, len, 10 ** len - 1), Lf('Reduce: {0}', 'Sadeleştir: {0}', truth.toString())),
      [M(L('Algebra', 'Cebir'), Lf('x = 0.({0}); {1}x − x = {0} ⇒ x = {0}/{2}', 'x = 0.({0}); {1}x − x = {0} ⇒ x = {0}/{2}', block, 10 ** len, 10 ** len - 1))], 12000,
      truth.isInteger() ? {} : { requireLowestTerms: true, inputHint: L('Type a/b', 'a/b yazın') });
  },
});
const reciprocal = v2({
  id: 'reciprocal', category: 'fractions', name: L('Reciprocal estimation', 'Ters değer tahmini'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const d = r.pick(lv >= 11 ? [23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97] : [3, 6, 7, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 24, 27, 32, 48]);
    const k = r.int(1, Math.max(1, Math.min(d - 1, 3 + lv)));
    const v = k / d;
    return approx(Lf('{0}/{1} as a decimal, to 3 decimal places (±0.0005)', '{0}/{1} ondalık olarak, 3 basamak (±0.0005)', k, d), v, { kind: 'abs', value: 0.0005 },
      M(L('Anchor on known reciprocals', 'Bilinen terslere dayan'), Lf('1/{0} ≈ {1}', '1/{0} ≈ {1}', d, n(1 / d, 4)), Lf('× {0} ≈ {1}', '× {0} ≈ {1}', k, n(v, 4))),
      [M(L('Long division', 'Uzun bölme'), Lf('{0}0 ÷ {1}, carry the remainder for each digit', '{0}0 ÷ {1}, her basamakta kalanı taşıyın', k, d))], 9000);
  },
});

// ------------------------------------------------------------------ percentages
const markupDiscount = v2({
  id: 'markupDiscount', category: 'percent', name: L('Markup then discount', 'Önce zam sonra indirim'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const P = 10 * r.int(2, 40 + 10 * lv), up = 5 * r.int(1, 8), dn = 5 * r.int(1, 8);
    const truth = F(P).mul(F(100 + up)).mul(F(100 - dn)).div(F(10000));
    return exact(Lf('A price of {0} is raised {1}% and then cut {2}%. New price?', '{0} fiyat önce %{1} artırılıp sonra %{2} indiriliyor. Yeni fiyat?', P, up, dn), truth,
      M(L('Chain the multipliers', 'Çarpanları zincirleyin'), Lf('{0} × {1} × {2}', '{0} × {1} × {2}', P, n(1 + up / 100), n(1 - dn / 100)), Lf('= {0}', '= {0}', n(truth.toNumber()))),
      [M(L('Net-change shortcut', 'Net değişim kısayolu'), Lf('Net % = {0} − {1} − {0}×{1}/100 = {2}%', 'Net % = {0} − {1} − {0}×{1}/100 = %{2}', up, dn, n(up - dn - (up * dn) / 100, 3)))], 10000);
  },
});
const relAbs = v2({
  id: 'relAbs', category: 'percent', name: L('Relative vs absolute change', 'Göreli ve mutlak değişim'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const x = r.int(2, 30 + lv * 3), y = x + r.pick([-1, 1]) * r.int(1, Math.max(2, Math.floor(x / 2)));
    const truth = F(y - x).div(F(x)).mul(F(100));
    return approx(Lf('A rate moves from {0}% to {1}%. Relative change in percent (±0.01)?', 'Bir oran %{0}’dan %{1}’e çıkıyor/iniyor. Göreli değişim yüzde olarak (±0.01)?', x, y), truth.toNumber(), { kind: 'abs', value: 0.01 },
      M(L('Relative = change ÷ starting level', 'Göreli = değişim ÷ başlangıç'), Lf('Absolute change: {0} percentage points', 'Mutlak değişim: {0} yüzde puan', y - x), Lf('Relative: {0}/{1} = {2}%', 'Göreli: {0}/{1} = %{2}', y - x, x, n(truth.toNumber(), 3))),
      [M(L('Do not mix them up', 'Karıştırmayın'), Lf('{0} pp ≠ {1}%', '{0} yp ≠ %{1}', y - x, n(truth.toNumber(), 2)))], 9000, { unit: 'pct' });
  },
});

// ------------------------------------------------------------------ powers, roots, logs
const cubeRoot = v2({
  id: 'cubeRoot', category: 'advanced', name: L('Cube roots of perfect cubes', 'Tam küplerin küp kökü'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const k = r.int(2, 6 + 3 * lv);
    return exact(Lf('∛{0}', '∛{0}', k ** 3), F(k),
      M(L('Last digit + magnitude', 'Son rakam + büyüklük'), Lf('Cube of last digit ending {0} → root ends in {1}', 'Son rakamı {0} olan küp → kök {1} ile biter', (k ** 3) % 10, k % 10), Lf('Size bracket gives the leading digit: {0}', 'Büyüklük aralığı ilk rakamı verir: {0}', k)),
      [M(L('Known cubes', 'Bilinen küpler'), L('Memorise 1³…20³; endings 2↔8 and 3↔7 swap.', '1³…20³’ü ezberleyin; 2↔8 ve 3↔7 sonları yer değiştirir.'))], 6000);
  },
});
const expLaws = v2({
  id: 'expLaws', category: 'advanced', name: L('Exponent laws, fractional and negative powers', 'Üs kuralları, kesirli ve negatif kuvvetler'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const kind = r.int(0, lv < 3 ? 1 : 2);
    if (kind === 0) {
      const b = r.pick([2, 3, 5]), p = r.int(2, 6), q = r.int(1, 5), s = r.int(1, p + q - 1);
      const e = p + q - s;
      return exact(Lf('{0}^{1} × {0}^{2} ÷ {0}^{3}', '{0}^{1} × {0}^{2} ÷ {0}^{3}', b, p, q, s), F(b ** e),
        M(L('Add and subtract exponents', 'Üsleri topla ve çıkar'), Lf('{0}^({1}+{2}−{3}) = {0}^{4}', '{0}^({1}+{2}−{3}) = {0}^{4}', b, p, q, s, e), Lf('= {0}', '= {0}', b ** e)), [], 7000);
    }
    if (kind === 1) {
      const [base, num, den] = r.pick([[8, 2, 3], [27, 2, 3], [16, 3, 4], [32, 3, 5], [64, 5, 6], [81, 3, 4], [125, 2, 3], [4, 3, 2], [9, 3, 2], [25, 3, 2]]);
      const root = Math.round(base ** (1 / den));
      return exact(Lf('{0}^({1}/{2})', '{0}^({1}/{2})', base, num, den), F(root ** num),
        M(L('Root first, then power', 'Önce kök, sonra kuvvet'), Lf('{0}-th root of {1} = {2}', '{1} sayısının {0}. kökü = {2}', den, base, root), Lf('{0}^{1} = {2}', '{0}^{1} = {2}', root, num, root ** num)), [], 8000);
    }
    const b = r.pick([2, 3, 4, 5, 10]), k = r.int(1, b === 2 ? 6 : 3);
    const truth = F(1).div(F(b ** k));
    return exact(Lf('{0}^(−{1}) (as a fraction)', '{0}^(−{1}) (kesir olarak)', b, k), truth,
      M(L('Negative exponent = reciprocal', 'Negatif üs = ters'), Lf('1/{0}^{1} = {2}', '1/{0}^{1} = {2}', b, k, truth.toString())), [], 6000, { inputHint: L('a/b or decimal', 'a/b veya ondalık'), decimalFallback: 1e-12 });
  },
});
const ruleOf72 = v2({
  id: 'ruleOf72', category: 'advanced', name: L('Doubling time (rule of 72 vs exact)', 'İkiye katlanma süresi (72 kuralı vs kesin)'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const rate = r.int(2, 12 + 2 * lv);
    const exactYears = Math.log(2) / Math.log(1 + rate / 100);
    return approx(Lf('At {0}% a year compounded annually, how many years to double? (±3%)', 'Yıllık %{0} yıllık bileşikle kaç yılda ikiye katlanır? (±%3)', rate), exactYears, { kind: 'rel', value: 0.03 },
      M(L('Rule of 72', '72 kuralı'), Lf('72 ÷ {0} ≈ {1} years', '72 ÷ {0} ≈ {1} yıl', rate, n(72 / rate, 2)), Lf('Exact: ln 2 / ln(1.{0}) = {1}', 'Kesin: ln 2 / ln(1,{0}) = {1}', String(rate).padStart(2, '0'), n(exactYears, 3))),
      [M(L('Rule of 69.3 for continuous compounding', 'Sürekli bileşik için 69.3 kuralı'), Lf('69.3 ÷ {0} = {1}', '69,3 ÷ {0} = {1}', rate, n(69.3 / rate, 2)))], 6000);
  },
});
const logDiff = v2({
  id: 'logDiff', category: 'advanced', name: L('Log differences ≈ percentage changes', 'Log farkları ≈ yüzde değişimler'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const a = r.int(50, 200), b = Math.round(a * (1 + r.pick([-1, 1]) * r.int(1, 5 + lv) / 100));
    const v = Math.log(b / a);
    return approx(Lf('ln({0}/{1}) to 3 decimals (±0.002)', 'ln({0}/{1}), 3 basamak (±0.002)', b, a), v, { kind: 'abs', value: 0.002 },
      M(L('ln(1+x) ≈ x − x²/2', 'ln(1+x) ≈ x − x²/2'), Lf('x = ({0} − {1})/{1} = {2}', 'x = ({0} − {1})/{1} = {2}', b, a, n((b - a) / a, 4)), Lf('≈ {0}', '≈ {0}', n((b - a) / a - ((b - a) / a) ** 2 / 2, 4))),
      [M(L('Symmetric version', 'Simetrik sürüm'), Lf('2(b − a)/(b + a) = {0}', '2(b − a)/(b + a) = {0}', n((2 * (b - a)) / (a + b), 4)))], 9000);
  },
});

// ------------------------------------------------------------------ financial
const commission = v2({
  id: 'commission', category: 'financial', name: L('Commission in basis points', 'Baz puan komisyon'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const N = r.int(1, 9 + lv) * 1_000_000 + r.int(0, 9) * 100_000, bp = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10]);
    const truth = fx(N).mul(fx(bp)).div(F(10000));
    return exact(Lf('Commission of {0} bp on a notional of {1} TRY, in TRY', '{1} TRY nominal üzerinden {0} bp komisyon, TRY olarak', n(bp, 2), N), truth,
      M(L('1 bp = notional ÷ 10 000', '1 bp = nominal ÷ 10 000'), Lf('1 bp = {0}', '1 bp = {0}', n(N / 1e4, 2)), Lf('× {0} = {1}', '× {0} = {1}', n(bp, 2), n(truth.toNumber(), 2))), [], 6000);
  },
});
const slippage = v2({
  id: 'slippage', category: 'financial', name: L('Slippage cost', 'Kayma maliyeti'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const q = r.int(1, 20 + lv * 5) * 1000, exp = r.int(2000, 9000) / 100, ticks = r.int(1, 4 + lv);
    const fill = +(exp + ticks * 0.01).toFixed(2);
    const truth = fx(fill).sub(fx(exp)).mul(F(q));
    return exact(Lf('You buy {0} shares. Decision price {1}, average fill {2}. Slippage cost in TRY?', '{0} hisse alıyorsunuz. Karar fiyatı {1}, ortalama dolum {2}. TRY cinsinden kayma maliyeti?', q, exp, fill), truth,
      M(L('Price difference × quantity', 'Fiyat farkı × adet'), Lf('{0} − {1} = {2}', '{0} − {1} = {2}', n(fill, 2), n(exp, 2), n(fill - exp, 2)), Lf('× {0} = {1}', '× {0} = {1}', q, n(truth.toNumber(), 2))),
      [M(L('In basis points', 'Baz puan olarak'), Lf('{0}/{1} × 10 000 = {2} bp', '{0}/{1} × 10 000 = {2} bp', n(fill - exp, 2), n(exp, 2), n(((fill - exp) / exp) * 1e4, 2)))], 9000);
  },
});
const dv01Quick = v2({
  id: 'dv01Quick', category: 'financial', name: L('DV01 from modified duration', 'Modifiye durasyondan DV01'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const D = r.int(10, 80 + lv * 4) / 10, P = r.int(85, 115), N = r.int(1, 20) * 1_000_000;
    const truth = fx(D).mul(fx(P)).div(F(100)).mul(fx(N)).div(F(10000));
    return exact(Lf('Modified duration {0}, price {1} per 100, notional {2}. DV01 (value change for 1 bp)?', 'Modifiye durasyon {0}, 100 başına fiyat {1}, nominal {2}. DV01 (1 bp için değer değişimi)?', n(D, 1), P, N), truth,
      M(L('DV01 = D_mod × market value × 0.0001', 'DV01 = D_mod × piyasa değeri × 0.0001'), Lf('Market value = {0} × {1}/100 = {2}', 'Piyasa değeri = {0} × {1}/100 = {2}', N, P, n((N * P) / 100, 0)), Lf('× {0} × 0.0001 = {1}', '× {0} × 0,0001 = {1}', n(D, 1), n(truth.toNumber(), 2))), [], 12000);
  },
});
const riskReward = v2({
  id: 'riskReward', category: 'financial', name: L('Risk–reward multiple', 'Risk–getiri katı'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const entry = r.int(500, 5000) / 10, risk = r.int(5, 40 + lv * 4) / 10, mult = r.pick([1, 1.5, 2, 2.5, 3, 4]);
    const stop = +(entry - risk).toFixed(1), target = +(entry + risk * mult).toFixed(2);
    const truth = fx(target).sub(fx(entry)).div(fx(entry).sub(fx(stop)));
    return exact(Lf('Long at {0}, stop {1}, target {2}. Reward-to-risk multiple?', '{0}’dan alış, stop {1}, hedef {2}. Getiri/risk katı?', entry, stop, target), truth,
      M(L('(target − entry) ÷ (entry − stop)', '(hedef − giriş) ÷ (giriş − stop)'), Lf('{0} ÷ {1} = {2}', '{0} ÷ {1} = {2}', n(target - entry, 2), n(entry - stop, 2), showFraction(truth))), [], 8000);
  },
});
const carryQuick = v2({
  id: 'carryQuick', category: 'financial', name: L('Carry over a period', 'Dönemlik taşıma getirisi'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const N = r.int(1, 5 + lv) * 1_000_000, ri = r.int(20, 50), rf = r.int(2, 8), d = r.pick([7, 14, 30, 31, 60, 90, 91, 182]);
    const v = (N * (ri - rf) / 100) * (d / 365);
    return approx(Lf('{0} TRY earns {1}% and is funded at {2}% (both ACT/365 simple). Net carry over {3} days, in TRY (±0.1%)?', '{0} TRY %{1} kazanıyor, %{2} ile fonlanıyor (ikisi de ACT/365 basit). {3} günlük net taşıma, TRY (±%0.1)?', N, ri, rf, d), v, { kind: 'rel', value: 0.001 },
      M(L('Notional × rate gap × days/365', 'Nominal × faiz farkı × gün/365'), Lf('{0} × {1}% = {2} per year', '{0} × %{1} = yılda {2}', N, ri - rf, n((N * (ri - rf)) / 100, 0)), Lf('× {0}/365 = {1}', '× {0}/365 = {1}', d, n(v, 2))), [], 12000);
  },
});
const basisAnnual = v2({
  id: 'basisAnnual', category: 'financial', name: L('Annualised futures basis (ACT/365 simple)', 'Yıllıklandırılmış vadeli baz (ACT/365 basit)'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const S = r.int(2000, 40000) / 100, d = r.int(10, 60 + 12 * lv), y = r.int(20, 55) / 100;
    const Fp = +(S * (1 + y * d / 365)).toFixed(2);
    const v = ((Fp - S) / S) * (365 / d) * 100;
    return approx(Lf('Spot {0} TRY, futures {1} TRY, {2} calendar days to maturity. Ignoring dividends and costs, the ACT/365 simple annualised basis yield in percent (±0.01)?', 'Spot {0} TRY, vadeli {1} TRY, vadeye {2} takvim günü. Temettü ve maliyetler hariç ACT/365 basit yıllık baz getirisi, yüzde (±0.01)?', S, Fp, d), v, { kind: 'abs', value: 0.01 },
      M(L('(F − S)/S × 365/d', '(F − S)/S × 365/d'), Lf('({0} − {1})/{1} = {2}', '({0} − {1})/{1} = {2}', n(Fp, 2), n(S, 2), n((Fp - S) / S, 6)), Lf('× 365/{0} = {1}%', '× 365/{0} = %{1}', d, n(v, 3))),
      [M(L('Not the effective yield', 'Efektif getiri değildir'), Lf('Effective would be (F/S)^(365/d) − 1 = {0}%', 'Efektif (F/S)^(365/d) − 1 = %{0} olurdu', n((Math.pow(Fp / S, 365 / d) - 1) * 100, 3)))], 15000, { unit: 'pct' });
  },
});


// ------------------------------------------------------------------ 1 Jan 2027: 3×3, square roots, fraction table
const three = (r: Rng) => { let v; do v = r.int(101, 999); while (v % 10 === 0); return v; };
const mul3x3 = v2({
  id: 'mul3x3', category: 'arithmetic', name: L('3-digit × 3-digit multiplication', '3 basamak × 3 basamak çarpma'), minLevel: 1,
  make: (r: Rng) => {
    const a = three(r), b = three(r), p = a * b;
    const h = Math.floor(b / 100) * 100, te = Math.floor((b % 100) / 10) * 10, u = b % 10;
    const parts = [h, te, u].filter(Boolean);
    const split = M(L('Split the second number (hundreds, tens, ones)', 'İkinci sayıyı böl (yüzler, onlar, birler)'),
      ...parts.map((x) => Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, x, a * x)),
      Lf('Add: {0} = {1}', 'Topla: {0} = {1}', parts.map((x) => a * x).join(' + '), p));
    const cc = crissCross(a, b);
    const cross = M(L('Criss-cross (vertically and crosswise), right to left', 'Çapraz çarpım (dikey ve çapraz), sağdan sola'),
      ...cc.steps.map((st) => {
        const ex = `${st.terms.map(([x, y]) => `${x}·${y}`).join(' + ')}${st.carryIn ? ` + ${st.carryIn}` : ''} = ${st.tot}`;
        return { en: `Column ${st.i + 1}: ${ex} → write ${st.write}${st.carryOut ? `, carry ${st.carryOut}` : ''}`, tr: `${st.i + 1}. sütun: ${ex} → ${st.write} yaz${st.carryOut ? `, ${st.carryOut} elde` : ''}` };
      }),
      Lf('Read the digits: {0}', 'Rakamları oku: {0}', p));
    const near = Math.round(b / 100) * 100, dlt = b - near;
    const alts = [cross];
    if (Math.abs(dlt) <= 12 && dlt !== 0) alts.unshift(M(L('Round to the nearest hundred and adjust', 'En yakın yüzlüğe yuvarla ve düzelt'), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, near, a * near), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, Math.abs(dlt), a * Math.abs(dlt)), Lf('{0} {1} {2} = {3}', '{0} {1} {2} = {3}', a * near, dlt < 0 ? '−' : '+', a * Math.abs(dlt), p)));
    return exact(Lf('{0} × {1}', '{0} × {1}', a, b), F(p), split, alts, 30000);
  },
});
const sqrtPerfect = v2({
  id: 'sqrtPerfect', category: 'advanced', name: L('Square roots of perfect squares (up to 5 digits)', 'Tam karelerin karekökü (5 basamağa kadar)'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    let x; do x = r.int(lv >= 8 ? 32 : 11, lv >= 8 ? 316 : lv >= 4 ? 199 : 99); while (x % 10 === 0);
    const N = x * x, st = sqrtSteps(N);
    const big = N > st.midSq;
    return exact(Lf('√{0}', '√{0}', N), F(x),
      M(L('Last digit + the square just below', 'Son rakam + hemen alttaki kare'),
        Lf('Cover the last two digits: {0}. Largest square ≤ {0} is {1}² = {2} → the root starts with {1}.', 'Son iki rakamı kapat: {0}. {0} sayısından küçük ya da eşit en büyük kare {1}² = {2} → kök {1} ile başlar.', st.head, st.t, st.t * st.t),
        { en: `N ends in ${N % 10} → the root ends in ${ROOT_ENDINGS[N % 10].join(' or ')}: candidates ${st.cands.join(', ')}.`, tr: `N ${N % 10} ile bitiyor → kök ${ROOT_ENDINGS[N % 10].join(' veya ')} ile biter: adaylar ${st.cands.join(', ')}.` },
        st.cands.length > 1
          ? { en: `Compare with ${st.mid}² = ${st.midSq}: N is ${big ? 'bigger' : 'smaller'}, so take the ${big ? 'larger' : 'smaller'} candidate → ${x}.`, tr: `${st.mid}² = ${st.midSq} ile karşılaştır: N ${big ? 'daha büyük' : 'daha küçük'}, o yüzden ${big ? 'büyük' : 'küçük'} adayı al → ${x}.` }
          : Lf('Only one candidate → {0}.', 'Tek aday var → {0}.', x)),
      [M(L('Check by squaring', 'Kareyi alarak kontrol et'), Lf('{0}² = {1} ✓', '{0}² = {1} ✓', x, N))], 9000);
  },
});
const fracMemo = v2({
  id: 'fracMemo', category: 'fractions', name: L('Fraction table by heart (both directions)', 'Kesir tablosu ezberi (iki yönde)'), minLevel: 1,
  make: (r: Rng) => {
    const { n: k, d } = r.pick(FRACTION_FACTS);
    const e = expand(k, d), shown = decText(k, d), truth = F(k).div(F(d));
    if (r.bool(0.35)) {
      return exact(Lf('{0} = ? (as a fraction)', '{0} = ? (kesir olarak)', shown), truth,
        M(L('From the memorised table', 'Ezber tablodan'), Lf('{0} = {1}/{2}', '{0} = {1}/{2}', shown, k, d)), [], 5000,
        { requireLowestTerms: true, inputHint: L('Type a/b', 'a/b yazın') });
    }
    const q = exact(Lf('{0}/{1} as a decimal', '{0}/{1} ondalık olarak', k, d), truth,
      M(L('From the memorised table', 'Ezber tablodan'), Lf('{0}/{1} = {2}', '{0}/{1} = {2}', k, d, shown), Lf('= {0}%', '= %{0}', +(100 * k / d).toFixed(2))), [], 4000,
      e.rep ? { tolerance: { kind: 'abs', value: 0.00006 }, inputHint: L('4 decimal places', '4 ondalık basamak') } : {});
    return q;
  },
});

export const GENERATORS2: Generator[] = [
  mul3x3, sqrtPerfect, fracMemo,
  orderOps, compensation, doubleHalve, digitRemainder,
  fracAdd, fracSub, fracMul, fracDiv, repeating, reciprocal,
  markupDiscount, relAbs,
  cubeRoot, expLaws, ruleOf72, logDiff,
  commission, slippage, dv01Quick, riskReward, carryQuick, basisAnnual,
];
