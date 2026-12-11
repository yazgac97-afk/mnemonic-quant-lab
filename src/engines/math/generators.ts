/**
 * Quick Math question generators. Every generator:
 *   - is deterministic given (rng, level),
 *   - computes its truth with exact rational arithmetic (Fraction) or, for genuine
 *     approximation tasks, with double precision and an explicit tolerance,
 *   - ships the fastest reliable mental method plus alternatives, with the actual
 *     numbers of the question substituted into each step (EN + TR).
 */
import { Fraction } from '../../core/fraction';
import type { Rng } from '../../core/rng';
import { L, Lf, fmtNum, type Lang } from '../../i18n/core';
import type { Generator, MathQuestion, Method, Tolerance } from './types';

type Q = Omit<MathQuestion, 'gen' | 'category' | 'seed' | 'level'>;
export const F = (x: number | string) => Fraction.from(x);
export const M = (title: L, ...steps: L[]): Method => ({ title, steps });
export const tierOf = (level: number, cuts: number[]) => cuts.filter((c) => level >= c).length; // 0..cuts.length

export function showFraction(f: Fraction): L {
  const fmt = (lang: Lang) => {
    if (f.isInteger() || f.terminates()) return fmtNum(f.toNumber(), lang, 10);
    return `${f.toString()} ≈ ${fmtNum(f.toNumber(), lang, 4)}`;
  };
  return { en: fmt('en'), tr: fmt('tr') };
}

export function exact(prompt: L, truth: Fraction, fastest: Method, alternatives: Method[], targetMs: number, extra: Partial<Q> = {}): Q {
  return {
    prompt,
    exact: truth,
    value: truth.toNumber(),
    answerText: showFraction(truth),
    unit: 'plain',
    tolerance: { kind: 'exact' },
    nature: 'exact',
    fastest,
    alternatives,
    targetMs,
    ...extra,
  };
}

export function approx(prompt: L, value: number, tol: Tolerance, fastest: Method, alternatives: Method[], targetMs: number, extra: Partial<Q> = {}): Q {
  const dp = tol.kind === 'abs' ? Math.max(2, Math.ceil(-Math.log10(tol.value)) + 1) : 4;
  return {
    prompt,
    exact: null,
    value,
    answerText: Lf('{0}', '{0}', +value.toFixed(dp)),
    unit: 'plain',
    tolerance: tol,
    nature: 'approximation',
    fastest,
    alternatives,
    targetMs,
    ...extra,
  };
}

/** Split a positive integer into place-value parts: 478 → [400, 70, 8] (zeros dropped). */
function placeParts(n: number): number[] {
  const s = String(n);
  return s
    .split('')
    .map((d, i) => +d * 10 ** (s.length - 1 - i))
    .filter((x) => x !== 0);
}
function roundUpTo(n: number): number {
  const p = 10 ** Math.max(1, String(n).length - 1);
  return Math.ceil(n / p) * p;
}

// ------------------------------------------------------------------------ ARITHMETIC
const add: Generator = {
  id: 'add',
  category: 'arithmetic',
  name: L('Addition', 'Toplama'),
  minLevel: 1,
  make(rng, level) {
    const t = tierOf(level, [3, 5, 7, 9, 12, 15, 18]);
    const [da, db] = [[2, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5], [6, 5], [6, 6]][t];
    const a = rng.digits(da);
    const b = rng.digits(db);
    const parts = placeParts(b);
    let run = a;
    const steps = parts.map((p) => {
      run += p;
      return Lf('+ {0} → {1}', '+ {0} → {1}', p, run);
    });
    const up = roundUpTo(b);
    return exact(
      Lf('{0} + {1}', '{0} + {1}', a, b),
      F(a + b),
      M(L('Left-to-right by place value', 'Basamak değerine göre soldan sağa'), Lf('Start from {0}; add {1} one place at a time, largest first.', '{0} ile başlayın; {1} sayısını en büyük basamaktan başlayarak ekleyin.', a, b), ...steps),
      [
        M(
          L('Compensation', 'Telafi yöntemi'),
          Lf('Round {0} up to {1} (easy to add).', '{0} sayısını {1} sayısına yuvarlayın (eklemesi kolay).', b, up),
          Lf('{0} + {1} = {2}', '{0} + {1} = {2}', a, up, a + up),
          Lf('Subtract the overshoot {0}: {1}', 'Fazlalığı ({0}) çıkarın: {1}', up - b, a + b)
        ),
      ],
      2500 + t * 1500
    );
  },
};

const sub: Generator = {
  id: 'sub',
  category: 'arithmetic',
  name: L('Subtraction', 'Çıkarma'),
  minLevel: 1,
  make(rng, level) {
    const t = tierOf(level, [3, 5, 7, 9, 12, 15, 18]);
    const [da, db] = [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5], [6, 5]][t];
    let a = rng.digits(da);
    let b = rng.digits(db);
    if (b > a) [a, b] = [b, a];
    if (a === b) a += rng.int(1, 9);
    const up = roundUpTo(b);
    return exact(
      Lf('{0} − {1}', '{0} − {1}', a, b),
      F(a - b),
      M(
        L('Compensation (subtract a round number)', 'Telafi (yuvarlak sayı çıkarma)'),
        Lf('Round {0} up to {1}.', '{0} sayısını {1} sayısına yuvarlayın.', b, up),
        Lf('{0} − {1} = {2}', '{0} − {1} = {2}', a, up, a - up),
        Lf('Add back {0}: {1}', '{0} geri ekleyin: {1}', up - b, a - b)
      ),
      [
        M(
          L('Count up (shopkeeper method)', 'Yukarı sayma (bakkal yöntemi)'),
          Lf('From {0} to {1} is {2}.', '{0} sayısından {1} sayısına {2}.', b, up, up - b),
          Lf('From {0} to {1} is {2}.', '{0} sayısından {1} sayısına {2}.', up, a, a - up),
          Lf('Total distance: {0}', 'Toplam fark: {0}', a - b)
        ),
      ],
      2500 + t * 1500
    );
  },
};

const mul: Generator = {
  id: 'mul',
  category: 'arithmetic',
  name: L('Multiplication', 'Çarpma'),
  minLevel: 1,
  make(rng, level) {
    const t = tierOf(level, [3, 5, 7, 9, 12, 15, 18]);
    const [da, db] = [[2, 1], [3, 1], [2, 2], [3, 2], [4, 2], [3, 3], [4, 3], [5, 3]][t];
    const a = rng.digits(da);
    const b = rng.digits(db);
    const bt = Math.floor(b / 10) * 10;
    const bu = b % 10;
    const steps: L[] =
      db === 1
        ? placeParts(a).map((p) => Lf('{0} × {1} = {2}', '{0} × {1} = {2}', p, b, p * b))
        : [Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, bt, a * bt), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, bu, a * bu)];
    const alt: Method[] = [];
    const near = Math.round(b / 10) * 10;
    if (db >= 2 && near !== b) {
      alt.push(
        M(
          L('Round and adjust', 'Yuvarla ve düzelt'),
          Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, near, a * near),
          Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, Math.abs(near - b), a * Math.abs(near - b)),
          Lf('{0} {1} {2} = {3}', '{0} {1} {2} = {3}', a * near, near > b ? '−' : '+', a * Math.abs(near - b), a * b)
        )
      );
    }
    return exact(
      Lf('{0} × {1}', '{0} × {1}', a, b),
      F(a * b),
      M(L('Distributive split', 'Dağılma özelliği ile bölme'), ...steps, Lf('Sum the partial products: {0}', 'Kısmi çarpımları toplayın: {0}', a * b)),
      alt,
      3000 + t * 3000
    );
  },
};

const div: Generator = {
  id: 'div',
  category: 'arithmetic',
  name: L('Division', 'Bölme'),
  minLevel: 1,
  make(rng, level) {
    const t = tierOf(level, [3, 5, 7, 9, 12, 15, 18]);
    if (t >= 3 && rng.bool(0.5)) {
      // terminating decimal results
      const d = rng.pick([4, 8, 16, 20, 25, 40, 125]);
      const n = rng.int(d + 1, d * (t >= 5 ? 400 : 30));
      const res = F(n).div(d);
      return exact(
        Lf('{0} ÷ {1}  (decimal)', '{0} ÷ {1}  (ondalık)', n, d),
        res,
        M(
          L('Split into whole part and known fraction', 'Tam kısım ve bilinen kesre ayırın'),
          Lf('{0} = {1} × {2} + {3}', '{0} = {1} × {2} + {3}', n, d, Math.floor(n / d), n % d),
          Lf('{0}/{1} = {2}', '{0}/{1} = {2}', n % d, d, F(n % d).div(d).toNumber()),
          Lf('Answer: {0}', 'Cevap: {0}', res.toNumber())
        ),
        [M(L('Scale to a power of ten', 'On’un kuvvetine ölçekleyin'), Lf('Multiply top and bottom so the divisor becomes 10, 100 or 1000 ({0} → {1}).', 'Böleni 10, 100 veya 1000 yapacak şekilde pay ve paydayı çarpın ({0} → {1}).', d, 10 ** String(d).length * (d === 16 ? 10 : 1)))],
        6000 + Math.max(0, t - 4) * 2500
      );
    }
    const dd = [1, 1, 2, 2, 2, 2, 3, 3][t];
    const d = Math.max(2, rng.digits(dd));
    const qd = [2, 3, 2, 3, 3, 4, 3, 4][t];
    const quo = rng.digits(qd);
    const n = d * quo;
    const big = Math.floor(quo / 10 ** (String(quo).length - 1)) * 10 ** (String(quo).length - 1);
    return exact(
      Lf('{0} ÷ {1}', '{0} ÷ {1}', n, d),
      F(quo),
      M(
        L('Chunk out multiples of the divisor', 'Bölenin katlarını parça parça çıkarın'),
        Lf('{0} × {1} = {2}; remainder {3}', '{0} × {1} = {2}; kalan {3}', d, big, d * big, n - d * big),
        Lf('{0} ÷ {1} = {2}', '{0} ÷ {1} = {2}', n - d * big, d, quo - big),
        Lf('Total: {0} + {1} = {2}', 'Toplam: {0} + {1} = {2}', big, quo - big, quo)
      ),
      [M(L('Check by multiplication', 'Çarpma ile doğrulayın'), Lf('{0} × {1} = {2} ✓', '{0} × {1} = {2} ✓', quo, d, n))],
      3500 + t * 2500
    );
  },
};

