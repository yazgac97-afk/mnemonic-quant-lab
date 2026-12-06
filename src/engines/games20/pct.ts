/** Percentages — 20 levels, each a different percentage structure. Answer format is stated in every prompt. */
import type { Rng } from '../../core/rng';
import { Fraction } from '../../core/fraction';
import { L, Lf, fmtNum } from '../../i18n/core';
import { approx, exact, F, M } from '../math/generators';
import type { Game20, LevelSpec, Q } from './types';

const P = (en: string, tr: string, ...a: (number | string | L)[]) => Lf(en, tr, ...(a as (number | string)[]));
const n = (x: number, d = 4) => ({ en: fmtNum(x, 'en', d), tr: fmtNum(x, 'tr', d) }) as unknown as string;
const pct = { unit: 'pct' as const };
const PCT2 = L('Answer in percent to 2 decimal places (e.g. 12.35 for 12.35%).', 'Cevabı 2 ondalıklı yüzde olarak verin (örn. %12.35 için 12.35).');
/** exact when the percentage terminates within 4 dp, else ±0.005 percentage points */
function pctAns(prompt: L, truthPct: Fraction, how: L[], title: L, ms: number, variant: string, alt: L[] = []): Q {
  const terminates = truthPct.terminates() && truthPct.toDecimalString(6).replace(/0+$/, '').split('.')[1]?.length <= 4;
  const m = M(title, ...how), alts = alt.length ? [M(L('Check', 'Kontrol'), ...alt)] : [];
  return terminates
    ? exact(Lf('{0} {1}', '{0} {1}', prompt as unknown as string, L('(answer in percent)', '(cevap yüzde olarak)') as unknown as string), truthPct, m, alts, ms, { ...pct, variant })
    : approx(Lf('{0} {1}', '{0} {1}', prompt as unknown as string, PCT2 as unknown as string), truthPct.toNumber(), { kind: 'abs', value: 0.005 }, m, alts, ms, { ...pct, variant });
}
const val = (prompt: L, truth: Fraction, how: L[], title: L, ms: number, variant: string, dp = 2): Q =>
  truth.terminates() && (truth.toDecimalString(8).replace(/0+$/, '').split('.')[1]?.length ?? 0) <= dp
    ? exact(prompt, truth, M(title, ...how), [], ms, { variant })
    : approx(Lf('{0} {1}', '{0} {1}', prompt as unknown as string, L('(to 2 decimal places)', '(2 ondalık basamağa)') as unknown as string), truth.toNumber(), { kind: 'abs', value: 0.005 }, M(title, ...how), [], ms, { variant });
const fr = (a: number, b = 1) => F(a).div(F(b));

