/**
 * Mental Mathematics curriculum — 20 levels following the stated framework. Some levels draw on the
 * specialised families (at a fixed level of theirs); the rest use the small generators defined here.
 */
import type { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';
import { approx, exact, F, M } from '../math/generators';
import { MUL20 } from './mul';
import { PCT20 } from './pct';
import { EST20 } from './est';
import { FIN20 } from './fin';
import { BIDASK20 } from './bidask';
import { PROB20 } from './prob';
import type { Game20, LevelSpec, Q } from './types';

const P = (en: string, tr: string, ...a: (number | string | L)[]) => Lf(en, tr, ...a);
const fx = (x: number) => F(String(x));
const tag = (q: Q, v: string): Q => ({ ...q, variant: v });
const from = (g: Game20, lv: number) => (r: Rng) => tag(g.make(r, lv), `${g.id}@${lv}`);

const own = {
  add1: (r: Rng) => { const a = r.int(1, 9), b = r.int(1, 9), s = r.bool() || a < b; return s ? exact(P('{0} + {1}', '{0} + {1}', a, b), F(a + b), M(L('Make ten', 'Onluğu tamamla'), P('{0} + {1} = {2}', '{0} + {1} = {2}', a, b, a + b)), [], 3000, { variant: 'add1' }) : exact(P('{0} − {1}', '{0} − {1}', a, b), F(a - b), M(L('Count up', 'Yukarı say'), P('{0} → {1}: {2}', '{0} → {1}: {2}', b, a, a - b)), [], 3000, { variant: 'sub1' }); },
  add2: (r: Rng) => { const a = r.int(12, 89), b = r.int(12, 89); return exact(P('{0} + {1}', '{0} + {1}', a, b), F(a + b), M(L('Tens, then units', 'Önce onlar, sonra birler'), P('{0} + {1} = {2}', '{0} + {1} = {2}', a, Math.floor(b / 10) * 10, a + Math.floor(b / 10) * 10), P('+ {0} = {1}', '+ {0} = {1}', b % 10, a + b)), [], 5000, { variant: 'add2' }); },
  divs: (r: Rng) => { const b = r.int(2, 9), c = r.int(2, 12); return exact(P('{0} ÷ {1}', '{0} ÷ {1}', b * c, b), F(c), M(L('Inverse table', 'Ters tablo'), P('{0} × ? = {1} → {2}', '{0} × ? = {1} → {2}', b, b * c, c)), [], 4000, { variant: 'div' }); },
  addLarge: (r: Rng) => { const a = r.int(1200, 9800), b = r.int(1200, 9800), plus = r.bool(); const v = plus ? a + b : Math.max(a, b) - Math.min(a, b); return exact(plus ? P('{0} + {1}', '{0} + {1}', a, b) : P('{0} − {1}', '{0} − {1}', Math.max(a, b), Math.min(a, b)), F(v), M(L('Left to right, by place value', 'Soldan sağa, basamak basamak'), P('= {0}', '= {0}', v)), [P('Compensate: round the second number, then correct', 'Telafi: ikinci sayıyı yuvarla, sonra düzelt')].map((x) => M(L('Alternative', 'Alternatif'), x)), 8000, { variant: plus ? 'add4' : 'sub4' }); },
  decimals: (r: Rng) => { const a = r.int(11, 999) / 100, b = r.int(11, 999) / 100, op = r.int(0, 2); const t = op === 0 ? fx(a).add(fx(b)) : op === 1 ? fx(a).sub(fx(b)) : fx(a).mul(fx(r.int(2, 9))); const pr = op === 2 ? P('{0} × {1}', '{0} × {1}', a, t.div(fx(a)).toNumber()) : P(op === 0 ? '{0} + {1}' : '{0} − {1}', op === 0 ? '{0} + {1}' : '{0} − {1}', a, b); return exact(pr, t, M(L('Line up the decimal points', 'Virgülleri hizala'), P('= {0}', '= {0}', t.toNumber())), [], 7000, { variant: 'decimals' }); },
  fracConv: (r: Rng) => { const d = r.pick([2, 4, 5, 8, 16, 20, 25, 40]), k = r.int(1, d - 1); return exact(P('{0}/{1} as a decimal', '{0}/{1} ondalık olarak', k, d), F(k).div(F(d)), M(L('Scale to a power of ten', 'On’un kuvvetine ölçekle'), P('{0}/{1} = {2}', '{0}/{1} = {2}', k, d, k / d)), [], 7000, { variant: 'frac-conv' }); },
  fracOps: (r: Rng) => { const a = F(r.int(1, 7)).div(F(r.int(2, 9))), b = F(r.int(1, 7)).div(F(r.int(2, 9))), mul = r.bool(); const t = mul ? a.mul(b) : a.add(b); return exact(P('{0} {1} {2} (lowest terms a/b)', '{0} {1} {2} (en sade a/b)', a.toString(), mul ? '×' : '+', b.toString()), t, M(mul ? L('Multiply across, cancel', 'Çaprazlama çarp, sadeleştir') : L('Common denominator', 'Ortak payda'), P('= {0}', '= {0}', t.toString())), [], 10000, { variant: 'frac-ops', requireLowestTerms: !t.isInteger(), inputHint: L('Type a/b', 'a/b yazın') }); },
  multistep: (r: Rng) => { const a = r.int(12, 60), b = r.int(12, 60), c = r.int(3, 12), d = r.int(10, 200); return exact(P('({0} + {1}) × {2} − {3}', '({0} + {1}) × {2} − {3}', a, b, c, d), F((a + b) * c - d), M(L('Brackets first', 'Önce parantez'), P('{0} × {1} = {2}', '{0} × {1} = {2}', a + b, c, (a + b) * c), P('− {0} = {1}', '− {0} = {1}', d, (a + b) * c - d)), [], 10000, { variant: 'multistep' }); },
  roots: (r: Rng) => { const cube = r.bool(), k = r.int(cube ? 3 : 11, cube ? 25 : 99); return exact(cube ? P('∛{0}', '∛{0}', k ** 3) : P('√{0}', '√{0}', k * k), F(k), M(L('Last digit + bracket', 'Son rakam + aralık'), P('= {0}', '= {0}', k)), [], 8000, { variant: cube ? 'cbrt' : 'sqrt' }); },
  complexFrac: (r: Rng) => { const a = F(r.int(1, 5)).div(F(r.int(2, 6))), b = F(r.int(1, 5)).div(F(r.int(2, 6))), c = F(r.int(1, 5)).div(F(r.int(2, 6))); const t = a.add(b).div(c); return exact(P('({0} + {1}) ÷ {2} (lowest terms)', '({0} + {1}) ÷ {2} (en sade)', a.toString(), b.toString(), c.toString()), t, M(L('Add, then multiply by the reciprocal', 'Topla, sonra tersiyle çarp'), P('= {0}', '= {0}', t.toString())), [], 14000, { variant: 'complex-frac', requireLowestTerms: !t.isInteger(), inputHint: L('Type a/b', 'a/b yazın') }); },
  mixedOps: (r: Rng) => { const a = r.int(12, 40), b = r.int(12, 40), d = r.int(2, 9), c = d * r.int(5, 40), e = r.int(10, 500); return exact(P('{0} × {1} − {2} ÷ {3} + {4}', '{0} × {1} − {2} ÷ {3} + {4}', a, b, c, d, e), F(a * b - c / d + e), M(L('× and ÷ before + and −', '× ve ÷, + ve −’den önce'), P('{0} − {1} + {2}', '{0} − {1} + {2}', a * b, c / d, e)), [], 14000, { variant: 'mixed-ops' }); },
  annualize: (r: Rng) => { const ret = r.int(5, 120) / 10, d = r.pick([30, 45, 60, 73, 91, 120, 182]); return approx(P('A {0}% return over {1} days. Annualised, simple ACT/365, in percent (±0.01)?', '{1} günde %{0} getiri. Yıllıklandırılmış, basit ACT/365, yüzde (±0.01)?', ret, d), ret * 365 / d, { kind: 'abs', value: 0.01 }, M(L('× 365 / days', '× 365 / gün'), P('{0} × 365/{1}', '{0} × 365/{1}', ret, d)), [], 10000, { variant: 'annualize', unit: 'pct' }); },
  multivar: (r: Rng) => { const x = r.int(2, 12), y = r.int(2, 12), z = r.int(2, 9); return exact(P('If x = {0}, y = {1}, z = {2}: x²·y − 3·y·z + z³', 'x = {0}, y = {1}, z = {2} ise: x²·y − 3·y·z + z³', x, y, z), F(x * x * y - 3 * y * z + z ** 3), M(L('Evaluate term by term', 'Terim terim hesapla'), P('{0} − {1} + {2}', '{0} − {1} + {2}', x * x * y, 3 * y * z, z ** 3)), [], 14000, { variant: 'multivar' }); },
  convention: (r: Rng) => { const n = r.int(1, 20) * 1_000_000, i = r.int(3, 50), d = r.pick([30, 90, 180, 365]); return exact(P('{0} at {1}% simple for {2} days. Interest under ACT/360 minus interest under ACT/365?', '{0}, %{1} basit, {2} gün. ACT/360 faizi eksi ACT/365 faizi?', n, i, d), F(n).mul(F(i)).div(F(100)).mul(F(d)).mul(F(1).div(F(360)).sub(F(1).div(F(365)))), M(L('Same rate, different year length', 'Aynı oran, farklı yıl uzunluğu'), P('{0} × {1}% × {2} × (1/360 − 1/365)', '{0} × %{1} × {2} × (1/360 − 1/365)', n, i, d)), [], 16000, { variant: 'convention' }); },
  sensitivity: (r: Rng) => { const D = r.int(10, 90) / 10, dy = r.pick([-1, 1]) * r.int(5, 150); return approx(P('Modified duration {0}. Yield changes by {1} bp. Approximate % price change (duration only, ±0.01)?', 'Modifiye durasyon {0}. Getiri {1} bp değişiyor. Yaklaşık % fiyat değişimi (yalnız durasyon, ±0.01)?', D, dy > 0 ? `+${dy}` : dy), -D * dy / 100, { kind: 'abs', value: 0.01 }, M(L('ΔP/P ≈ −D × Δy', 'ΔP/P ≈ −D × Δy'), P('−{0} × {1}% = {2}%', '−{0} × %{1} = %{2}', D, dy / 100, -D * dy / 100)), [], 12000, { variant: 'sensitivity', unit: 'pct' }); },
};

type Make = (r: Rng) => Q;
const mix = (...ms: Make[]): Make => (r) => r.pick(ms)(r);
const LV: { spec: LevelSpec; make: Make }[] = [
  { spec: { changes: [L('Single-digit addition and subtraction', 'Tek basamaklı toplama ve çıkarma')] }, make: own.add1 },
  { spec: { changes: [L('Two-digit addition', 'İki basamaklı toplama'), L('Basic multiplication facts', 'Temel çarpım bilgileri')] }, make: mix(own.add2, from(MUL20, 1)) },
  { spec: { changes: [L('Multiplication tables', 'Çarpım tabloları'), L('Simple division', 'Basit bölme')] }, make: mix(from(MUL20, 2), own.divs) },
  { spec: { changes: [L('Two-digit × one-digit', 'İki basamaklı × tek basamaklı'), L('Simple percentages', 'Basit yüzdeler')] }, make: mix(from(MUL20, 4), from(PCT20, 2)) },
  { spec: { changes: [L('Four-digit addition and subtraction', 'Dört basamaklı toplama ve çıkarma'), L('Near-base multiplication', 'Tabana yakın çarpma')] }, make: mix(own.addLarge, from(MUL20, 10)) },
  { spec: { changes: [L('Two-digit × two-digit', 'İki basamaklı × iki basamaklı'), L('Reverse percentages', 'Ters yüzdeler')] }, make: mix(from(MUL20, 5), from(PCT20, 8)) },
  { spec: { changes: [L('Three-digit multiplication', 'Üç basamaklı çarpma'), L('Successive percentage changes', 'Ardışık yüzde değişimleri')] }, make: mix(from(MUL20, 13), from(PCT20, 11)) },
  { spec: { changes: [L('Decimal arithmetic', 'Ondalık aritmetik'), L('Fraction → decimal conversion', 'Kesir → ondalık çevirisi')] }, make: mix(own.decimals, own.fracConv) },
  { spec: { changes: [L('Fraction operations', 'Kesir işlemleri'), L('Multi-step arithmetic', 'Çok adımlı aritmetik')] }, make: mix(own.fracOps, own.multistep) },
  { spec: { changes: [L('Squares and difference of squares', 'Kareler ve kareler farkı'), L('Exact roots', 'Tam kökler'), L('Estimation', 'Tahmin')] }, make: mix(from(MUL20, 9), own.roots, from(EST20, 4)) },
  { spec: { changes: [L('Compound percentages', 'Bileşik yüzdeler'), L('Complex fractions', 'Karmaşık kesirler'), L('Interest arithmetic', 'Faiz aritmetiği')] }, make: mix(from(PCT20, 12), own.complexFrac, from(FIN20, 2)) },
  { spec: { changes: [L('Mixed operations with precedence', 'Öncelikli karma işlemler'), L('Exponentials', 'Üsteller'), L('Approximate roots', 'Yaklaşık kökler')] }, make: mix(own.mixedOps, from(EST20, 10), from(EST20, 8)) },
  { spec: { changes: [L('Annualisation', 'Yıllıklandırma'), L('Discounting', 'İskonto')] }, make: mix(own.annualize, from(FIN20, 3)) },
  { spec: { changes: [L('Logarithm approximations', 'Logaritma yaklaşımları'), L('Compound growth', 'Bileşik büyüme'), L('Multi-variable expressions', 'Çok değişkenli ifadeler')] }, make: mix(from(EST20, 11), from(EST20, 9), own.multivar) },
  { spec: { changes: [L('Day-count convention comparisons', 'Gün sayımı konvansiyonu karşılaştırmaları'), L('Futures basis', 'Vadeli baz')] }, make: mix(own.convention, from(FIN20, 6)) },
  { spec: { changes: [L('FX conversion', 'Döviz çevirisi'), L('Implied yields', 'Zımni getiriler'), L('Execution cost with commission', 'Komisyonlu icra maliyeti')] }, make: mix(from(FIN20, 4), from(FIN20, 8), from(BIDASK20, 13)) },
  { spec: { changes: [L('Advanced approximation', 'İleri yaklaşım'), L('Numerical sensitivity (duration)', 'Sayısal duyarlılık (durasyon)')] }, make: mix(from(EST20, 17), from(EST20, 18), own.sensitivity) },
  { spec: { changes: [L('Combined financial percentages', 'Birleşik finansal yüzdeler'), L('Net carry after costs', 'Maliyet sonrası net taşıma')] }, make: mix(from(PCT20, 19), from(FIN20, 19)) },
  { spec: { changes: [L('Dependent multi-step calculations: hedged returns, shortfall, sequential Bayes', 'Bağımlı çok adımlı hesaplar: hedge edilmiş getiri, uygulama açığı, ardışık Bayes')] }, make: mix(from(FIN20, 20), from(BIDASK20, 19), from(PROB20, 11)) },
  { spec: { changes: [L('Mixed challenge: estimation, percentages, probability and finance at their highest levels', 'Karma meydan okuma: en üst seviyelerinde tahmin, yüzde, olasılık ve finans')] }, make: mix(from(EST20, 20), from(PCT20, 20), from(PROB20, 19), from(FIN20, 18)) },
];

export const MM20: Game20 = {
  id: 'g20:mm', version: '1', cat: 'math', category: 'arithmetic',
  name: L('Mental Mathematics — 20-level curriculum', 'Zihinsel Matematik — 20 seviyeli müfredat'),
  desc: L('One path from single-digit sums to multi-step quantitative problems.', 'Tek basamaklı toplamlardan çok adımlı nicel problemlere tek bir yol.'),
  dimensions: [L('Operations and number of steps', 'İşlemler ve adım sayısı'), L('Number size and decimals/fractions', 'Sayı büyüklüğü ve ondalık/kesir'), L('Financial conventions', 'Finansal konvansiyonlar')],
  levels: LV.map((x) => x.spec),
  make: (r, level) => LV[Math.max(1, Math.min(20, level)) - 1].make(r),
  guide: {
    overview: L('A curriculum: each level mixes the skills listed for it. Use Adaptive mode to be moved along automatically.', 'Bir müfredat: her seviye kendisi için listelenen becerileri karıştırır. Otomatik ilerlemek için Uyarlanabilir modu kullanın.'),
    trains: [L('Breadth of mental calculation', 'Zihinsel hesaplamanın genişliği'), L('Switching between methods', 'Yöntemler arasında geçiş')],
    objective: L('Answer each question in the format it states.', 'Her soruyu belirttiği biçimde cevaplayın.'),
    rules: [L('Exact questions need the exact value; approximate ones state their tolerance.', 'Kesin sorular kesin değeri ister; yaklaşık olanlar toleranslarını belirtir.')],
    steps: [L('Read the question and its required format.', 'Soruyu ve istenen biçimi okuyun.'), L('Calculate mentally.', 'Zihinden hesaplayın.'), L('Submit, then study the method shown.', 'Gönderin, sonra gösterilen yöntemi inceleyin.')],
    scoring: [L('One point per correct answer; results are recorded per level and per question type.', 'Doğru cevap başına bir puan; sonuçlar seviye ve soru tipi başına kaydedilir.')],
    mistakes: [L('Ignoring the requested unit or precision.', 'İstenen birimi veya hassasiyeti göz ardı etmek.')],
    techniques: [L('Open the specialised game (Multiplication, Percentages…) to drill one skill.', 'Tek bir beceriyi çalışmak için özel oyunu (Çarpma, Yüzdeler…) açın.')],
  },
};