const decimals: Generator = {
  id: 'decimals',
  category: 'arithmetic',
  name: L('Decimals', 'Ondalıklar'),
  minLevel: 2,
  make(rng, level) {
    const t = tierOf(level, [4, 7, 12, 16]);
    const a = F(rng.int(11, [99, 999, 999, 9999, 99999][t])).div(10 ** rng.int(1, 2));
    const b = F(rng.int(2, [9, 99, 999, 999, 9999][t])).div(10 ** rng.int(0, t + 1));
    const op = rng.pick(['×', '+', '−'] as const);
    const res = op === '×' ? a.mul(b) : op === '+' ? a.add(b) : a.sub(b);
    const an = a.toNumber();
    const bn = b.toNumber();
    const dpA = (String(an).split('.')[1] ?? '').length;
    const dpB = (String(bn).split('.')[1] ?? '').length;
    const fastest =
      op === '×'
        ? M(
            L('Multiply as integers, then place the decimal point', 'Tam sayı gibi çarpın, sonra virgülü yerleştirin'),
            Lf('{0} × {1} = {2}', '{0} × {1} = {2}', Math.round(an * 10 ** dpA), Math.round(bn * 10 ** dpB), Math.round(an * 10 ** dpA) * Math.round(bn * 10 ** dpB)),
            Lf('Total decimal places: {0} + {1} = {2}', 'Toplam ondalık basamak: {0} + {1} = {2}', dpA, dpB, dpA + dpB),
            Lf('Answer: {0}', 'Cevap: {0}', res.toNumber())
          )
        : M(L('Align decimal places', 'Ondalık basamakları hizalayın'), Lf('Write both with {0} decimals and {1} as integers.', 'İkisini de {0} ondalıkla yazın ve tam sayı gibi {1}.', Math.max(dpA, dpB), op === '+' ? L('add', 'toplayın') : L('subtract', 'çıkarın')), Lf('Answer: {0}', 'Cevap: {0}', res.toNumber()));
    return exact(Lf('{0} {1} {2}', '{0} {1} {2}', an, op, bn), res, fastest, [M(L('Estimate first', 'Önce tahmin edin'), Lf('Round to {0} {1} {2} ≈ {3} to sanity-check the magnitude.', 'Büyüklüğü kontrol etmek için {0} {1} {2} ≈ {3} olarak yuvarlayın.', Math.round(an), op, Math.round(bn) || bn, op === '×' ? Math.round(an) * (Math.round(bn) || bn) : op === '+' ? Math.round(an) + Math.round(bn) : Math.round(an) - Math.round(bn)))], 5000 + t * 3000);
  },
};

const negatives: Generator = {
  id: 'negatives',
  category: 'arithmetic',
  name: L('Negative numbers', 'Negatif sayılar'),
  minLevel: 1,
  make(rng, level) {
    const t = tierOf(level, [4, 7, 12, 16]);
    const mag = [20, 200, 2000, 9000, 40000][t];
    const a = rng.int(-mag, mag) || 7;
    const b = rng.int(-mag, mag) || -3;
    const op = rng.pick(['+', '−', '×'] as const);
    const v = op === '+' ? a + b : op === '−' ? a - b : a * b;
    const show = (x: number) => (x < 0 ? `(${x})` : String(x));
    const rule =
      op === '×'
        ? Lf('Sign: {0} × {1} → {2}; magnitude {3} × {4} = {5}', 'İşaret: {0} × {1} → {2}; büyüklük {3} × {4} = {5}', a < 0 ? '−' : '+', b < 0 ? '−' : '+', (a < 0) !== (b < 0) ? '−' : '+', Math.abs(a), Math.abs(b), Math.abs(a * b))
        : op === '−'
          ? Lf('Subtracting {0} is adding {1}: {2} + {3}', '{0} çıkarmak {1} eklemektir: {2} + {3}', show(b), show(-b), show(a), show(-b))
          : L('Same signs: add magnitudes, keep the sign. Different signs: subtract magnitudes, take the sign of the larger.', 'Aynı işaret: büyüklükleri toplayın, işareti koruyun. Farklı işaret: büyüklükleri çıkarın, büyüğün işaretini alın.');
    return exact(Lf('{0} {1} {2}', '{0} {1} {2}', show(a), op, show(b)), F(v), M(L('Sign first, then magnitude', 'Önce işaret, sonra büyüklük'), rule, Lf('Answer: {0}', 'Cevap: {0}', v)), [], 3000 + t * 2000);
  },
};

// ------------------------------------------------------------------------ SHORTCUTS
const base100: Generator = {
  id: 'base100',
  category: 'shortcuts',
  name: L('Base-100 / Base-1000 multiplication', 'Taban-100 / Taban-1000 çarpma'),
  minLevel: 2,
  make(rng, level) {
    const base = level >= 17 && rng.bool(0.4) ? 10000 : level >= 6 && rng.bool(0.5) ? 1000 : 100;
    const spread = base === 100 ? (level >= 15 ? 35 : level >= 4 ? 12 : 9) : base === 1000 ? (level >= 13 ? 75 : 25) : 120;
    const x = rng.int(-spread, spread) || 3;
    const y = rng.int(-spread, spread) || -4;
    const a = base + x;
    const b = base + y;
    return exact(
      Lf('{0} × {1}', '{0} × {1}', a, b),
      F(a * b),
      M(
        Lf('Base-{0} method', 'Taban-{0} yöntemi', base),
        Lf('Deviations from {0}: {1} and {2}', '{0} tabanından sapmalar: {1} ve {2}', base, x, y),
        Lf('Cross-add: {0} + ({1}) = {2}; × {3} = {4}', 'Çapraz toplam: {0} + ({1}) = {2}; × {3} = {4}', a, y, a + y, base, (a + y) * base),
        Lf('Product of deviations: ({0}) × ({1}) = {2}', 'Sapmaların çarpımı: ({0}) × ({1}) = {2}', x, y, x * y),
        Lf('Total: {0} + ({1}) = {2}', 'Toplam: {0} + ({1}) = {2}', (a + y) * base, x * y, a * b)
      ),
      [M(L('Why it works', 'Neden çalışır'), Lf('(B+x)(B+y) = B(B+x+y) + xy with B = {0}.', '(B+x)(B+y) = B(B+x+y) + xy, B = {0}.', base))],
      (base === 100 ? 6000 : base === 1000 ? 9000 : 12000) + (level >= 11 ? 2000 : 0)
    );
  },
};

const square5: Generator = {
  id: 'square5',
  category: 'shortcuts',
  name: L('Squares ending in 5', '5 ile biten kareler'),
  minLevel: 1,
  make(rng, level) {
    const n = level >= 16 ? rng.int(100, 199) : level >= 11 ? rng.int(31, 99) : level >= 6 ? rng.int(10, 30) : rng.int(1, 9);
    const x = n * 10 + 5;
    return exact(
      Lf('{0}²', '{0}²', x),
      F(x * x),
      M(L('n(n+1) then append 25', 'n(n+1) sonra sonuna 25 ekleyin'), Lf('n = {0}; n(n+1) = {0} × {1} = {2}', 'n = {0}; n(n+1) = {0} × {1} = {2}', n, n + 1, n * (n + 1)), Lf('Append 25 → {0}', 'Sonuna 25 ekleyin → {0}', x * x)),
      [M(L('Algebra', 'Cebir'), Lf('(10n+5)² = 100·n(n+1) + 25', '(10n+5)² = 100·n(n+1) + 25'))],
      level >= 16 ? 11000 : level >= 11 ? 7500 : level >= 6 ? 5000 : 2500
    );
  },
};