const LV: { spec: LevelSpec; make: (r: Rng) => Q }[] = [
  { spec: { changes: [L('10% and 50% of round numbers', 'Yuvarlak sayıların %10 ve %50’si')] },
    make: (r) => { const p = r.pick([10, 50]), y = 10 * r.int(2, 90); return val(P('What is {0}% of {1}?', '{1} sayısının %{0}’i kaçtır?', p, y), fr(p * y, 100), [p === 10 ? P('Move the decimal point one place: {0}', 'Virgülü bir basamak kaydır: {0}', y / 10) : P('Half of {0} = {1}', '{0} sayısının yarısı = {1}', y, y / 2)], L('Benchmark percentages', 'Referans yüzdeler'), 4000, 'of-basic'); } },
  { spec: { changes: [L('5%, 20%, 25% of whole numbers', 'Tam sayıların %5, %20, %25’i')] },
    make: (r) => { const p = r.pick([5, 20, 25]), y = 4 * r.int(3, 120); return val(P('What is {0}% of {1}?', '{1} sayısının %{0}’i kaçtır?', p, y), fr(p * y, 100), [P('{0}% = 1/{1}: {2} ÷ {1} = {3}', '%{0} = 1/{1}: {2} ÷ {1} = {3}', p, 100 / p, y, (p * y) / 100)], L('Percent as a fraction', 'Kesir olarak yüzde'), 5000, 'of-fraction'); } },
  { spec: { changes: [L('Any multiple of 5% of a whole number (e.g. 35% of 480)', 'Bir tam sayının %5’in herhangi bir katı (örn. 480’in %35’i)')] },
    make: (r) => { const p = 5 * r.int(3, 19), y = 20 * r.int(3, 60); return val(P('What is {0}% of {1}?', '{1} sayısının %{0}’i kaçtır?', p, y), fr(p * y, 100), [P('10% = {0}; 5% = {1}', '%10 = {0}; %5 = {1}', y / 10, y / 20), P('{0}% = {1}', '%{0} = {1}', p, (p * y) / 100)], L('Build from 10% and 5%', '%10 ve %5’ten kur'), 7000, 'of-build'); } },
  { spec: { changes: [L('Two structures: arbitrary % of a number, and “what % is A of B?”', 'İki yapı: bir sayının herhangi %’si ve “A, B’nin yüzde kaçıdır?”')] },
    make: (r) => {
      if (r.bool()) { const p = r.int(3, 97), y = r.int(120, 960); return val(P('What is {0}% of {1}?', '{1} sayısının %{0}’i kaçtır?', p, y), fr(p * y, 100), [P('{0} × {1} = {2}', '{0} × {1} = {2}', p, y, p * y), P('÷ 100 = {0}', '÷ 100 = {0}', (p * y) / 100)], L('Multiply, then ÷ 100', 'Çarp, sonra ÷ 100'), 8000, 'of-any'); }
      const b = r.pick([40, 50, 80, 125, 160, 200, 250, 400, 500, 800]), a = r.int(2, b - 1);
      return pctAns(P('What percentage of {1} is {0}?', '{0}, {1} sayısının yüzde kaçıdır?', a, b), fr(100 * a, b), [P('{0}/{1} × 100', '{0}/{1} × 100', a, b)], L('Part ÷ whole × 100', 'Parça ÷ bütün × 100'), 8000, 'what-pct');
    } },
  { spec: { changes: [L('Percentage change between two prices (e.g. 84 → 97)', 'İki fiyat arasındaki yüzde değişim (örn. 84 → 97)'), L('Sign matters: decreases are negative', 'İşaret önemli: düşüşler negatiftir')] },
    make: (r) => { const a = r.int(20, 250), b = a + r.pick([-1, 1]) * r.int(1, Math.floor(a * 0.4)); return pctAns(P('A price moves from {0} to {1}. Percentage change?', 'Bir fiyat {0}’dan {1}’e gidiyor. Yüzde değişim?', a, b), fr(100 * (b - a), a), [P('Change = {0} − {1} = {2}', 'Değişim = {0} − {1} = {2}', b, a, b - a), P('÷ {0} × 100', '÷ {0} × 100', a)], L('Change ÷ start', 'Değişim ÷ başlangıç'), 9000, 'change'); } },
  { spec: { changes: [L('Discounts both ways: price after a discount, and the discount rate from two prices', 'İki yönlü indirim: indirimli fiyat ve iki fiyattan indirim oranı')] },
    make: (r) => {
      const p0 = 10 * r.int(5, 300), d = r.pick([5, 10, 12.5, 15, 20, 25, 30, 35, 40]);
      if (r.bool()) return val(P('A {0} TRY item is {1}% off. Sale price in TRY?', '{0} TRY’lik ürün %{1} indirimli. İndirimli fiyat (TRY)?', p0, d), F(p0).mul(F(100 - d)).div(F(100)), [P('Pay {0}% of the price', 'Fiyatın %{0}’ini ödersiniz', 100 - d), P('{0} × {1} = {2}', '{0} × {1} = {2}', p0, (100 - d) / 100, (p0 * (100 - d)) / 100)], L('Complement multiplier', 'Tümleyen çarpan'), 8000, 'disc-price');
      const p1 = F(p0).mul(F(100 - d)).div(F(100)).toNumber();
      return pctAns(P('An item falls from {0} TRY to {1} TRY. Discount rate?', 'Bir ürün {0} TRY’den {1} TRY’ye düşüyor. İndirim oranı?', p0, p1), F(100 - (100 * p1) / p0), [P('{0}/{1} = {2}', '{0}/{1} = {2}', p1, p0, p1 / p0), P('1 − that = discount', '1 − bu = indirim')], L('Ratio of prices', 'Fiyat oranı'), 9000, 'disc-rate');
    } },
  { spec: { changes: [L('Markup on cost versus margin on price', 'Maliyet üzerinden kâr marjı (markup) ile fiyat üzerinden marj'), L('Same numbers, different base', 'Aynı sayılar, farklı taban')] },
    make: (r) => {
      const c = 20 * r.int(3, 50), m = r.pick([20, 25, 30, 40, 50, 60]);
      if (r.bool()) { const price = (c * (100 + m)) / 100; return pctAns(P('Cost {0} TRY, markup {1}% on cost. What is the margin as a % of the selling price?', 'Maliyet {0} TRY, maliyet üzerinden %{1} kâr. Satış fiyatına göre marj yüzde kaç?', c, m), fr(100 * m, 100 + m), [P('Price = {0} × {1} = {2}', 'Fiyat = {0} × {1} = {2}', c, (100 + m) / 100, price), P('Margin = {0}/(100+{0}) = {1}', 'Marj = {0}/(100+{0}) = {1}', m, n((100 * m) / (100 + m), 2))], L('Markup m → margin m/(1+m)', 'Markup m → marj m/(1+m)'), 11000, 'markup-margin'); }
      return val(P('Cost {0} TRY. You want a {1}% margin on the selling price. Selling price in TRY?', 'Maliyet {0} TRY. Satış fiyatı üzerinden %{1} marj istiyorsunuz. Satış fiyatı (TRY)?', c, m), F(c).mul(F(100)).div(F(100 - m)), [P('Price = cost ÷ (1 − margin) = {0} ÷ {1}', 'Fiyat = maliyet ÷ (1 − marj) = {0} ÷ {1}', c, (100 - m) / 100)], L('Margin sets the divisor', 'Marj böleni belirler'), 11000, 'margin-price');
    } },
  { spec: { changes: [L('Reverse percentages: find the original value', 'Ters yüzde: orijinal değeri bulma'), L('Includes VAT-style “price including x%”', '“%x dahil fiyat” tipi (KDV gibi) dahil')] },
    make: (r) => { const g = r.pick([5, 8, 10, 12, 15, 18, 20, 25, 40]), o = 10 * r.int(5, 300), after = (o * (100 + g)) / 100; return val(P('After a {0}% increase the value is {1}. What was it before?', '%{0} artıştan sonra değer {1}. Önceki değer neydi?', g, after), F(o), [P('{0} = original × {1}', '{0} = orijinal × {1}', after, (100 + g) / 100), P('Original = {0} ÷ {1} = {2}', 'Orijinal = {0} ÷ {1} = {2}', after, (100 + g) / 100, o)], L('Divide by the multiplier', 'Çarpana böl'), 9000, 'reverse'); } },
  { spec: { changes: [L('Percentage points versus relative change of a rate', 'Bir oranın yüzde puan ve göreli değişimi'), L('You are told which one to give', 'Hangisini vereceğiniz belirtilir')] },
    make: (r) => {
      const a = r.int(2, 40) / 2, b = a + r.pick([-1, 1]) * r.int(1, 8) / 2;
      if (r.bool()) return val(P('A rate goes from {0}% to {1}%. Change in percentage points?', 'Bir oran %{0}’dan %{1}’e gidiyor. Yüzde puan değişimi?', a, b), F(String(b)).sub(F(String(a))), [P('{0} − {1} = {2} pp', '{0} − {1} = {2} yp', b, a, b - a)], L('Points = difference', 'Puan = fark'), 6000, 'pp');
      return pctAns(P('A rate goes from {0}% to {1}%. Relative change?', 'Bir oran %{0}’dan %{1}’e gidiyor. Göreli değişim?', a, b), F(String(b)).sub(F(String(a))).div(F(String(a))).mul(F(100)), [P('({0} − {1})/{1}', '({0} − {1})/{1}', b, a)], L('Relative = difference ÷ start', 'Göreli = fark ÷ başlangıç'), 8000, 'relative');
    } },
  { spec: { changes: [L('Basis points: apply bp moves to yields and bp of notional', 'Baz puan: getirilere bp hareketi ve nominalin bp’si'), L('1 bp = 0.01 percentage point', '1 bp = 0.01 yüzde puan')] },
    make: (r) => {
      if (r.bool()) { const y = r.int(150, 4500) / 100, bp = r.pick([-1, 1]) * r.int(3, 175); return val(P('A yield of {0}% moves by {1} bp. New yield in percent?', '%{0} getiri {1} bp hareket ediyor. Yeni getiri yüzde olarak?', y, bp > 0 ? `+${bp}` : bp), F(String(y)).add(F(bp).div(F(100))), [P('{0} bp = {1} pp', '{0} bp = {1} yp', bp, bp / 100), P('{0} + {1}', '{0} + {1}', y, bp / 100)], L('bp → percentage points', 'bp → yüzde puan'), 7000, 'bp-yield'); }
      const N = r.int(1, 50) * 1_000_000, bp = r.pick([0.5, 1.5, 2, 3.5, 7, 12, 25]); return val(P('{0} bp of a {1} TRY notional, in TRY?', '{1} TRY nominalin {0} bp’si, TRY olarak?', bp, N), F(N).mul(F(String(bp))).div(F(10000)), [P('1 bp = {0} ÷ 10 000 = {1}', '1 bp = {0} ÷ 10 000 = {1}', N, N / 1e4), P('× {0}', '× {0}', bp)], L('Notional ÷ 10 000', 'Nominal ÷ 10 000'), 7000, 'bp-notional');
    } },
  { spec: { changes: [L('Successive changes: up then down (or down then up)', 'Ardışık değişimler: önce artış sonra düşüş (veya tersi)'), L('Net change is not the sum', 'Net değişim toplam değildir')] },
    make: (r) => { const a = r.int(2, 40), b = r.int(2, 40), sa = r.bool() ? 1 : -1; const net = F(100 + sa * a).mul(F(100 - sa * b)).div(F(100)).sub(F(100)); return pctAns(P('A value changes by {0}% and then by {1}%. Net change?', 'Bir değer önce %{0}, sonra %{1} değişiyor. Net değişim?', sa > 0 ? `+${a}` : `−${a}`, sa > 0 ? `−${b}` : `+${b}`), net, [P('({0}) × ({1}) − 1', '({0}) × ({1}) − 1', (100 + sa * a) / 100, (100 - sa * b) / 100), P('Shortcut: a + b + ab/100', 'Kısayol: a + b + ab/100')], L('Multiply the factors', 'Çarpanları çarp'), 10000, 'successive'); } },
  { spec: { changes: [L('Compound percentages over 2–6 periods', '2–6 dönem boyunca bileşik yüzdeler')] },
    make: (r) => { const g = r.int(2, 15), k = r.int(2, 6); const tot = F(100 + g).div(F(100)).pow(k).sub(F(1)).mul(F(100)); return pctAns(P('{0}% growth per period, compounded for {1} periods. Total growth?', 'Dönem başına %{0} büyüme, {1} dönem bileşik. Toplam büyüme?', g, k), tot, [P('(1 + {0})^{1} − 1', '(1 + {0})^{1} − 1', g / 100, k), P('Binomial: 1 + {0}·{1} + C({0},2)·{1}² + …', 'Binom: 1 + {0}·{1} + C({0},2)·{1}² + …', k, g / 100)], L('Compound factor', 'Bileşik çarpan'), 15000, 'compound'); } },
  { spec: { changes: [L('Weighted percentages: portfolio return from weights and returns (3–4 assets)', 'Ağırlıklı yüzdeler: ağırlık ve getirilerden portföy getirisi (3–4 varlık)')] },
    make: (r) => {
      const k = r.int(3, 4), ws: number[] = [];
      for (let i = 0; i < k - 1; i++) ws.push(5 * r.int(2, 6));
      ws.push(100 - ws.reduce((x, y) => x + y, 0));
      const w = ws;
      const rs = Array.from({ length: k }, () => r.int(-15, 25));
      const truth = w.reduce((a, wi, i) => a.add(F(wi).mul(F(rs[i])).div(F(100))), F(0));
      const list = w.map((wi, i) => `${wi}% @ ${rs[i] > 0 ? '+' : ''}${rs[i]}%`).join(', ');
      return pctAns(P('Portfolio weights and returns: {0}. Portfolio return?', 'Portföy ağırlıkları ve getirileri: {0}. Portföy getirisi?', list), truth, [P('Σ weight × return', 'Σ ağırlık × getiri')], L('Weighted average', 'Ağırlıklı ortalama'), 15000, 'weighted');
    } },
  { spec: { changes: [L('Reconstruct an unknown: the gain needed to recover a loss, or the equal rate behind a two-step total', 'Bilinmeyeni kur: bir kaybı telafi için gereken kazanç veya iki adımlık toplamın arkasındaki eşit oran')] },
    make: (r) => {
      if (r.bool()) { const d = r.pick([10, 12, 15, 20, 25, 30, 40, 50, 60]); return pctAns(P('A position falls {0}%. What gain is needed to get back to the start?', 'Bir pozisyon %{0} düşüyor. Başlangıca dönmek için gereken kazanç?', d), F(100 * d).div(F(100 - d)), [P('Need × 1/(1 − {0}) − 1', '× 1/(1 − {0}) − 1 gerekir', d / 100), P('= {0}/{1}', '= {0}/{1}', d, 100 - d)], L('Recovery = d/(1 − d)', 'Toparlanma = d/(1 − d)'), 10000, 'recovery'); }
      const g = r.int(3, 20), tot = F(100 + g).mul(F(100 + g)).div(F(100)).sub(F(100));
      return pctAns(P('Two equal percentage increases give a total of {0}%. What was each increase?', 'İki eşit yüzde artış toplamda %{0} veriyor. Her artış neydi?', tot.toDecimalString(4).replace(/\.?0+$/, '')), F(g), [P('(1 + x)² = {0}', '(1 + x)² = {0}', +(1 + tot.toNumber() / 100).toFixed(6)), P('x = √… − 1', 'x = √… − 1')], L('Undo the compounding', 'Bileşiği geri al'), 14000, 'equal-rate');
    } },
  { spec: { changes: [L('Spot the error: correct a plausible but wrong calculation', 'Hatayı yakala: makul ama yanlış bir hesabı düzelt')] },
    make: (r) => {
      const a = r.int(5, 50); const v = r.int(0, 1);
      if (v === 0) return pctAns(P('A colleague says: “+{0}% and then −{0}% leaves you flat.” What is the actual net change?', 'Bir meslektaş: “%{0} artış sonra %{0} düşüş sizi başa getirir” diyor. Gerçek net değişim?', a), F(-(a * a)).div(F(100)), [P('(1 + {0})(1 − {0}) = 1 − {0}²', '(1 + {0})(1 − {0}) = 1 − {0}²', a / 100), P('= −{0}%', '= −%{0}', (a * a) / 100)], L('Difference of squares', 'Kareler farkı'), 9000, 'flat-fallacy');
      const p = r.int(10, 40), d = r.int(10, 40); return pctAns(P('Price +{0}% then a {1}% discount. Someone reports {2}% net. What is the correct net change?', 'Fiyat %{0} artıp sonra %{1} indiriliyor. Biri neti %{2} olarak bildiriyor. Doğru net değişim?', p, d, p - d), F(100 + p).mul(F(100 - d)).div(F(100)).sub(F(100)), [P('({0})({1}) − 1', '({0})({1}) − 1', (100 + p) / 100, (100 - d) / 100), P('Error = the cross term {0} × {1}/100', 'Hata = çapraz terim {0} × {1}/100', p, d)], L('Multiply, never add', 'Çarp, toplama'), 11000, 'net-error');
    } },
  { spec: { changes: [L('Net return with a transaction cost under a stated convention (three steps)', 'Belirtilen konvansiyonla işlem maliyetli net getiri (üç adım)')] },
    make: (r) => { const d = r.int(5, 30), u = r.int(5, 35), c = r.pick([0.1, 0.15, 0.2, 0.25, 0.35, 0.5]); const truth = F(100 - d).mul(F(100 + u)).div(F(100)).mul(F(100).sub(F(String(c)))).div(F(100)).sub(F(100)); return pctAns(P('A position falls {0}%, then rises {1}%, then pays a transaction cost of {2}% of its value at that point. Final net return?', 'Bir pozisyon %{0} düşüyor, sonra %{1} yükseliyor, sonra o andaki değerinin %{2}’si kadar işlem maliyeti ödüyor. Nihai net getiri?', d, u, c), truth, [P('{0} × {1} × {2}', '{0} × {1} × {2}', (100 - d) / 100, (100 + u) / 100, +(1 - c / 100).toFixed(4)), P('− 1', '− 1')], L('Chain all three multipliers', 'Üç çarpanı zincirle'), 18000, 'net-cost'); } },
  { spec: { changes: [L('Fees and tax: management fee on end value, tax only on a positive gain', 'Ücret ve vergi: dönem sonu değere yönetim ücreti, yalnız pozitif kazanca vergi')] },
    make: (r) => { const g = r.int(-10, 40), f = r.pick([0.5, 1, 1.5, 2]), tx = r.pick([0, 10, 15, 20]); const afterFee = F(100 + g).mul(F(100).sub(F(String(f)))).div(F(100)); const gain = afterFee.sub(F(100)); const net = gain.cmp(F(0)) > 0 ? gain.mul(F(100 - tx)).div(F(100)) : gain; return pctAns(P('Gross return {0}%. A {1}% fee is charged on the end value, then {2}% tax on any positive gain. Net return?', 'Brüt getiri %{0}. Dönem sonu değere %{1} ücret, ardından pozitif kazanca %{2} vergi. Net getiri?', g, f, tx), net, [P('After fee: {0} × {1}', 'Ücret sonrası: {0} × {1}', (100 + g) / 100, (100 - f) / 100), P('Tax applies only if the result is above 100', 'Vergi yalnızca sonuç 100’ün üzerindeyse uygulanır')], L('Order of deductions matters', 'Kesinti sırası önemli'), 18000, 'fee-tax'); } },
  { spec: { changes: [L('Currency-adjusted return: a TRY return converted to USD', 'Kur düzeltmeli getiri: TRY getirinin USD’ye çevrilmesi'), L('State which way the rate moved', 'Kurun hangi yöne gittiği belirtilir')] },
    make: (r) => { const a = r.int(-10, 60), b = r.int(-5, 45); const truth = F(100 + a).div(F(100 + b)).mul(F(100)).sub(F(100)); return pctAns(P('A TRY asset returns {0}%. Over the same period USDTRY (TRY per USD) changes by {1}%. Return for a USD-based investor?', 'Bir TRY varlık %{0} getiri sağlıyor. Aynı dönemde USDTRY (USD başına TRY) %{1} değişiyor. USD bazlı yatırımcının getirisi?', a, b), truth, [P('(1 + {0}) ÷ (1 + {1}) − 1', '(1 + {0}) ÷ (1 + {1}) − 1', a / 100, b / 100), P('Not {0} − {1}: the gap is the cross term', '{0} − {1} değil: fark çapraz terimdir', a, b)], L('Divide by the currency factor', 'Kur çarpanına böl'), 18000, 'fx-adjusted'); } },
  { spec: { changes: [L('Two periods, several assets, no rebalancing (weights drift)', 'İki dönem, birkaç varlık, yeniden dengeleme yok (ağırlıklar kayar)')] },
    make: (r) => { const w = 10 * r.int(2, 8), r1 = [r.int(-20, 30), r.int(-20, 30)], r2 = [r.int(-20, 30), r.int(-20, 30)]; const A = F(w).mul(F(100 + r1[0])).mul(F(100 + r2[0])).div(F(10000)), B = F(100 - w).mul(F(100 + r1[1])).mul(F(100 + r2[1])).div(F(10000)); const truth = A.add(B).sub(F(100)); return pctAns(P('Start {0}% in A and {1}% in B, never rebalanced. A returns {2}% then {3}%; B returns {4}% then {5}%. Total portfolio return?', 'Başlangıç %{0} A, %{1} B; hiç yeniden dengelenmiyor. A önce %{2} sonra %{3}; B önce %{4} sonra %{5} getiriyor. Toplam portföy getirisi?', w, 100 - w, r1[0], r2[0], r1[1], r2[1]), truth, [P('Grow each sleeve separately: A {0}, B {1}', 'Her dilimi ayrı büyüt: A {0}, B {1}', +A.toNumber().toFixed(3), +B.toNumber().toFixed(3)), P('Total − 100', 'Toplam − 100')], L('Track each holding', 'Her varlığı ayrı izle'), 22000, 'drift'); } },
  { spec: { changes: [L('Leveraged position: asset return, financing cost (ACT/365 simple) and commission → return on equity', 'Kaldıraçlı pozisyon: varlık getirisi, fonlama maliyeti (ACT/365 basit) ve komisyon → özsermaye getirisi')] },
    make: (r) => { const E = 100000 * r.int(1, 10), k = r.pick([2, 3, 4, 5]), ra = r.int(-8, 15), c = r.pick([30, 35, 40, 45, 50]), d = r.pick([30, 45, 60, 90]), bp = r.pick([5, 10, 15]); const pos = E * k, borrowed = pos - E;
      const pnl = F(pos).mul(F(ra)).div(F(100)).sub(F(borrowed).mul(F(c)).div(F(100)).mul(F(d)).div(F(365))).sub(F(pos).mul(F(2 * bp)).div(F(10000)));
      return pctAns(P('Equity {0} TRY, leverage {1}× (position {2} TRY, the rest borrowed at {3}% ACT/365 simple). The asset returns {4}% over {5} days. Commission {6} bp of the position on entry and on exit. Return on equity?', 'Özsermaye {0} TRY, kaldıraç {1}× (pozisyon {2} TRY, kalanı %{3} ACT/365 basit ile borç). Varlık {5} günde %{4} getiriyor. Giriş ve çıkışta pozisyonun {6} bp’si komisyon. Özsermaye getirisi?', E, k, pos, c, ra, d, bp), pnl.div(F(E)).mul(F(100)), [P('Asset P&L: {0} × {1}%', 'Varlık K/Z: {0} × %{1}', pos, ra), P('Financing: {0} × {1}% × {2}/365', 'Fonlama: {0} × %{1} × {2}/365', borrowed, c, d), P('Commission: 2 × {0} bp × {1}', 'Komisyon: 2 × {0} bp × {1}', bp, pos), P('÷ equity {0}', '÷ özsermaye {0}', E)], L('P&L components ÷ equity', 'K/Z bileşenleri ÷ özsermaye'), 30000, 'leveraged'); } },
];

