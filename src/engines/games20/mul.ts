/** Multiplication — 20 levels. Always multiplication; levels change the structure and the method. */
import type { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';
import { exact, F, M } from '../math/generators';
import type { Game20, LevelSpec, Q } from './types';

const X = (a: number | string, b: number | string) => Lf('{0} × {1}', '{0} × {1}', a, b);
const P = (en: string, tr: string, ...a: (number | string)[]) => Lf(en, tr, ...a);
const ex = (prompt: L, a: number, b: number, steps: L[], title: L, alt: L[] = [], ms = 6000): Q =>
  exact(prompt, F(a).mul(F(b)), M(title, ...steps), alt.length ? [M(L('Alternative', 'Alternatif'), ...alt)] : [], ms, { variant: title.en });

type Make = (r: Rng) => Q;
const LV: { spec: LevelSpec; make: Make }[] = [
  { spec: { changes: [L('One factor 2–5, the other 2–9', 'Bir çarpan 2–5, diğeri 2–9'), L('Times-table recall', 'Çarpım tablosu hatırlama')] },
    make: (r) => { const a = r.int(2, 5), b = r.int(2, 9); return ex(X(a, b), a, b, [P('{0} × {1} = {2} (table)', '{0} × {1} = {2} (tablo)', a, b, a * b)], L('Table fact', 'Tablo bilgisi'), [], 3000); } },
  { spec: { changes: [L('Full tables 6–9 × 6–9', 'Tam tablolar 6–9 × 6–9'), L('The facts most people mix up (7 × 8, 6 × 9…)', 'En çok karıştırılanlar (7 × 8, 6 × 9…)')] },
    make: (r) => { const a = r.int(6, 9), b = r.int(6, 9); return ex(X(a, b), a, b, [P('{0} × {1} = {0} × 10 − {0} × {3} = {2}', '{0} × {1} = {0} × 10 − {0} × {3} = {2}', a, b, a * b, 10 - b)], L('Anchor on × 10', '× 10’a dayan'), [], 3500); } },
  { spec: { changes: [L('× 5, × 10, × 11 with a two-digit number', 'İki basamaklı sayıyla × 5, × 10, × 11'), L('Rules: halve then × 10; split-and-sum for × 11', 'Kurallar: yarıla sonra × 10; × 11 için ayır-topla')] },
    make: (r) => {
      const a = r.int(12, 98), k = r.pick([5, 10, 11]);
      if (k === 11) { const d1 = Math.floor(a / 10), d2 = a % 10; return ex(X(a, 11), a, 11, [P('Outer digits {0} _ {1}; middle = {0} + {1} = {2}', 'Dış rakamlar {0} _ {1}; orta = {0} + {1} = {2}', d1, d2, d1 + d2), P('Carry if the middle ≥ 10 → {0}', 'Orta ≥ 10 ise elde → {0}', a * 11)], L('× 11 split-and-sum', '× 11 ayır-topla')); }
      if (k === 5) return ex(X(a, 5), a, 5, [P('{0} × 10 = {1}', '{0} × 10 = {1}', a, a * 10), P('÷ 2 = {0}', '÷ 2 = {0}', a * 5)], L('× 5 = × 10 ÷ 2', '× 5 = × 10 ÷ 2'));
      return ex(X(a, 10), a, 10, [P('Append a zero: {0}', 'Sona sıfır ekle: {0}', a * 10)], L('Place value', 'Basamak değeri'), [], 2500);
    } },
  { spec: { changes: [L('Two-digit × one-digit', 'İki basamaklı × tek basamaklı'), L('Distribution: tens and units separately', 'Dağılma: onlar ve birler ayrı')] },
    make: (r) => { const a = r.int(13, 97), b = r.int(3, 9), t = Math.floor(a / 10) * 10, u = a % 10; return ex(X(a, b), a, b, [P('{0} × {1} = {2}', '{0} × {1} = {2}', t, b, t * b), P('{0} × {1} = {2}', '{0} × {1} = {2}', u, b, u * b), P('{0} + {1} = {2}', '{0} + {1} = {2}', t * b, u * b, a * b)], L('Distribution', 'Dağılma özelliği')); } },
  { spec: { changes: [L('Two-digit × two-digit, both 11–29 (e.g. 17 × 24)', 'İki basamaklı × iki basamaklı, ikisi de 11–29 (örn. 17 × 24)'), L('Split one factor into tens and units', 'Bir çarpanı onlar ve birlere ayırma')] },
    make: (r) => { const a = r.int(11, 29), b = r.int(11, 29), t = Math.floor(b / 10) * 10; return ex(X(a, b), a, b, [P('{0} × {1} = {2}', '{0} × {1} = {2}', a, t, a * t), P('{0} × {1} = {2}', '{0} × {1} = {2}', a, b - t, a * (b - t)), P('Sum = {0}', 'Toplam = {0}', a * b)], L('Partial products', 'Kısmi çarpımlar'), [P('Cross method: ({0}×{1}) tens, cross terms, units', 'Çapraz yöntem: ({0}×{1}) onlar, çapraz terimler, birler', Math.floor(a / 10), Math.floor(b / 10))], 9000); } },
  { spec: { changes: [L('× 25 and × 50 with two- or three-digit numbers', 'İki-üç basamaklı sayılarla × 25 ve × 50'), L('Rewrite as × 100 ÷ 4 or × 100 ÷ 2', '× 100 ÷ 4 veya × 100 ÷ 2 olarak yaz')] },
    make: (r) => { const k = r.pick([25, 50]), a = r.int(12, 480); return ex(X(a, k), a, k, [P('{0} × 100 = {1}', '{0} × 100 = {1}', a, a * 100), P('÷ {0} = {1}', '÷ {0} = {1}', 100 / k, a * k)], L(k === 25 ? '× 25 = × 100 ÷ 4' : '× 50 = × 100 ÷ 2', k === 25 ? '× 25 = × 100 ÷ 4' : '× 50 = × 100 ÷ 2')); } },
  { spec: { changes: [L('Even number × a multiple of 5 (e.g. 16 × 35)', 'Çift sayı × 5’in katı (örn. 16 × 35)'), L('Doubling and halving until one factor is round', 'Bir çarpan yuvarlak olana kadar ikiye katlama-yarılama')] },
    make: (r) => { const a = 2 * r.int(6, 49), b = 5 * (2 * r.int(2, 19) + 1); return ex(X(a, b), a, b, [P('Halve {0} → {1}, double {2} → {3}', '{0} yarıla → {1}, {2} ikiye katla → {3}', a, a / 2, b, b * 2), P('{0} × {1} = {2}', '{0} × {1} = {2}', a / 2, b * 2, a * b)], L('Doubling and halving', 'İkiye katlama ve yarılama'), [], 7000); } },
  { spec: { changes: [L('Squares: numbers ending in 5 and numbers near 50', 'Kareler: 5 ile biten ve 50’ye yakın sayılar'), L('n5² = n(n+1)|25 and (50 ± d)² = 2500 ± 100d + d²', 'n5² = n(n+1)|25 ve (50 ± d)² = 2500 ± 100d + d²')] },
    make: (r) => {
      if (r.bool()) { const n = r.int(1, 19), a = 10 * n + 5; return ex(X(a, a), a, a, [P('{0} × {1} = {2}, then append 25', '{0} × {1} = {2}, sonra 25 ekle', n, n + 1, n * (n + 1)), P('= {0}', '= {0}', a * a)], L('Square ending in 5', '5 ile biten kare')); }
      const d = r.int(1, 9) * (r.bool() ? 1 : -1), a = 50 + d; return ex(X(a, a), a, a, [P('2500 {0} 100 × {1} + {1}²', '2500 {0} 100 × {1} + {1}²', d > 0 ? '+' : '−', Math.abs(d)), P('= {0}', '= {0}', a * a)], L('Square near 50', '50’ye yakın kare'), [], 7000);
    } },
  { spec: { changes: [L('Two numbers equally spaced around a round number (e.g. 48 × 52)', 'Yuvarlak bir sayının iki yanında eşit uzaklıkta iki sayı (örn. 48 × 52)'), L('Difference of squares (m − d)(m + d) = m² − d²', 'Kareler farkı (m − d)(m + d) = m² − d²')] },
    make: (r) => { const m = 10 * r.int(3, 12), d = r.int(1, 9), a = m - d, b = m + d; return ex(X(a, b), a, b, [P('{0} = {1} − {2}, {3} = {1} + {2}', '{0} = {1} − {2}, {3} = {1} + {2}', a, m, d, b), P('{0}² − {1}² = {2} − {3} = {4}', '{0}² − {1}² = {2} − {3} = {4}', m, d, m * m, d * d, a * b)], L('Difference of squares', 'Kareler farkı'), [P('Why: (m−d)(m+d) = m² + md − md − d²', 'Neden: (m−d)(m+d) = m² + md − md − d²')], 8000); } },
  { spec: { changes: [L('Both factors near 100 (e.g. 97 × 104)', 'İki çarpan da 100’e yakın (örn. 97 × 104)'), L('Near-base: (100 + a)(100 + b) = 100(100 + a + b) + ab', 'Tabana yakın: (100 + a)(100 + b) = 100(100 + a + b) + ab')] },
    make: (r) => { const da = r.int(-9, 12) || 3, db = r.int(-9, 12) || -2, a = 100 + da, b = 100 + db; return ex(X(a, b), a, b, [P('Deviations {0} and {1}', 'Sapmalar {0} ve {1}', da, db), P('Cross: {0} + ({1}) = {2} → ×100 = {3}', 'Çapraz: {0} + ({1}) = {2} → ×100 = {3}', a, db, a + db, (a + db) * 100), P('Product of deviations {0} → {1}', 'Sapmaların çarpımı {0} → {1}', da * db, a * b)], L('Near-base multiplication', 'Tabana yakın çarpma'), [], 9000); } },
  { spec: { changes: [L('× 99 and × 999 with two- and three-digit numbers', 'İki-üç basamaklı sayılarla × 99 ve × 999'), L('Compensation: × 100 − × 1, × 1000 − × 1', 'Telafi: × 100 − × 1, × 1000 − × 1')] },
    make: (r) => { const k = r.pick([99, 999]), a = r.int(13, 899); return ex(X(a, k), a, k, [P('{0} × {1} = {2}', '{0} × {1} = {2}', a, k + 1, a * (k + 1)), P('− {0} = {1}', '− {0} = {1}', a, a * k)], L('Compensation', 'Telafi'), [], 8000); } },
  { spec: { changes: [L('× 125 and × 75 (e.g. 136 × 125)', '× 125 ve × 75 (örn. 136 × 125)'), L('125 = 1000/8, 75 = 3/4 × 100', '125 = 1000/8, 75 = 3/4 × 100')] },
    make: (r) => { const k = r.pick([125, 75]); const a = k === 125 ? 8 * r.int(3, 60) + r.pick([0, 0, 4]) : 4 * r.int(4, 90); return ex(X(a, k), a, k, k === 125 ? [P('{0} × 1000 = {1}', '{0} × 1000 = {1}', a, a * 1000), P('÷ 8 = {0}', '÷ 8 = {0}', a * 125)] : [P('{0} ÷ 4 = {1}', '{0} ÷ 4 = {1}', a, a / 4), P('× 3 = {0}, × 100 = {1}', '× 3 = {0}, × 100 = {1}', (3 * a) / 4, a * 75)], L(k === 125 ? '× 125 = × 1000 ÷ 8' : '× 75 = × 3/4 × 100', k === 125 ? '× 125 = × 1000 ÷ 8' : '× 75 = × 3/4 × 100'), [], 9000); } },
  { spec: { changes: [L('Three-digit × one- or two-digit (e.g. 347 × 14)', 'Üç basamaklı × bir-iki basamaklı (örn. 347 × 14)'), L('Three or four partial products to hold in memory', 'Akılda tutulacak üç-dört kısmi çarpım')] },
    make: (r) => { const a = r.int(123, 989), b = r.bool() ? r.int(3, 9) : r.int(12, 19); const h = Math.floor(a / 100) * 100, rest = a - h; return ex(X(a, b), a, b, [P('{0} × {1} = {2}', '{0} × {1} = {2}', h, b, h * b), P('{0} × {1} = {2}', '{0} × {1} = {2}', rest, b, rest * b), P('{0} + {1} = {2}', '{0} + {1} = {2}', h * b, rest * b, a * b)], L('Split the hundreds', 'Yüzlükleri ayır'), [], 12000); } },
  { spec: { changes: [L('Two-digit × two-digit, any digits (e.g. 67 × 83)', 'İki basamaklı × iki basamaklı, herhangi rakamlar (örn. 67 × 83)'), L('Pick the method: factoring, near-round or cross multiplication', 'Yöntemi seç: çarpanlara ayırma, yuvarlağa yakın veya çapraz çarpma')] },
    make: (r) => {
      if (r.bool()) { const a = r.pick([12, 14, 15, 16, 18, 24, 25, 27, 32, 35, 36, 45, 48, 54, 56, 63, 64, 72]), b = r.pick([15, 18, 24, 25, 35, 45, 75]); const f = [9, 8, 6, 5, 4, 3].find((k) => b % k === 0) ?? 1; return ex(X(a, b), a, b, [P('{0} = {1} × {2}', '{0} = {1} × {2}', b, f, b / f), P('{0} × {1} = {2}, × {3} = {4}', '{0} × {1} = {2}, × {3} = {4}', a, f, a * f, b / f, a * b)], L('Factoring', 'Çarpanlara ayırma'), [], 10000); }
      const a = r.int(41, 98), b = r.int(41, 98); return ex(X(a, b), a, b, [P('Tens × tens: {0}', 'Onlar × onlar: {0}', Math.floor(a / 10) * Math.floor(b / 10) * 100), P('Cross terms: {0}', 'Çapraz terimler: {0}', (Math.floor(a / 10) * (b % 10) + (a % 10) * Math.floor(b / 10)) * 10), P('Units: {0} → total {1}', 'Birler: {0} → toplam {1}', (a % 10) * (b % 10), a * b)], L('Cross multiplication', 'Çapraz çarpma'), [], 12000);
    } },
  { spec: { changes: [L('Three-digit × three-digit where one factor is near a round hundred (e.g. 248 × 396)', 'Bir çarpanı yuvarlak yüzlüğe yakın üç × üç basamaklı (örn. 248 × 396)'), L('Compensation with a large product', 'Büyük çarpımla telafi')] },
    make: (r) => { const a = r.int(112, 989), R = 100 * r.int(2, 9), d = r.int(1, 6) * (r.bool() ? 1 : -1), b = R - d; return ex(X(a, b), a, b, [P('{0} = {1} {2} {3}', '{0} = {1} {2} {3}', b, R, d > 0 ? '−' : '+', Math.abs(d)), P('{0} × {1} = {2}', '{0} × {1} = {2}', a, R, a * R), P('{0} {1} {2} × {3} = {4}', '{0} {1} {2} × {3} = {4}', a * R, d > 0 ? '−' : '+', a, Math.abs(d), a * b)], L('Round and compensate', 'Yuvarla ve telafi et'), [], 18000); } },
  { spec: { changes: [L('Three-digit pairs symmetric around a round number, or both near 1000', 'Yuvarlak sayı etrafında simetrik üç basamaklı çiftler veya ikisi de 1000’e yakın'), L('Difference of squares / near-base at scale', 'Ölçekte kareler farkı / tabana yakın')] },
    make: (r) => {
      if (r.bool()) { const m = 10 * r.int(11, 60), d = r.int(1, 9) + (r.bool() ? 10 : 0), a = m - d, b = m + d; return ex(X(a, b), a, b, [P('{0}² − {1}² = {2} − {3}', '{0}² − {1}² = {2} − {3}', m, d, m * m, d * d), P('= {0}', '= {0}', a * b)], L('Difference of squares', 'Kareler farkı'), [], 14000); }
      const da = r.int(-12, 15) || 4, db = r.int(-12, 15) || -3, a = 1000 + da, b = 1000 + db; return ex(X(a, b), a, b, [P('({0} + ({1})) × 1000 = {2}', '({0} + ({1})) × 1000 = {2}', a, db, (a + db) * 1000), P('+ ({0}) × ({1}) = {2}', '+ ({0}) × ({1}) = {2}', da, db, a * b)], L('Near-base 1000', '1000 tabanına yakın'), [], 14000);
    } },
  { spec: { changes: [L('Decimal products (e.g. 3.4 × 2.7, 12.5 × 0.64)', 'Ondalık çarpımlar (örn. 3,4 × 2,7, 12,5 × 0,64)'), L('Multiply as integers, then place the decimal point', 'Tam sayı gibi çarp, sonra virgülü yerleştir')] },
    make: (r) => {
      const a = r.int(11, 99) / 10, b = r.pick([r.int(11, 99) / 10, r.int(11, 99) / 100, 0.25, 0.125, 1.5, 0.75]);
      const sa = String(a), sb = String(b), dp = (sa.split('.')[1]?.length ?? 0) + (sb.split('.')[1]?.length ?? 0);
      const ia = Math.round(a * 10 ** (sa.split('.')[1]?.length ?? 0)), ib = Math.round(b * 10 ** (sb.split('.')[1]?.length ?? 0));
      return exact(X(a, b), F(sa).mul(F(sb)), M(L('Integers first, decimals last', 'Önce tam sayı, sonra ondalık'), P('{0} × {1} = {2}', '{0} × {1} = {2}', ia, ib, ia * ib), P('{0} decimal places in total → {1}', 'Toplam {0} ondalık basamak → {1}', dp, F(sa).mul(F(sb)).toNumber())), [M(L('Sanity check', 'Makullük kontrolü'), P('≈ {0} × {1} ≈ {2}', '≈ {0} × {1} ≈ {2}', Math.round(a), +b.toFixed(1), +(Math.round(a) * b).toFixed(1)))], 12000, { variant: 'decimal' });
    } },
  { spec: { changes: [L('Four-digit × two-digit (e.g. 4,375 × 24)', 'Dört basamaklı × iki basamaklı (örn. 4.375 × 24)'), L('Long chains of partial products; spot hidden structure (× 25, × 125, factors)', 'Uzun kısmi çarpım zincirleri; gizli yapıyı yakala (× 25, × 125, çarpanlar)')] },
    make: (r) => { const a = r.int(1012, 9875), b = r.int(12, 48), th = Math.floor(a / 1000) * 1000, rest = a - th; return ex(X(a, b), a, b, [P('{0} × {1} = {2}', '{0} × {1} = {2}', th, b, th * b), P('{0} × {1} = {2}', '{0} × {1} = {2}', rest, b, rest * b), P('Sum = {0}', 'Toplam = {0}', a * b)], L('Split the thousands', 'Binlikleri ayır'), [P('Check divisibility: if {0} is a multiple of 4, use × 25 tricks', 'Bölünebilirliği kontrol et: {0} 4’ün katıysa × 25 kısayolları', b)], 22000); } },
  { spec: { changes: [L('Three-digit × three-digit with no convenient structure (e.g. 487 × 613)', 'Kolay yapısı olmayan üç × üç basamaklı (örn. 487 × 613)'), L('Working-memory load: three partial products of up to six digits', 'Çalışma belleği yükü: altı basamağa kadar üç kısmi çarpım')] },
    make: (r) => { const a = r.int(311, 989), b = r.int(311, 989), h = Math.floor(b / 100) * 100, t = Math.floor((b % 100) / 10) * 10, u = b % 10; return ex(X(a, b), a, b, [P('{0} × {1} = {2}', '{0} × {1} = {2}', a, h, a * h), P('{0} × {1} = {2}', '{0} × {1} = {2}', a, t, a * t), P('{0} × {1} = {2}', '{0} × {1} = {2}', a, u, a * u), P('Sum = {0}', 'Toplam = {0}', a * b)], L('Three partial products', 'Üç kısmi çarpım'), [], 30000); } },
  { spec: { changes: [L('Four-digit pairs around a round thousand (e.g. 4,987 × 5,013), three-factor products, or decimal 3-digit × 3-digit', 'Yuvarlak bin etrafında dört basamaklı çiftler (örn. 4.987 × 5.013), üç çarpanlı çarpımlar veya ondalık 3 × 3 basamak'), L('Choose the structure before calculating', 'Hesaplamadan önce yapıyı seç')] },
    make: (r) => {
      const v = r.int(0, 2);
      if (v === 0) { const m = 1000 * r.int(2, 9), d = r.int(3, 49), a = m - d, b = m + d; return ex(X(a, b), a, b, [P('({0} − {1})({0} + {1}) = {0}² − {1}²', '({0} − {1})({0} + {1}) = {0}² − {1}²', m, d), P('{0} − {1} = {2}', '{0} − {1} = {2}', m * m, d * d, a * b)], L('Difference of squares', 'Kareler farkı'), [], 20000); }
      if (v === 1) { const a = r.int(12, 48), b = r.pick([25, 125, 15, 45, 75]), c = r.int(12, 64); const prompt = Lf('{0} × {1} × {2}', '{0} × {1} × {2}', a, b, c); return exact(prompt, F(a * b * c), M(L('Reorder to create round numbers', 'Yuvarlak sayı oluşturmak için yeniden sırala'), P('Pair {0} with the factor that makes a round number', '{0} sayısını yuvarlak sayı yapan çarpanla eşleştir', b), P('= {0}', '= {0}', a * b * c)), [], 22000, { variant: 'three-factor' }); }
      const a = r.int(111, 999) / 100, b = r.int(111, 999) / 100, sa = String(a), sb = String(b);
      return exact(X(a, b), F(sa).mul(F(sb)), M(L('Integers, then four decimal places', 'Tam sayılar, sonra dört ondalık basamak'), P('{0} × {1} = {2}', '{0} × {1} = {2}', Math.round(a * 100), Math.round(b * 100), Math.round(a * 100) * Math.round(b * 100)), P('÷ 10 000 = {0}', '÷ 10 000 = {0}', F(sa).mul(F(sb)).toNumber())), [], 30000, { variant: 'decimal3x3' });
    } },
];

export const MUL20: Game20 = {
  id: 'g20:mul', version: '1', cat: 'math', category: 'arithmetic',
  name: L('Multiplication', 'Çarpma'),
  desc: L('Multiplication only — from times tables to four-digit products; each level adds a new structure and method.', 'Yalnızca çarpma — çarpım tablosundan dört basamaklı çarpımlara; her seviye yeni bir yapı ve yöntem ekler.'),
  dimensions: [L('Number of digits', 'Basamak sayısı'), L('Calculation structure (near-base, difference of squares, compensation…)', 'Hesaplama yapısı (tabana yakın, kareler farkı, telafi…)'), L('Partial products to hold in memory', 'Akılda tutulacak kısmi çarpımlar'), L('Decimals', 'Ondalıklar')],
  levels: LV.map((x) => x.spec),
  make: (r, level) => LV[Math.max(1, Math.min(20, level)) - 1].make(r),
  guide: {
    overview: L('Solve one multiplication at a time, in your head, and type the exact product.', 'Her seferinde bir çarpmayı zihninizde çözün ve kesin sonucu yazın.'),
    trains: [L('Fast exact multiplication', 'Hızlı kesin çarpma'), L('Recognising structure that makes a product easy', 'Çarpımı kolaylaştıran yapıyı tanıma'), L('Working memory for partial products', 'Kısmi çarpımlar için çalışma belleği')],
    objective: L('Type the exact product. No calculator, no paper.', 'Kesin çarpımı yazın. Hesap makinesi ve kâğıt yok.'),
    rules: [L('Answers must be exact; thousands separators are optional.', 'Cevaplar kesin olmalı; binlik ayırıcı isteğe bağlıdır.'), L('Decimal answers accept . or , as the decimal mark.', 'Ondalık cevaplarda ondalık işaret olarak . veya , kabul edilir.'), L('There is no timer unless you switch on time pressure.', 'Süre baskısını açmadıkça zamanlayıcı yoktur.')],
    steps: [L('Read the two factors and look for a structure (near 100, symmetric pair, × 25…).', 'İki çarpanı okuyun ve bir yapı arayın (100’e yakın, simetrik çift, × 25…).'), L('Calculate mentally.', 'Zihinden hesaplayın.'), L('Type the product and press Enter (or the ✓ key on the keypad).', 'Çarpımı yazın ve Enter’a (veya tuş takımındaki ✓’e) basın.'), L('Read the method shown after the answer, then press Next.', 'Cevaptan sonra gösterilen yöntemi okuyun, sonra İleri’ye basın.')],
    scoring: [L('One point per correct answer; accuracy and median time are recorded per level.', 'Doğru cevap başına bir puan; doğruluk ve medyan süre seviye başına kaydedilir.'), L('A wrong answer is saved to the Mistake Notebook with the exact question.', 'Yanlış cevap tam soruyla Hata Defteri’ne kaydedilir.')],
    mistakes: [L('Dropping a zero in partial products (× 10 vs × 100).', 'Kısmi çarpımlarda sıfır düşürmek (× 10 ile × 100).'), L('Wrong sign of the compensation term (+ instead of −).', 'Telafi teriminin işaretini karıştırmak (− yerine +).'), L('Misplacing the decimal point.', 'Virgülü yanlış yere koymak.')],
    techniques: [L('Difference of squares for symmetric pairs.', 'Simetrik çiftler için kareler farkı.'), L('Near-base for factors close to 100 or 1000.', '100 veya 1000’e yakın çarpanlar için tabana yakın yöntem.'), L('Compensation for × 99, × 999 and near-round factors.', '× 99, × 999 ve yuvarlağa yakın çarpanlar için telafi.'), L('× 25 = × 100 ÷ 4; × 125 = × 1000 ÷ 8.', '× 25 = × 100 ÷ 4; × 125 = × 1000 ÷ 8.')],
  },
};