const squareNear: Generator = {
  id: 'squareNear',
  category: 'shortcuts',
  name: L('Squaring shortcuts', 'Kare alma kısayolları'),
  minLevel: 2,
  make(rng, level) {
    const t = tierOf(level, [4, 7, 12, 16]);
    const x = t === 0 ? rng.int(41, 59) : t === 1 ? rng.int(21, 99) : t === 2 ? rng.int(101, 199) : t === 3 ? rng.int(201, 999) : rng.int(1001, 4999);
    const anchor = Math.round(x / 10) * 10;
    const d = x - anchor;
    if (x >= 41 && x <= 59 && t === 0) {
      const k = x - 50;
      return exact(Lf('{0}²', '{0}²', x), F(x * x), M(L('Near 50', '50 civarı'), Lf('(50 + k)² = 2500 + 100k + k², k = {0}', '(50 + k)² = 2500 + 100k + k², k = {0}', k), Lf('2500 + {0} + {1} = {2}', '2500 + {0} + {1} = {2}', 100 * k, k * k, x * x)), [], 4000);
    }
    return exact(
      Lf('{0}²', '{0}²', x),
      F(x * x),
      M(
        L('Up-down to a round number', 'Yuvarlak sayıya aşağı-yukarı'),
        Lf('a² = (a − d)(a + d) + d² with d = {0}', 'a² = (a − d)(a + d) + d², d = {0}', Math.abs(d)),
        Lf('{0} × {1} = {2}', '{0} × {1} = {2}', x - d, x + d, (x - d) * (x + d)),
        Lf('+ {0} = {1}', '+ {0} = {1}', d * d, x * x)
      ),
      [M(L('Binomial expansion', 'Binom açılımı'), Lf('({0} {1} {2})² = {3} {1} {4} + {5}', '({0} {1} {2})² = {3} {1} {4} + {5}', anchor, d >= 0 ? '+' : '−', Math.abs(d), anchor * anchor, 2 * anchor * Math.abs(d), d * d))],
      4000 + t * 3000
    );
  },
};

const diffSquares: Generator = {
  id: 'diffSquares',
  category: 'shortcuts',
  name: L('Difference of squares', 'Kareler farkı'),
  minLevel: 2,
  make(rng, level) {
    const m = rng.int(2, level >= 16 ? 99 : level >= 11 ? 40 : level >= 6 ? 15 : 9) * 10;
    const k = rng.int(1, level >= 13 ? 19 : level >= 6 ? 9 : 5);
    return exact(
      Lf('{0} × {1}', '{0} × {1}', m - k, m + k),
      F((m - k) * (m + k)),
      M(L('(m − k)(m + k) = m² − k²', '(m − k)(m + k) = m² − k²'), Lf('Midpoint m = {0}, half-gap k = {1}', 'Orta nokta m = {0}, yarı fark k = {1}', m, k), Lf('{0} − {1} = {2}', '{0} − {1} = {2}', m * m, k * k, m * m - k * k)),
      [],
      4500 + (level >= 16 ? 4000 : level >= 11 ? 2000 : 0)
    );
  },
};

const multSpecial: Generator = {
  id: 'multSpecial',
  category: 'shortcuts',
  name: L('×5, ×25, ×125, ×11, ×99', '×5, ×25, ×125, ×11, ×99'),
  minLevel: 1,
  make(rng, level) {
    const kind = rng.pick(level >= 11 ? (['5', '25', '125', '11', '99', '999', '9'] as const) : level >= 4 ? (['5', '25', '125', '11', '99'] as const) : (['5', '25', '11'] as const));
    const x = kind === '11' ? rng.int(12, level >= 15 ? 99999 : level >= 5 ? 999 : 99) : kind === '125' ? rng.int(8, level >= 11 ? 9999 : 96) : rng.int(12, level >= 15 ? 999999 : level >= 5 ? 9999 : 999);
    const v = x * +kind;
    let m: Method;
    switch (kind) {
      case '5':
        m = M(L('×5 = ×10 ÷ 2', '×5 = ×10 ÷ 2'), Lf('{0} × 10 = {1}; ÷ 2 = {2}', '{0} × 10 = {1}; ÷ 2 = {2}', x, x * 10, v));
        break;
      case '25':
        m = M(L('×25 = ×100 ÷ 4', '×25 = ×100 ÷ 4'), Lf('{0} × 100 = {1}; ÷ 4 = {2}', '{0} × 100 = {1}; ÷ 4 = {2}', x, x * 100, v));
        break;
      case '125':
        m = M(L('×125 = ×1000 ÷ 8', '×125 = ×1000 ÷ 8'), Lf('{0} × 1000 = {1}; ÷ 8 = {2}', '{0} × 1000 = {1}; ÷ 8 = {2}', x, x * 1000, v));
        break;
      case '999':
        m = M(L('×999 = ×1000 − x', '×999 = ×1000 − x'), Lf('{0} − {1} = {2}', '{0} − {1} = {2}', x * 1000, x, v));
        break;
      case '9':
        m = M(L('×9 = ×10 − x', '×9 = ×10 − x'), Lf('{0} − {1} = {2}', '{0} − {1} = {2}', x * 10, x, v));
        break;
      case '99':
        m = M(L('×99 = ×100 − x', '×99 = ×100 − x'), Lf('{0} − {1} = {2}', '{0} − {1} = {2}', x * 100, x, v));
        break;
      default:
        m = M(L('×11 = ×10 + x', '×11 = ×10 + x'), Lf('{0} + {1} = {2}', '{0} + {1} = {2}', x * 10, x, v), L('For two-digit numbers: write the digit sum between the digits (carry if ≥ 10).', 'İki basamaklı sayılarda: rakamların toplamını iki rakamın arasına yazın (≥ 10 ise elde aktarın).'));
    }
    return exact(Lf('{0} × {1}', '{0} × {1}', x, +kind), F(v), m, [], level >= 15 ? 7000 : level >= 11 ? 5000 : 3500);
  },
};

const complement: Generator = {
  id: 'complement',
  category: 'shortcuts',
  name: L('Complements (from 1000, 10000)', 'Tümleyenler (1000, 10000’den)'),
  minLevel: 1,
  make(rng, level) {
    const p = level >= 11 ? rng.pick(level >= 16 ? [10000000, 100000000] : [1000000, 10000000]) : level >= 5 ? rng.pick([10000, 100000]) : 1000;
    const x = rng.int(p / 10 + 1, p - 1);
    return exact(Lf('{0} − {1}', '{0} − {1}', p, x), F(p - x), M(L('All from 9, last from 10', 'Hepsi 9’dan, sonuncusu 10’dan'), Lf('Subtract each digit of {0} from 9, the last non-zero digit from 10.', '{0} sayısının her rakamını 9’dan, sıfır olmayan son rakamı 10’dan çıkarın.', x), Lf('Answer: {0}', 'Cevap: {0}', p - x)), [], level >= 11 ? 4500 : 3000);
  },
};