export const PCT20: Game20 = {
  id: 'g20:pct', version: '1', cat: 'math', category: 'percent',
  name: L('Percentages', 'Yüzdeler'),
  desc: L('Twenty different percentage structures, from 10% of a number to leveraged returns after costs.', 'Bir sayının %10’undan maliyet sonrası kaldıraçlı getirilere kadar yirmi farklı yüzde yapısı.'),
  dimensions: [L('Structure (of, change, reverse, successive, weighted, reconstruct)', 'Yapı (-in yüzdesi, değişim, ters, ardışık, ağırlıklı, yeniden kurma)'), L('Number of steps', 'Adım sayısı'), L('Conventions stated in the question', 'Soruda belirtilen konvansiyonlar'), L('Precision', 'Hassasiyet')],
  levels: LV.map((x) => x.spec),
  make: (r, level) => LV[Math.max(1, Math.min(20, level)) - 1].make(r),
  guide: {
    overview: L('Each question names the quantity and the answer format. Percent answers are typed as percent numbers.', 'Her soru büyüklüğü ve cevap biçimini belirtir. Yüzde cevaplar yüzde sayısı olarak yazılır.'),
    trains: [L('Choosing the right base for a percentage', 'Yüzde için doğru tabanı seçmek'), L('Multiplying factors instead of adding percentages', 'Yüzdeleri toplamak yerine çarpanları çarpmak'), L('Points versus percent; basis points', 'Puan ile yüzde; baz puan')],
    objective: L('Type the requested number in the stated format.', 'İstenen sayıyı belirtilen biçimde yazın.'),
    rules: [L('“In percent”: type 12.5 for 12.5%. A typed % sign is accepted.', '“Yüzde olarak”: %12.5 için 12.5 yazın. % işareti kabul edilir.'), L('A decimal such as 0.125 is NOT read as 12.5% — it is marked as a convention error.', '0.125 gibi bir ondalık %12.5 olarak OKUNMAZ — konvansiyon hatası sayılır.'), L('When the exact value does not terminate, ±0.005 is accepted and the question says so.', 'Kesin değer sonlanmıyorsa ±0.005 kabul edilir ve soru bunu belirtir.')],
    steps: [L('Identify the base (what is 100%).', 'Tabanı belirleyin (%100 nedir).'), L('Write the multipliers for each step.', 'Her adımın çarpanını yazın.'), L('Combine, subtract 1 if a change is asked, convert to the requested unit.', 'Birleştirin, değişim soruluyorsa 1 çıkarın, istenen birime çevirin.')],
    scoring: [L('One point per correct answer; per-level accuracy and median time are recorded.', 'Doğru cevap başına bir puan; seviye başına doğruluk ve medyan süre kaydedilir.')],
    mistakes: [L('Adding successive percentages.', 'Ardışık yüzdeleri toplamak.'), L('Using the end value as the base for a change.', 'Değişim için son değeri taban almak.'), L('Confusing percentage points with percent.', 'Yüzde puanı yüzdeyle karıştırmak.')],
    techniques: [L('Build any percentage from 10%, 5% and 1%.', 'Her yüzdeyi %10, %5 ve %1’den kurun.'), L('Net of +a and −b: a − b − ab/100.', '+a ve −b’nin neti: a − b − ab/100.'), L('Recovery after a fall d: d/(1 − d).', 'd düşüşünden sonra toparlanma: d/(1 − d).')],
  },
};