const fastDiv: Generator = {
  id: 'fastDiv',
  category: 'shortcuts',
  name: L('Fast division (÷5, ÷25, ÷125, ÷0.25)', 'Hızlı bölme (÷5, ÷25, ÷125, ÷0.25)'),
  minLevel: 2,
  make(rng, level) {
    const d = rng.pick(level >= 11 ? ['5', '25', '125', '0.25', '0.125', '625', '0.0625', '0.2'] : level >= 5 ? ['5', '25', '125', '0.25', '0.125'] : ['5', '25', '0.5']);
    const x = rng.int(13, level >= 15 ? 999999 : level >= 11 ? 99999 : level >= 5 ? 9999 : 999);
    const res = F(x).div(F(d));
    const mult: Record<string, [number, number]> = { '5': [2, 10], '25': [4, 100], '125': [8, 1000], '0.25': [4, 1], '0.125': [8, 1], '0.5': [2, 1], '625': [16, 10000], '0.0625': [16, 1], '0.2': [5, 1] };
    const [k, s] = mult[d];
    return exact(
      Lf('{0} ÷ {1}', '{0} ÷ {1}', x, +d),
      res,
      M(Lf('÷{0} = ×{1} ÷ {2}', '÷{0} = ×{1} ÷ {2}', +d, k, s), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', x, k, x * k), Lf('÷ {0} = {1}', '÷ {0} = {1}', s, res.toNumber())),
      [],
      level >= 11 ? 5500 : 3500
    );
  },
};

const estimate: Generator = {
  id: 'estimate',
  category: 'shortcuts',
  name: L('Approximation (within 3%)', 'Yaklaşık hesap (%3 içinde)'),
  minLevel: 3,
  make(rng, level) {
    const a = rng.int(1000, level >= 16 ? 9999999 : level >= 11 ? 999999 : level >= 7 ? 99999 : 9999) + rng.int(0, 99) / 100;
    const b = rng.int(11, level >= 13 ? 9999 : level >= 7 ? 999 : 99) + rng.int(0, 9) / 10;
    const v = a * b;
    const ra = +a.toPrecision(2);
    const rb = +b.toPrecision(2);
    return approx(
      Lf('Estimate {0} × {1}  (±3%)', '{0} × {1} tahmin edin  (±%3)', a, b),
      v,
      { kind: 'rel', value: 0.03 },
      M(L('Round to 2 significant figures, then correct', '2 anlamlı basamağa yuvarlayın, sonra düzeltin'), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', ra, rb, ra * rb), Lf('Correction factor ≈ (1 {0} {1}%)(1 {2} {3}%)', 'Düzeltme çarpanı ≈ (1 {0} %{1})(1 {2} %{3})', a >= ra ? '+' : '−', +Math.abs((a / ra - 1) * 100).toFixed(1), b >= rb ? '+' : '−', +Math.abs((b / rb - 1) * 100).toFixed(1)), Lf('≈ {0}', '≈ {0}', Math.round(v))),
      [],
      level >= 11 ? 9000 : 7000,
      { inputHint: L('Any value within 3% is accepted', '%3 içindeki her değer kabul edilir') }
    );
  },
};

// ------------------------------------------------------------------------ PERCENTAGES
const pctOf: Generator = {
  id: 'pctOf',
  category: 'percent',
  name: L('Percentage of', 'Yüzde hesabı'),
  minLevel: 1,
  make(rng, level) {
    const p = F(rng.pick(level >= 11 ? ['0.35', '3.75', '13.5', '27.5', '112.5', '0.125', '6.25', '87.5', '142.5', '33.3'] : level >= 5 ? ['2.5', '7.5', '12.5', '17.5', '35', '45', '62.5', '0.75', '115'] : ['5', '10', '15', '20', '25', '30', '40', '75']));
    const x = rng.int(2, level >= 15 ? 99999 : level >= 11 ? 9600 : level >= 5 ? 960 : 96) * 10;
    const res = p.mul(x).div(100);
    const pn = p.toNumber();
    return exact(
      Lf('{0}% of {1}', '{1} sayısının %{0}’i', pn, x),
      res,
      M(L('Build from 10% and 5% blocks', '%10 ve %5 bloklarından inşa edin'), Lf('10% of {0} = {1}', '{0} sayısının %10’u = {1}', x, x / 10), Lf('{0}% = {1} × 10% → {2}', '%{0} = {1} × %10 → {2}', pn, pn / 10, res.toNumber())),
      [M(L('Swap trick: x% of y = y% of x', 'Yer değiştirme: y’nin %x’i = x’in %y’si'), Lf('{0}% of {1} = {1}% of {0}', '{1}’in %{0}’i = {0}’ın %{1}’i', pn, x))],
      3500 + (level >= 5 ? 2500 : 0) + (level >= 11 ? 3000 : 0)
    );
  },
};

const pctChange: Generator = {
  id: 'pctChange',
  category: 'percent',
  name: L('Percentage change', 'Yüzde değişim'),
  minLevel: 2,
  make(rng, level) {
    const base = rng.pick([20, 25, 40, 50, 80, 125, 200, 250, 400, 500, 800]) * (level >= 11 ? rng.pick([3, 7, 11, 13, 17]) : level >= 6 ? rng.pick([1, 3, 7]) : 1);
    const pct = F(rng.pick(level >= 11 ? ['6.25', '-6.25', '17.5', '-37.5', '62.5', '-2.5', '7.5', '-17.5', '112.5'] : ['5', '10', '12.5', '15', '20', '25', '37.5', '-10', '-20', '-25', '-12.5', '-40']));
    const newV = F(base).mul(F(1).add(pct.div(100)));
    return exact(
      Lf('Price moves from {0} to {1}. % change?', 'Fiyat {0} seviyesinden {1} seviyesine gidiyor. % değişim?', base, newV.toNumber()),
      pct,
      M(L('Change ÷ start', 'Değişim ÷ başlangıç'), Lf('Δ = {0} − {1} = {2}', 'Δ = {0} − {1} = {2}', newV.toNumber(), base, newV.sub(base).toNumber()), Lf('{0} ÷ {1} = {2}%', '{0} ÷ {1} = %{2}', newV.sub(base).toNumber(), base, pct.toNumber())),
      [M(L('Ratio minus one', 'Oran eksi bir'), Lf('{0}/{1} = {2} → {3}%', '{0}/{1} = {2} → %{3}', newV.toNumber(), base, newV.div(base).toNumber(), pct.toNumber()))],
      level >= 11 ? 7500 : 5000,
      { unit: 'pct', answerText: Lf('{0}%', '%{0}', pct.toNumber()), inputHint: L('Enter in percent, e.g. -12.5', 'Yüzde olarak girin, örn. -12.5') }
    );
  },
};

const reversePct: Generator = {
  id: 'reversePct',
  category: 'percent',
  name: L('Reverse percentages', 'Ters yüzde'),
  minLevel: 3,
  make(rng) {
    const orig = rng.int(4, 80) * 25;
    const pct = F(rng.pick(['20', '25', '10', '-20', '-25', '50', '-10', '18']));
    const after = F(orig).mul(F(1).add(pct.div(100)));
    const factor = F(1).add(pct.div(100));
    return exact(
      Lf('After a {0}% change the value is {1}. Original value?', '%{0} değişimden sonra değer {1}. Başlangıç değeri?', pct.toNumber(), after.toNumber()),
      F(orig),
      M(L('Divide by the growth factor (never subtract the %)', 'Büyüme çarpanına bölün (yüzdeyi çıkarmayın)'), Lf('Factor = 1 {0} {1} = {2}', 'Çarpan = 1 {0} {1} = {2}', pct.toNumber() >= 0 ? '+' : '−', Math.abs(pct.toNumber()) / 100, factor.toNumber()), Lf('{0} ÷ {1} = {2}', '{0} ÷ {1} = {2}', after.toNumber(), factor.toNumber(), orig)),
      [M(L('Common trap', 'Yaygın tuzak'), Lf('{0} {1} {2}% = {3} is WRONG: the % applies to the original, not the result.', '{0} {1} %{2} = {3} YANLIŞTIR: yüzde sonuca değil başlangıca uygulanır.', after.toNumber(), pct.toNumber() >= 0 ? '−' : '+', Math.abs(pct.toNumber()), +after.mul(F(1).sub(pct.div(100))).toNumber().toFixed(4)))],
      6000
    );
  },
};

const bps: Generator = {
  id: 'bps',
  category: 'percent',
  name: L('Basis points', 'Baz puanlar'),
  minLevel: 1,
  make(rng, level) {
    const kind = rng.int(0, level >= 4 ? 2 : 1);
    if (kind === 0) {
      const p = level >= 11 ? F(rng.int(1, 99999)).div(1000) : F(rng.int(1, 999)).div(100);
      return exact(Lf('{0}% in basis points?', '%{0} kaç baz puan?', p.toNumber()), p.mul(100), M(L('1% = 100 bp', '%1 = 100 bp'), Lf('{0} × 100 = {1} bp', '{0} × 100 = {1} bp', p.toNumber(), p.mul(100).toNumber())), [], 2500);
    }
    if (kind === 1) {
      const b = rng.int(1, 850);
      return exact(Lf('{0} bp in percent?', '{0} bp yüzde kaç?', b), F(b).div(100), M(L('Divide by 100', '100’e bölün'), Lf('{0} ÷ 100 = {1}%', '{0} ÷ 100 = %{1}', b, b / 100)), [], 2500, { unit: 'pct', answerText: Lf('{0}%', '%{0}', b / 100) });
    }
    const notional = (level >= 11 ? rng.pick([3.5, 7.5, 12.5, 37.5, 62.5, 140, 275]) : rng.pick([1, 2, 5, 10, 25, 50, 100])) * 1_000_000;
    const b = rng.int(1, level >= 11 ? 250 : 40);
    const v = F(notional).mul(b).div(10000);
    return exact(Lf('Value of {0} bp on a notional of {1}?', '{1} nominal üzerinde {0} bp’nin değeri?', b, notional), v, M(L('1 bp = notional / 10,000', '1 bp = nominal / 10000'), Lf('1 bp on {0} = {1}', '{0} üzerinde 1 bp = {1}', notional, notional / 10000), Lf('× {0} = {1}', '× {0} = {1}', b, v.toNumber())), [], 4000);
  },
};

const compoundPct: Generator = {
  id: 'compoundPct',
  category: 'percent',
  name: L('Compound percentage changes', 'Bileşik yüzde değişimleri'),
  minLevel: 3,
  make(rng) {
    const a = F(rng.pick(['10', '20', '25', '50', '5', '30']));
    const b = F(rng.pick(['-10', '-20', '-25', '-50', '10', '-5']));
    const net = F(1).add(a.div(100)).mul(F(1).add(b.div(100))).sub(1).mul(100);
    return exact(
      Lf('A position gains {0}% then changes by {1}%. Net % change?', 'Bir pozisyon %{0} kazanıyor, sonra %{1} değişiyor. Net % değişim?', a.toNumber(), b.toNumber()),
      net,
      M(L('a + b + ab/100', 'a + b + ab/100'), Lf('{0} + ({1}) + ({0} × {1})/100 = {2}%', '{0} + ({1}) + ({0} × {1})/100 = %{2}', a.toNumber(), b.toNumber(), net.toNumber())),
      [M(L('Multiply growth factors', 'Büyüme çarpanlarını çarpın'), Lf('{0} × {1} = {2} → {3}%', '{0} × {1} = {2} → %{3}', F(1).add(a.div(100)).toNumber(), F(1).add(b.div(100)).toNumber(), net.div(100).add(1).toNumber(), net.toNumber()))],
      5000,
      { unit: 'pct', answerText: Lf('{0}%', '%{0}', net.toNumber()) }
    );
  },
};

const pctPoints: Generator = {
  id: 'pctPoints',
  category: 'percent',
  name: L('Percentage points vs percent', 'Yüzde puan ve yüzde'),
  minLevel: 2,
  make(rng) {
    const r1 = F(rng.pick(['2', '4', '5', '8', '10', '12.5', '20', '25', '40', '45', '50']));
    const r2 = r1.add(F(rng.pick(['0.5', '1', '2', '2.5', '5', '-1', '-2', '-5'])));
    const askPoints = rng.bool();
    const pp = r2.sub(r1);
    const rel = pp.div(r1).mul(100);
    return exact(
      Lf('A rate moves from {0}% to {1}%. {2}', 'Bir oran %{0} seviyesinden %{1} seviyesine çıkıyor. {2}', r1.toNumber(), r2.toNumber(), askPoints ? L('Change in percentage points?', 'Yüzde puan değişimi?') : L('Relative change in percent?', 'Göreli yüzde değişim?')),
      askPoints ? pp : rel,
      M(L('Points = difference; percent = difference ÷ start', 'Puan = fark; yüzde = fark ÷ başlangıç'), Lf('Percentage points: {0} − {1} = {2} pp', 'Yüzde puan: {0} − {1} = {2} puan', r2.toNumber(), r1.toNumber(), pp.toNumber()), Lf('Relative change: {0} ÷ {1} = {2}%', 'Göreli değişim: {0} ÷ {1} = %{2}', pp.toNumber(), r1.toNumber(), rel.toNumber())),
      [],
      4000
    );
  },
};

// ------------------------------------------------------------------------ FRACTIONS
const simplify: Generator = {
  id: 'simplify',
  category: 'fractions',
  name: L('Simplify fractions', 'Kesir sadeleştirme'),
  minLevel: 1,
  make(rng, level) {
    const g = rng.int(2, level >= 11 ? 60 : level >= 5 ? 24 : 9);
    let n = rng.int(1, level >= 11 ? 40 : 15);
    let d = rng.int(n + 1, level >= 11 ? 64 : 20);
    const f = new Fraction(BigInt(n), BigInt(d));
    n = Number(f.n);
    d = Number(f.d);
    return exact(
      Lf('Simplify {0}/{1}', '{0}/{1} kesrini sadeleştirin', n * g, d * g),
      f,
      M(L('Divide by the GCD', 'EBOB’a bölün'), Lf('gcd({0}, {1}) = {2}', 'EBOB({0}, {1}) = {2}', n * g, d * g, g), Lf('{0}/{1}', '{0}/{1}', n, d)),
      [M(L('Strip small primes repeatedly', 'Küçük asalları tekrar tekrar çıkarın'), L('Divide by 2, 3, 5 … while both are divisible.', 'İkisi de bölündükçe 2, 3, 5 … ile bölün.'))],
      5000,
      { requireLowestTerms: true, answerText: Lf('{0}/{1}', '{0}/{1}', `${n}`, `${d}`), inputHint: L('Lowest terms, e.g. 3/8', 'En sade hali, örn. 3/8') }
    );
  },
};

const UNIT_FRACS: Record<number, string> = { 2: '0.5', 3: '0.3333', 4: '0.25', 5: '0.2', 6: '0.1667', 7: '0.142857…', 8: '0.125', 9: '0.1111', 11: '0.0909…', 12: '0.0833', 16: '0.0625', 20: '0.05', 25: '0.04', 40: '0.025' };
const fracToDec: Generator = {
  id: 'fracToDec',
  category: 'fractions',
  name: L('Fraction → decimal', 'Kesir → ondalık'),
  minLevel: 1,
  make(rng, level) {
    const d = rng.pick(level >= 11 ? [13, 14, 15, 17, 18, 24, 32, 64, 80, 125] : level >= 4 ? [7, 8, 9, 11, 12, 16, 40, 6, 3] : [4, 5, 8, 20, 25, 2]);
    let n = rng.int(1, d - 1);
    while (new Fraction(BigInt(n), BigInt(d)).d !== BigInt(d) && n > 1) n--;
    const f = new Fraction(BigInt(n), BigInt(d));
    const extra: Partial<Q> = f.terminates() ? {} : { tolerance: { kind: 'abs', value: 0.0006 }, inputHint: L('3 decimal places', '3 ondalık basamak') };
    const q = exact(
      Lf('{0}/{1} as a decimal', '{0}/{1} ondalık olarak', n, d),
      f,
      M(L('Unit fraction × numerator', 'Birim kesir × pay'), Lf('1/{0} = {1}', '1/{0} = {1}', d, UNIT_FRACS[d] ?? (1 / d).toFixed(4)), Lf('× {0} = {1}', '× {0} = {1}', n, +f.toNumber().toFixed(6))),
      d === 7 ? [M(L('Sevenths cycle', 'Yedide birlerin döngüsü'), L('All n/7 use the digits 142857 in rotation: 2/7 = 0.285714…, 3/7 = 0.428571…', 'Tüm n/7 kesirleri 142857 rakamlarını döndürerek kullanır: 2/7 = 0.285714…, 3/7 = 0.428571…'))] : [],
      3500,
      extra
    );
    return q;
  },
};

const decToFrac: Generator = {
  id: 'decToFrac',
  category: 'fractions',
  name: L('Decimal → fraction', 'Ondalık → kesir'),
  minLevel: 2,
  make(rng) {
    const d = rng.pick([4, 5, 8, 16, 20, 25, 40]);
    let n = rng.int(1, d - 1);
    let f = new Fraction(BigInt(n), BigInt(d));
    if (f.d === 1n) {
      n = 1;
      f = new Fraction(1n, BigInt(d));
    }
    return exact(
      Lf('{0} as a fraction in lowest terms', '{0} en sade kesir olarak', f.toNumber()),
      f,
      M(L('Recognise eighths/sixteenths, else put over a power of 10', 'Sekizde/on altıda birleri tanıyın, değilse 10’un kuvveti üzerine yazın'), Lf('{0} = {1}/{2} → simplify → {3}', '{0} = {1}/{2} → sadeleştir → {3}', f.toNumber(), Math.round(f.toNumber() * 10000), 10000, f.toString())),
      [],
      5000,
      { requireLowestTerms: true, answerText: Lf('{0}', '{0}', f.toString()), inputHint: L('e.g. 5/16', 'örn. 5/16') }
    );
  },
};

const fracToPct: Generator = {
  id: 'fracToPct',
  category: 'fractions',
  name: L('Fraction → percentage', 'Kesir → yüzde'),
  minLevel: 1,
  make(rng) {
    const d = rng.pick([4, 5, 8, 16, 20, 25, 40, 50]);
    const n = rng.int(1, d - 1);
    const p = F(n).div(d).mul(100);
    return exact(Lf('{0}/{1} as a percentage', '{0}/{1} yüzde olarak', n, d), p, M(L('Decimal × 100', 'Ondalık × 100'), Lf('{0}/{1} = {2} → {3}%', '{0}/{1} = {2} → %{3}', n, d, F(n).div(d).toNumber(), p.toNumber())), [], 3500, { unit: 'pct', answerText: Lf('{0}%', '%{0}', p.toNumber()) });
  },
};

const fracCompare: Generator = {
  id: 'fracCompare',
  category: 'fractions',
  name: L('Fraction comparison', 'Kesir karşılaştırma'),
  minLevel: 2,
  make(rng, level) {
    const hi = level >= 16 ? 120 : level >= 11 ? 60 : level >= 5 ? 30 : 12;
    let a: Fraction, b: Fraction;
    do {
      a = new Fraction(BigInt(rng.int(1, hi - 1)), BigInt(rng.int(2, hi)));
      b = new Fraction(BigInt(rng.int(1, hi - 1)), BigInt(rng.int(2, hi)));
    } while (a.eq(b) || a.toNumber() >= 1 || b.toNumber() >= 1);
    const larger = a.cmp(b) > 0 ? a : b;
    return exact(
      Lf('Which is larger: {0} or {1}? (type it)', 'Hangisi büyük: {0} mı {1} mi? (yazın)', a.toString(), b.toString()),
      larger,
      M(L('Cross-multiply', 'Çapraz çarpın'), Lf('{0} × {1} = {2}  vs  {3} × {4} = {5}', '{0} × {1} = {2}  ile  {3} × {4} = {5}', Number(a.n), Number(b.d), Number(a.n * b.d), Number(b.n), Number(a.d), Number(b.n * a.d)), Lf('Larger: {0}', 'Büyük olan: {0}', larger.toString())),
      [M(L('Distance from 1 (or ½)', '1’e (veya ½’ye) uzaklık'), L('Compare how far each is from a benchmark: the one with the smaller missing piece is larger.', 'Her birinin referansa uzaklığını karşılaştırın: eksik parçası küçük olan büyüktür.'))],
      5000,
      { answerText: Lf('{0}', '{0}', larger.toString()) }
    );
  },
};

// ------------------------------------------------------------------------ ADVANCED NUMBERS
const squares: Generator = {
  id: 'squares',
  category: 'advanced',
  name: L('Squares & cubes', 'Kareler ve küpler'),
  minLevel: 1,
  make(rng, level) {
    const cube = level >= 3 && rng.bool(0.4);
    const x = cube ? rng.int(2, level >= 11 ? 40 : level >= 6 ? 25 : 12) : rng.int(11, level >= 16 ? 999 : level >= 11 ? 199 : level >= 6 ? 99 : 30);
    const v = cube ? x ** 3 : x ** 2;
    return exact(
      Lf('{0}{1}', '{0}{1}', x, cube ? '³' : '²'),
      F(v),
      cube ? M(L('x³ = x² × x', 'x³ = x² × x'), Lf('{0}² = {1}; × {0} = {2}', '{0}² = {1}; × {0} = {2}', x, x * x, v)) : M(L('Split into tens and units', 'Onlar ve birlere ayırın'), Lf('({0} + {1})² = {2} + {3} + {4}', '({0} + {1})² = {2} + {3} + {4}', Math.floor(x / 10) * 10, x % 10, (Math.floor(x / 10) * 10) ** 2, 2 * Math.floor(x / 10) * 10 * (x % 10), (x % 10) ** 2), Lf('= {0}', '= {0}', v)),
      [M(L('Memorise 1–30 squares and 1–12 cubes', '1–30 karelerini ve 1–12 küplerini ezberleyin'), L('Use the Formula Vault deck “Squares & cubes” for spaced review.', 'Aralıklı tekrar için Formül Kasası’ndaki “Kareler ve küpler” destesini kullanın.'))],
      (cube ? 6000 : 3500) + (level >= 16 ? 6000 : level >= 11 ? 3000 : 0)
    );
  },
};

const roots: Generator = {
  id: 'roots',
  category: 'advanced',
  name: L('Roots (exact & Newton estimate)', 'Kökler (tam & Newton tahmini)'),
  minLevel: 2,
  make(rng, level) {
    if (level < 5 || rng.bool(0.4)) {
      const x = rng.int(11, level >= 11 ? 999 : 99);
      return exact(Lf('√{0}', '√{0}', x * x), F(x), M(L('Last digit + bracketing', 'Son rakam + aralık'), Lf('{0}² = {1} ≤ N < {2}² → tens digit {3}', '{0}² = {1} ≤ N < {2}² → onlar basamağı {3}', Math.floor(x / 10) * 10, (Math.floor(x / 10) * 10) ** 2, Math.floor(x / 10) * 10 + 10, Math.floor(x / 10)), Lf('Last digit of N is {0} → root ends in {1}', 'N’nin son rakamı {0} → kök {1} ile biter', (x * x) % 10, x % 10), Lf('√{0} = {1}', '√{0} = {1}', x * x, x)), [], 5000);
    }
    const a = rng.int(5, level >= 16 ? 300 : level >= 11 ? 120 : 40);
    const N = a * a + rng.int(1, 2 * a);
    const est = a + (N - a * a) / (2 * a);
    return approx(
      Lf('√{0} to 2 decimals', '√{0} (2 ondalık)', N),
      Math.sqrt(N),
      { kind: 'abs', value: 0.02 },
      M(L('One Newton step from the nearest square', 'En yakın kareden tek Newton adımı'), Lf('Nearest square: {0}² = {1}', 'En yakın kare: {0}² = {1}', a, a * a), Lf('√N ≈ a + (N − a²)/(2a) = {0} + {1}/{2} ≈ {3}', '√N ≈ a + (N − a²)/(2a) = {0} + {1}/{2} ≈ {3}', a, N - a * a, 2 * a, +est.toFixed(3)), L('Newton overestimates slightly; trim the last digit if needed.', 'Newton hafifçe fazla tahmin eder; gerekirse son basamağı düşürün.')),
      [],
      8000,
      { inputHint: L('±0.02 accepted', '±0.02 kabul edilir') }
    );
  },
};

const sciNotation: Generator = {
  id: 'sciNotation',
  category: 'advanced',
  name: L('Scientific notation', 'Bilimsel gösterim'),
  minLevel: 2,
  make(rng) {
    const a = rng.int(11, 99) / 10;
    const b = rng.int(11, 99) / 10;
    const m = rng.int(-4, 8);
    const n = rng.int(-4, 8);
    const truth = F(a).mul(F(b)).mul(F(10).pow(m + n));
    const coef = F(a).mul(F(b));
    return exact(
      Lf('({0} × 10^{1}) × ({2} × 10^{3})  — enter as e-notation, e.g. 3.2e7', '({0} × 10^{1}) × ({2} × 10^{3})  — e-gösterimiyle girin, örn. 3.2e7', a, m, b, n),
      truth,
      M(L('Multiply mantissas, add exponents', 'Mantisleri çarpın, üsleri toplayın'), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', a, b, coef.toNumber()), Lf('10^({0} + {1}) = 10^{2}', '10^({0} + {1}) = 10^{2}', m, n, m + n), Lf('= {0}e{1}', '= {0}e{1}', coef.toNumber(), m + n)),
      [],
      6000,
      { answerText: Lf('{0}e{1}', '{0}e{1}', coef.toNumber(), m + n) }
    );
  },
};

const LOG10 = { 2: 0.30103, 3: 0.47712, 5: 0.69897, 7: 0.8451 };
const logs: Generator = {
  id: 'logs',
  category: 'advanced',
  name: L('Logarithms (log₁₀ and ln)', 'Logaritmalar (log₁₀ ve ln)'),
  minLevel: 3,
  make(rng) {
    const useLn = rng.bool();
    const p2 = rng.int(0, 4);
    const p3 = rng.int(0, 2);
    const p7 = rng.int(0, 1);
    const e10 = rng.int(-2, 4);
    const N = 2 ** p2 * 3 ** p3 * 7 ** p7 * 10 ** e10 || 2;
    const l10 = p2 * LOG10[2] + p3 * LOG10[3] + p7 * LOG10[7] + e10;
    const steps = [Lf('{0} = 2^{1} · 3^{2} · 7^{3} · 10^{4}', '{0} = 2^{1} · 3^{2} · 7^{3} · 10^{4}', N, p2, p3, p7, e10), L('log 2 ≈ 0.3010, log 3 ≈ 0.4771, log 7 ≈ 0.8451', 'log 2 ≈ 0.3010, log 3 ≈ 0.4771, log 7 ≈ 0.8451'), Lf('log₁₀ N ≈ {0}', 'log₁₀ N ≈ {0}', +l10.toFixed(4))];
    if (useLn) steps.push(Lf('ln N = log₁₀ N × ln 10 ≈ {0} × 2.3026 ≈ {1}', 'ln N = log₁₀ N × ln 10 ≈ {0} × 2.3026 ≈ {1}', +l10.toFixed(4), +(l10 * Math.LN10).toFixed(4)));
    return approx(
      Lf('{0}({1}) to 3 decimals', '{0}({1}) (3 ondalık)', useLn ? 'ln' : 'log₁₀', N),
      useLn ? Math.log(N) : Math.log10(N),
      { kind: 'abs', value: 0.006 },
      M(L('Factorise into known logs', 'Bilinen logaritmalara ayrıştırın'), ...steps),
      [],
      9000,
      { inputHint: L('±0.006 accepted', '±0.006 kabul edilir') }
    );
  },
};

const expApprox: Generator = {
  id: 'expApprox',
  category: 'advanced',
  name: L('eˣ approximations', 'eˣ yaklaşımları'),
  minLevel: 4,
  make(rng) {
    const x = rng.pick([-1, 1]) * rng.int(1, 25) / 100;
    const t2 = 1 + x + (x * x) / 2;
    const t3 = t2 + x ** 3 / 6;
    return approx(
      Lf('e^({0}) to 4 decimals', 'e^({0}) (4 ondalık)', x),
      Math.exp(x),
      { kind: 'abs', value: 0.0005 },
      M(L('Taylor series: 1 + x + x²/2 + x³/6', 'Taylor serisi: 1 + x + x²/2 + x³/6'), Lf('1 + {0} + {1} = {2}', '1 + {0} + {1} = {2}', x, +((x * x) / 2).toFixed(6), +t2.toFixed(6)), Lf('+ x³/6 = {0} → {1}', '+ x³/6 = {0} → {1}', +(x ** 3 / 6).toFixed(6), +t3.toFixed(5))),
      [M(L('Finance use', 'Finansta kullanım'), L('$e^{rT}$ is the continuous-compounding growth factor; for small $rT$ it is close to $1 + rT + \\frac{(rT)^2}{2}$.', '$e^{rT}$ sürekli bileşik büyüme çarpanıdır; küçük $rT$ için $1 + rT + \\frac{(rT)^2}{2}$’ye yakındır.'))],
      8000
    );
  },
};

const powers: Generator = {
  id: 'powers',
  category: 'advanced',
  name: L('Powers', 'Kuvvetler'),
  minLevel: 1,
  make(rng, level) {
    const b = rng.pick(level >= 11 ? [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15] : level >= 5 ? [2, 3, 4, 5, 6, 7, 11, 12] : [2, 3, 5, 10]);
    const e = b === 2 ? rng.int(5, level >= 11 ? 30 : level >= 5 ? 20 : 12) : rng.int(2, level >= 11 ? (b > 6 ? 4 : 7) : b > 6 ? 3 : 5);
    const v = F(b).pow(e);
    const half = Math.floor(e / 2);
    return exact(Lf('{0}^{1}', '{0}^{1}', b, e), v, M(L('Square-and-multiply', 'Kare al ve çarp'), Lf('{0}^{1} = {2}', '{0}^{1} = {2}', b, half, b ** half), Lf('({0})² {1} = {2}', '({0})² {1} = {2}', b ** half, e % 2 ? `× ${b}` : '', Number(v.n))), b === 2 ? [M(L('Anchor: 2¹⁰ = 1024 ≈ 10³', 'Çapa: 2¹⁰ = 1024 ≈ 10³'), L('Use 2¹⁰ = 1024 and shift: 2¹⁵ = 1024 × 32.', '2¹⁰ = 1024 kullanın ve kaydırın: 2¹⁵ = 1024 × 32.'))] : [], 4000);
  },
};

// ------------------------------------------------------------------------ FINANCIAL
const compoundInt: Generator = {
  id: 'compoundInt',
  category: 'financial',
  name: L('Compound interest', 'Bileşik faiz'),
  minLevel: 3,
  make(rng) {
    const P = rng.pick([1000, 5000, 10000, 25000, 100000]);
    const r = rng.int(2, 12);
    const n = rng.int(2, 10);
    const v = P * (1 + r / 100) ** n;
    const b2 = 1 + n * (r / 100) + ((n * (n - 1)) / 2) * (r / 100) ** 2;
    return approx(
      Lf('{0} at {1}% annual compounding for {2} years. Final value (±1%)?', '{0}, yıllık %{1} bileşik faizle {2} yıl. Son değer (±%1)?', P, r, n),
      v,
      { kind: 'rel', value: 0.01 },
      M(L('Binomial expansion of (1 + r)ⁿ', '(1 + r)ⁿ binom açılımı'), Lf('(1 + {0})^{1} ≈ 1 + {1}·{0} + {2}·{0}² = {3}', '(1 + {0})^{1} ≈ 1 + {1}·{0} + {2}·{0}² = {3}', r / 100, n, (n * (n - 1)) / 2, +b2.toFixed(4)), Lf('Add a little for the cubic term → × {0} ≈ {1}', 'Kübik terim için biraz ekleyin → × {0} ≈ {1}', P, Math.round(v))),
      [M(L('Rule of 72 sanity check', '72 kuralı ile kontrol'), Lf('Doubling time ≈ 72/{0} = {1} years', 'İkiye katlanma süresi ≈ 72/{0} = {1} yıl', r, +(72 / r).toFixed(1)))],
      12000
    );
  },
};

const cagr: Generator = {
  id: 'cagr',
  category: 'financial',
  name: L('CAGR', 'Yıllık bileşik büyüme (CAGR)'),
  minLevel: 4,
  make(rng) {
    const n = rng.pick([2, 3, 4, 5, 10]);
    const A = rng.pick([100, 200, 250, 500, 1000]);
    const B = Math.round(A * (1 + rng.int(3, 25) / 100) ** n);
    const v = ((B / A) ** (1 / n) - 1) * 100;
    const lnApprox = (Math.log(B / A) / n) * 100;
    return approx(
      Lf('Grows from {0} to {1} in {2} years. CAGR in % (±0.3)?', '{2} yılda {0} değerinden {1} değerine çıkıyor. CAGR % (±0.3)?', A, B, n),
      v,
      { kind: 'abs', value: 0.3 },
      M(L('Log approximation', 'Logaritma yaklaşımı'), Lf('ln({0}/{1}) / {2} ≈ {3}% (continuous rate)', 'ln({0}/{1}) / {2} ≈ %{3} (sürekli oran)', B, A, n, +lnApprox.toFixed(2)), Lf('Convert: e^{0} − 1 ≈ {1}%', 'Dönüştürün: e^{0} − 1 ≈ %{1}', +(lnApprox / 100).toFixed(4), +v.toFixed(2))),
      [M(L('Definition', 'Tanım'), Lf('CAGR = ({0}/{1})^(1/{2}) − 1', 'CAGR = ({0}/{1})^(1/{2}) − 1', B, A, n))],
      15000,
      { unit: 'pct', answerText: Lf('{0}%', '%{0}', +v.toFixed(2)) }
    );
  },
};

const discountFactor: Generator = {
  id: 'discountFactor',
  category: 'financial',
  name: L('Discount factors', 'İskonto faktörleri'),
  minLevel: 3,
  make(rng) {
    const r = rng.int(1, 15);
    const T = rng.pick([0.25, 0.5, 1, 2, 3]);
    const cont = rng.bool();
    const v = cont ? Math.exp((-r / 100) * T) : (1 + r / 100) ** -T;
    return approx(
      cont ? Lf('Discount factor, continuous compounding: r = {0}%, T = {1}y (4 dp)', 'İskonto faktörü, sürekli bileşik: r = %{0}, T = {1} yıl (4 ondalık)', r, T) : Lf('Discount factor, annual compounding: r = {0}%, T = {1}y (4 dp)', 'İskonto faktörü, yıllık bileşik: r = %{0}, T = {1} yıl (4 ondalık)', r, T),
      v,
      { kind: 'abs', value: 0.0008 },
      cont
        ? M(L('DF = e^{−rT}', 'DF = e^{−rT}'), Lf('rT = {0}', 'rT = {0}', (r / 100) * T), Lf('e^(−x) ≈ 1 − x + x²/2 = {0}', 'e^(−x) ≈ 1 − x + x²/2 = {0}', +(1 - (r / 100) * T + ((r / 100) * T) ** 2 / 2).toFixed(5)))
        : M(L('DF = (1 + r)^{−T}', 'DF = (1 + r)^{−T}'), Lf('(1 + {0})^{1} ≈ 1 + {1}', '(1 + {0})^{1} ≈ 1 + {1}', r / 100, T, +((1 + r / 100) ** T - 1).toFixed(5)), Lf('1/that ≈ {0}', '1/bu ≈ {0}', +v.toFixed(5))),
      [M(L('Convention matters', 'Konvansiyon önemlidir'), L('Continuous and annual discount factors differ; never substitute one for the other silently.', 'Sürekli ve yıllık iskonto faktörleri farklıdır; biri diğerinin yerine sessizce kullanılmamalıdır.'))],
      10000
    );
  },
};

const fxConv: Generator = {
  id: 'fxConv',
  category: 'financial',
  name: L('FX conversions & crosses (simulated rates)', 'Döviz çevirme ve çapraz kurlar (simüle)'),
  minLevel: 2,
  make(rng) {
    const s1 = F(rng.int(1050, 1250)).div(1000); // EURUSD-like, simulated
    const s2 = F(rng.int(3000, 4500)).div(100); // USDTRY-like, simulated
    if (rng.bool()) {
      const cross = s1.mul(s2);
      return exact(
        Lf('Simulated: EUR/USD = {0}, USD/TRY = {1}. EUR/TRY?', 'Simüle: EUR/USD = {0}, USD/TRY = {1}. EUR/TRY?', s1.toNumber(), s2.toNumber()),
        cross,
        M(L('Chain the quotes so units cancel', 'Birimler sadeleşecek şekilde kotasyonları zincirleyin'), L('TRY/EUR = (USD/EUR) × (TRY/USD)', 'TRY/EUR = (USD/EUR) × (TRY/USD)'), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', s1.toNumber(), s2.toNumber(), cross.toNumber())),
        [],
        9000
      );
    }
    const amt = rng.int(1, 50) * 10000;
    return exact(Lf('Simulated USD/TRY = {0}. TRY value of USD {1}?', 'Simüle USD/TRY = {0}. {1} USD kaç TRY?', s2.toNumber(), amt), s2.mul(amt), M(L('Amount × rate', 'Tutar × kur'), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', amt, s2.toNumber(), s2.mul(amt).toNumber())), [], 6000);
  },
};

const forwardPoints: Generator = {
  id: 'forwardPoints',
  category: 'financial',
  name: L('Forward points', 'Forward puanları'),
  minLevel: 3,
  make(rng) {
    const S = F(rng.int(10500, 12500)).div(10000);
    const pts = rng.int(-150, 150);
    const Fw = S.add(F(pts).div(10000));
    if (rng.bool()) return exact(Lf('Spot {0}, forward {1} (4-dp pair). Forward points?', 'Spot {0}, forward {1} (4 ondalık parite). Forward puanı?', S.toNumber(), Fw.toNumber()), F(pts), M(L('(F − S) × 10,000', '(F − S) × 10000'), Lf('{0} − {1} = {2} → {3} pips', '{0} − {1} = {2} → {3} pip', Fw.toNumber(), S.toNumber(), Fw.sub(S).toNumber(), pts)), [], 5000);
    return exact(Lf('Spot {0}, forward points {1}. Outright forward?', 'Spot {0}, forward puanı {1}. Outright forward?', S.toNumber(), pts), Fw, M(L('S + points/10,000', 'S + puan/10000'), Lf('{0} + {1} = {2}', '{0} + {1} = {2}', S.toNumber(), pts / 10000, Fw.toNumber())), [], 5000);
  },
};

const futuresBasis: Generator = {
  id: 'futuresBasis',
  category: 'financial',
  name: L('Futures basis & implied yield (linear, ACT/365)', 'Vadeli baz ve zımni getiri (doğrusal, ACT/365)'),
  minLevel: 3,
  make(rng, level) {
    const S = F(rng.int(500, 4000)).div(rng.pick([1, 10, 100]));
    const days = rng.pick([30, 45, 60, 90, 91, 120, 180]);
    const annual = F(rng.int(5, 50)); // % simulated
    const Fp = S.mul(F(1).add(annual.div(100).mul(days).div(365)));
    const Fr = F(Math.round(Fp.toNumber() * 100)).div(100);
    if (level < 5 || rng.bool(0.4)) {
      return exact(Lf('Simulated: spot {0}, future {1}. Basis (F − S)?', 'Simüle: spot {0}, vadeli {1}. Baz (F − S)?', S.toNumber(), Fr.toNumber()), Fr.sub(S), M(L('Basis = F − S', 'Baz = F − S'), Lf('{0} − {1} = {2}', '{0} − {1} = {2}', Fr.toNumber(), S.toNumber(), Fr.sub(S).toNumber())), [], 4000);
    }
    const y = Fr.div(S).sub(1).mul(365).div(days).mul(100);
    return {
      ...exact(
        Lf('Simulated: spot {0}, future {1}, {2} days. Implied yield, LINEAR annualisation ACT/365, in %?', 'Simüle: spot {0}, vadeli {1}, {2} gün. Zımni getiri, DOĞRUSAL yıllıklandırma ACT/365, % olarak?', S.toNumber(), Fr.toNumber(), days),
        y,
        M(L('(F/S − 1) × 365/d', '(F/S − 1) × 365/g'), Lf('F/S − 1 = {0}', 'F/S − 1 = {0}', +Fr.div(S).sub(1).toNumber().toFixed(6)), Lf('× 365/{0} = {1}%', '× 365/{0} = %{1}', days, +y.toNumber().toFixed(3))),
        [M(L('Not compound, not continuous', 'Bileşik değil, sürekli değil'), L('This is simple (linear) annualisation. Compound: $\\left(\\frac{F}{S}\\right)^{365/d} - 1$. Continuous: $\\ln\\frac{F}{S} \\times \\frac{365}{d}$. The Lab shows all three side by side.', 'Bu basit (doğrusal) yıllıklandırmadır. Bileşik: $\\left(\\frac{F}{S}\\right)^{365/g} - 1$. Sürekli: $\\ln\\frac{F}{S} \\times \\frac{365}{g}$. Laboratuvar üçünü yan yana gösterir.'))],
        14000
      ),
      tolerance: { kind: 'abs', value: 0.02 },
      unit: 'pct',
      answerText: Lf('{0}%', '%{0}', +y.toNumber().toFixed(3)),
    };
  },
};

const positionSize: Generator = {
  id: 'positionSize',
  category: 'financial',
  name: L('Position sizing', 'Pozisyon büyüklüğü'),
  minLevel: 3,
  make(rng) {
    const risk = rng.pick([5000, 10000, 20000, 25000, 50000]);
    const stop = F(rng.int(5, 80)).div(rng.pick([1, 10]));
    const mult = rng.pick([1, 10, 100]);
    const perContract = stop.mul(mult);
    const n = risk / perContract.toNumber();
    const ans = Math.floor(n + 1e-9);
    return exact(
      Lf('Risk budget {0}; stop distance {1} points; multiplier {2} per point. Max whole contracts?', 'Risk bütçesi {0}; stop mesafesi {1} puan; puan başı çarpan {2}. En fazla kaç tam kontrat?', risk, stop.toNumber(), mult),
      F(ans),
      M(L('Risk ÷ (stop × multiplier), round DOWN', 'Risk ÷ (stop × çarpan), AŞAĞI yuvarla'), Lf('Risk per contract = {0} × {1} = {2}', 'Kontrat başı risk = {0} × {1} = {2}', stop.toNumber(), mult, perContract.toNumber()), Lf('{0} ÷ {1} = {2} → {3}', '{0} ÷ {1} = {2} → {3}', risk, perContract.toNumber(), +n.toFixed(3), ans)),
      [],
      8000
    );
  },
};

const notional: Generator = {
  id: 'notional',
  category: 'financial',
  name: L('Contract notional', 'Kontrat nominali'),
  minLevel: 2,
  make(rng) {
    const px = F(rng.int(1000, 15000)).div(rng.pick([1, 10, 100]));
    const mult = rng.pick([1, 10, 50, 100, 1000]);
    const n = rng.int(1, 250);
    const v = px.mul(mult).mul(n);
    return exact(Lf('{0} contracts at price {1}, multiplier {2}. Notional?', 'Fiyat {1}, çarpan {2} ile {0} kontrat. Nominal?', n, px.toNumber(), mult), v, M(L('Price × multiplier × contracts', 'Fiyat × çarpan × kontrat'), Lf('{0} × {1} = {2}', '{0} × {1} = {2}', px.toNumber(), mult, px.mul(mult).toNumber()), Lf('× {0} = {1}', '× {0} = {1}', n, v.toNumber())), [], 7000);
  },
};

const weightedAvg: Generator = {
  id: 'weightedAvg',
  category: 'financial',
  name: L('Weighted average fill price', 'Ağırlıklı ortalama dolum fiyatı'),
  minLevel: 3,
  make(rng, level) {
    const base = rng.int(50, 500);
    const fills = Array.from({ length: level >= 11 ? rng.int(3, level >= 16 ? 6 : 4) : rng.int(2, 3) }, () => ({ p: F(base).add(F(rng.int(-20, 20)).div(10)), q: rng.int(1, 9) * 100 }));
    const totQ = fills.reduce((s, f) => s + f.q, 0);
    const vw = fills.reduce((s, f) => s.add(f.p.mul(f.q)), F(0)).div(totQ);
    const desc = fills.map((f) => `${f.q} @ ${f.p.toNumber()}`).join(', ');
    return {
      ...exact(
        Lf('Fills: {0}. Average price (3 dp)?', 'Dolumlar: {0}. Ortalama fiyat (3 ondalık)?', desc),
        vw,
        M(L('Average the deviations from a base price', 'Bir baz fiyattan sapmaların ortalamasını alın'), Lf('Base {0}; deviation × qty summed / total qty {1}', 'Baz {0}; sapma × miktar toplamı / toplam miktar {1}', base, totQ), Lf('= {0} + {1} = {2}', '= {0} + {1} = {2}', base, +vw.sub(base).toNumber().toFixed(4), +vw.toNumber().toFixed(4))),
        [M(L('Direct', 'Doğrudan'), L('Σ pᵢqᵢ / Σ qᵢ', 'Σ pᵢqᵢ / Σ qᵢ'))],
        12000
      ),
      tolerance: { kind: 'abs', value: 0.0006 },
    };
  },
};

const expectedValue: Generator = {
  id: 'expectedValue',
  category: 'financial',
  name: L('Expected value & probability', 'Beklenen değer ve olasılık'),
  minLevel: 2,
  make(rng, level) {
    if (rng.bool()) {
      // dice
      const target = rng.int(2, 12);
      const ways = 6 - Math.abs(7 - target);
      const p = new Fraction(BigInt(ways), 36n);
      return exact(Lf('Two fair dice. P(sum = {0})? (fraction)', 'İki adil zar. P(toplam = {0})? (kesir)', target), p, M(L('Count outcomes out of 36', '36 sonuç içinden sayın'), Lf('Ways to make {0}: 6 − |7 − {0}| = {1}', '{0} yapmanın yolu: 6 − |7 − {0}| = {1}', target, ways), Lf('{0}/36 = {1}', '{0}/36 = {1}', ways, p.toString())), [], 6000, { decimalFallback: 0.0005, answerText: Lf('{0}', '{0}', p.toString()) });
    }
    const outcomes = Array.from({ length: level >= 5 ? 3 : 2 }, () => ({ p: rng.int(1, 5), x: rng.int(-20, 40) }));
    const tot = outcomes.reduce((s, o) => s + o.p, 0);
    const ev = outcomes.reduce((s, o) => s.add(F(o.x).mul(o.p)), F(0)).div(tot);
    const desc = outcomes.map((o) => `${o.p}/${tot} → ${o.x}`).join('; ');
    return exact(Lf('Payoffs: {0}. Expected value?', 'Getiriler: {0}. Beklenen değer?', desc), ev, M(L('Σ pᵢ xᵢ', 'Σ pᵢ xᵢ'), Lf('({0}) / {1} = {2}', '({0}) / {1} = {2}', outcomes.map((o) => `${o.p}×${o.x}`).join(' + '), tot, ev.toString())), [], 8000, { decimalFallback: 0.0005 });
  },
};

const simpleYield: Generator = {
  id: 'simpleYield',
  category: 'financial',
  name: L('Current yield & simple return', 'Cari getiri ve basit getiri'),
  minLevel: 2,
  make(rng) {
    const c = F(rng.int(2, 14));
    const px = F(rng.pick([80, 90, 95, 96, 100, 104, 110, 120, 125]));
    const y = c.div(px).mul(100);
    return {
      ...exact(Lf('Coupon {0} per 100 face, price {1}. Current yield in %?', '100 nominal başına kupon {0}, fiyat {1}. Cari getiri % ?', c.toNumber(), px.toNumber()), y, M(L('Coupon ÷ price', 'Kupon ÷ fiyat'), Lf('{0}/{1} = {2}%', '{0}/{1} = %{2}', c.toNumber(), px.toNumber(), +y.toNumber().toFixed(4))), [], 6000),
      unit: 'pct',
      tolerance: y.terminates() ? { kind: 'exact' } : { kind: 'abs', value: 0.006 },
      answerText: Lf('{0}%', '%{0}', +y.toNumber().toFixed(4)),
    };
  },
};

export const GENERATORS: Generator[] = [
  add, sub, mul, div, decimals, negatives,
  base100, square5, squareNear, diffSquares, multSpecial, complement, fastDiv, estimate,
  pctOf, pctChange, reversePct, bps, compoundPct, pctPoints,
  simplify, fracToDec, decToFrac, fracToPct, fracCompare,
  squares, roots, sciNotation, logs, expApprox, powers,
  compoundInt, cagr, discountFactor, fxConv, forwardPoints, futuresBasis, positionSize, notional, weightedAvg, expectedValue, simpleYield,
];

export const GEN_BY_ID = Object.fromEntries(GENERATORS.map((g) => [g.id, g]));

export const CATEGORIES: { id: import('./types').CategoryId; name: L }[] = [
  { id: 'arithmetic', name: L('Arithmetic', 'Aritmetik') },
  { id: 'shortcuts', name: L('Mental shortcuts', 'Zihinsel kısayollar') },
  { id: 'percent', name: L('Percentages', 'Yüzdeler') },
  { id: 'fractions', name: L('Fractions', 'Kesirler') },
  { id: 'advanced', name: L('Advanced numbers', 'İleri sayılar') },
  { id: 'financial', name: L('Financial arithmetic', 'Finansal aritmetik') },
];

export function makeQuestion(genId: string, rng: Rng, level: number): MathQuestion {
  const g = GEN_BY_ID[genId];
  if (!g) throw new Error(`Unknown generator ${genId}`);
  const seed = rng.seed;
  return { ...g.make(rng, level), gen: g.id, category: g.category, seed, level };
}
