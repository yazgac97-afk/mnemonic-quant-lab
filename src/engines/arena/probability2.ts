/**
 * Probability Gym families (v2). Every truth is an exact rational, derived in closed form and
 * cross-checked against brute-force enumeration or exact recursion in tests/probability2.test.ts.
 */
import { Fraction } from '../../core/fraction';
import type { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';
import type { Generator, MathQuestion, Method } from '../math/types';

type Q = Omit<MathQuestion, 'gen' | 'category' | 'seed' | 'level'>;
const M = (title: L, ...steps: L[]): Method => ({ title, steps });
const fr = (n: number | bigint, d: number | bigint = 1) => new Fraction(BigInt(n), BigInt(d));
const tierOf = (lv: number, cuts: number[]) => cuts.filter((c) => lv >= c).length;

function ans(prompt: L, truth: Fraction, fastest: Method, alts: Method[], targetMs: number, hint?: L): Q {
  return {
    prompt, exact: truth, value: truth.toNumber(),
    answerText: truth.isInteger() ? Lf('{0}', '{0}', truth.toString()) : Lf('{0}  (≈ {1})', '{0}  (≈ {1})', truth.toString(), +truth.toNumber().toFixed(4)),
    unit: 'plain', tolerance: { kind: 'exact' }, nature: 'exact', decimalFallback: 0.0005,
    inputHint: hint ?? L('Fraction (a/b) or decimal to 3 dp', 'Kesir (a/b) veya 3 ondalıklı sayı'),
    fastest, alternatives: alts, targetMs,
  };
}

/** Expected fair-coin flips until pattern appears = Σ 2^k over k where the length-k prefix equals the suffix. */
export function patternWait(p: string): number {
  let e = 0;
  for (let k = 1; k <= p.length; k++) if (p.slice(0, k) === p.slice(p.length - k)) e += 2 ** k;
  return e;
}
const patternWaitGen: Generator = {
  id: 'patternWait', category: 'probability', name: L('Waiting time for a coin pattern', 'Yazı-tura deseni için bekleme süresi'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const len = [2, 3, 4][tierOf(lv, [4, 7])];
    const p = Array.from({ length: len }, () => (r.bool() ? 'H' : 'T')).join('');
    const pTr = p.replace(/H/g, 'Y'); // TR: Y = yazı, T = tura
    const overl = Array.from({ length: len }, (_, i) => i + 1).filter((k) => p.slice(0, k) === p.slice(len - k));
    const e = patternWait(p);
    return ans(Lf('A fair coin is flipped until the sequence {0} first appears (H = heads). Expected number of flips?', 'Hilesiz bir para {0} dizisi ilk kez görünene kadar atılıyor (Y = yazı, T = tura). Beklenen atış sayısı?', { en: p, tr: pTr }), fr(e),
      M(L('Overlap (Conway) rule', 'Örtüşme (Conway) kuralı'), Lf('Prefix = suffix for lengths {0}', 'Ön ek = son ek uzunlukları: {0}', overl.join(', ')), Lf('E = Σ 2^k = {0}', 'E = Σ 2^k = {0}', overl.map((k) => 2 ** k).join(' + ') + ` = ${e}`)),
      [M(L('Markov chain', 'Markov zinciri'), L('States = longest matched prefix; solve the linear equations for expected steps to absorption.', 'Durumlar = eşleşen en uzun ön ek; soğurulmaya kadar beklenen adım için doğrusal denklemleri çözün.'))], 15000, L('Whole number', 'Tam sayı'));
  },
};

/** P(at least one repeat) when n draws are made uniformly from d values. */
export function repeatProb(n: number, d: number): Fraction {
  let distinct = fr(1);
  for (let i = 0; i < n; i++) distinct = distinct.mul(fr(d - i, d));
  return fr(1).sub(distinct);
}
const birthdayGen: Generator = {
  id: 'birthday', category: 'probability', name: L('Birthday-type repeats', 'Doğum günü tipi tekrarlar'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const t = tierOf(lv, [4, 7]);
    const d = r.pick([[6, 8], [6, 10, 12], [10, 12, 20]][t]);
    const n = r.int(2, Math.min(d, [3, 4, 5][t]));
    const p = repeatProb(n, d);
    const terms = Array.from({ length: n }, (_, i) => `${d - i}/${d}`).join(' × ');
    return ans(Lf('{0} independent rolls of a fair {1}-sided die. Probability that at least two rolls are equal?', 'Hilesiz {1} yüzlü zar {0} kez bağımsız atılıyor. En az iki atışın eşit olma olasılığı?', n, d), p,
      M(L('Complement: all different', 'Tümleyen: hepsi farklı'), Lf('P(all different) = {0}', 'P(hepsi farklı) = {0}', terms), Lf('1 − that = {0}', '1 − bu = {0}', p.toString())),
      [M(L('Counting', 'Sayma'), Lf('Distinct sequences = {0}·…·{1}; total = {0}^{2}', 'Farklı diziler = {0}·…·{1}; toplam = {0}^{2}', d, d - n + 1, n))], 14000);
  },
};

/** Probability of reaching N before 0 from i with up-probability p (exact). */
export function ruinProb(i: number, N: number, p: Fraction): Fraction {
  const q = fr(1).sub(p);
  if (p.eq(q)) return fr(i, N);
  const rho = q.div(p);
  return rho.pow(i).sub(fr(1)).div(rho.pow(N).sub(fr(1)));
}
const ruinGen: Generator = {
  id: 'gamblersRuin', category: 'probability', name: L('Gambler’s ruin', 'Kumarbazın iflası'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const N = r.int(3, 4 + Math.min(4, lv)), i = r.int(1, N - 1);
    const fair = lv < 4 || r.bool(0.35);
    const p = fair ? fr(1, 2) : r.pick([fr(2, 3), fr(1, 3), fr(3, 5), fr(2, 5), fr(3, 4)]);
    const truth = ruinProb(i, N, p);
    const how = fair
      ? M(L('Fair game: martingale', 'Adil oyun: martingal'), Lf('Wealth is a martingale, so P(reach {0}) × {0} = {1}', 'Servet bir martingaldir: P({0}’a ulaş) × {0} = {1}', N, i), Lf('P = {0}/{1}', 'P = {0}/{1}', i, N))
      : M(L('Biased game: ρ = q/p', 'Yanlı oyun: ρ = q/p'), Lf('ρ = {0}', 'ρ = {0}', fr(1).sub(p).div(p).toString()), Lf('P = (ρ^{0} − 1)/(ρ^{1} − 1) = {2}', 'P = (ρ^{0} − 1)/(ρ^{1} − 1) = {2}', i, N, truth.toString()));
    return ans(Lf('You start with {0} TRY and bet 1 TRY per round, winning with probability {1}. You stop at {2} TRY or at 0. Probability of reaching {2} TRY?', '{0} TRY ile başlıyorsunuz ve her tur 1 TRY yatırıyorsunuz; kazanma olasılığı {1}. {2} TRY’ye ulaşınca ya da 0’da duruyorsunuz. {2} TRY’ye ulaşma olasılığı?', i, p.toString(), N), truth, how,
      [M(L('First-step analysis', 'İlk adım analizi'), L('P_k = p·P_{k+1} + q·P_{k−1}, P_0 = 0, P_N = 1; solve the recurrence.', 'P_k = p·P_{k+1} + q·P_{k−1}, P_0 = 0, P_N = 1; yinelemeyi çözün.'))], 18000);
  },
};

const coupon: Generator = {
  id: 'couponCollector', category: 'probability', name: L('Coupon collector', 'Kupon toplayıcı'), minLevel: 1,
  make: (r: Rng, lv: number) => {
    const n = r.int(2, [4, 6, 8][tierOf(lv, [4, 7])]);
    let e = fr(0);
    const parts: string[] = [];
    for (let k = 1; k <= n; k++) { e = e.add(fr(n, k)); parts.push(`${n}/${k}`); }
    return ans(Lf('Expected number of rolls of a fair {0}-sided die until every face has appeared at least once?', 'Hilesiz {0} yüzlü bir zarda her yüz en az bir kez görünene kadar beklenen atış sayısı?', n), e,
      M(L('Sum of geometric waits', 'Geometrik beklemelerin toplamı'), Lf('After k faces seen, a new one has probability ({0}−k)/{0}', 'k yüz görüldükten sonra yenisinin olasılığı ({0}−k)/{0}', n), Lf('E = {0} = {1}', 'E = {0} = {1}', parts.join(' + '), e.toString())),
      [M(L('n · H(n)', 'n · H(n)'), Lf('{0} × (1 + 1/2 + … + 1/{0})', '{0} × (1 + 1/2 + … + 1/{0})', n))], 14000);
  },
};

const distinctFaces: Generator = {
  id: 'distinctFaces', category: 'probability', name: L('Linearity of expectation', 'Beklenenin doğrusallığı'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const n = r.pick([4, 6, 8, 10]), k = r.int(2, 3 + Math.min(4, lv));
    const miss = fr(n - 1, n).pow(k);
    const e = fr(n).mul(fr(1).sub(miss));
    return ans(Lf('A fair {0}-sided die is rolled {1} times. Expected number of distinct faces seen?', 'Hilesiz {0} yüzlü zar {1} kez atılıyor. Görülen farklı yüz sayısının beklenen değeri?', n, k), e,
      M(L('Indicator per face', 'Her yüz için gösterge'), Lf('P(a given face never appears) = ({0}/{1})^{2}', 'P(belirli bir yüz hiç gelmez) = ({0}/{1})^{2}', n - 1, n, k), Lf('E = {0} × (1 − ({1}/{0})^{2}) = {3}', 'E = {0} × (1 − ({1}/{0})^{2}) = {3}', n, n - 1, k, e.toString())),
      [M(L('Why not count cases?', 'Neden durum saymıyoruz?'), L('Indicators need no independence — summing their means is exact.', 'Göstergeler bağımsızlık gerektirmez — ortalamaların toplamı kesindir.'))], 15000);
  },
};

const orderStat: Generator = {
  id: 'orderStats', category: 'probability', name: L('Order statistics of uniforms', 'Düzgün dağılımların sıra istatistikleri'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const k = r.int(2, 3 + Math.min(5, lv));
    const kind = r.int(0, 2);
    if (kind === 0) return ans(Lf('{0} independent Uniform(0,1) draws. Expected value of the maximum?', '{0} bağımsız Düzgün(0,1) çekiliş. Maksimumun beklenen değeri?', k), fr(k, k + 1),
      M(L('E[max] = k/(k+1)', 'E[maks] = k/(k+1)'), Lf('P(max ≤ x) = x^{0}; density {0}x^{1}', 'P(maks ≤ x) = x^{0}; yoğunluk {0}x^{1}', k, k - 1), Lf('∫ x·{0}x^{1} dx = {0}/{2}', '∫ x·{0}x^{1} dx = {0}/{2}', k, k - 1, k + 1)),
      [M(L('Gaps', 'Boşluklar'), Lf('{0} points split [0,1] into {1} gaps of equal expected size 1/{1}', '{0} nokta [0,1]’i beklenen boyu 1/{1} olan {1} boşluğa böler', k, k + 1))], 9000);
    if (kind === 1) return ans(Lf('{0} independent Uniform(0,1) draws. Expected value of the minimum?', '{0} bağımsız Düzgün(0,1) çekiliş. Minimumun beklenen değeri?', k), fr(1, k + 1),
      M(L('Symmetry with the maximum', 'Maksimumla simetri'), Lf('min = 1 − max of (1 − U); E = 1 − {0}/{1} = 1/{1}', 'min = (1 − U)’ların 1 − maks’ı; E = 1 − {0}/{1} = 1/{1}', k, k + 1)), [], 8000);
    const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [4, 5]]);
    const p = fr(a, b).pow(k);
    return ans(Lf('{0} independent Uniform(0,1) draws. Probability that all are below {1}/{2}?', '{0} bağımsız Düzgün(0,1) çekiliş. Hepsinin {1}/{2}’den küçük olma olasılığı?', k, a, b), p,
      M(L('Independence', 'Bağımsızlık'), Lf('({0}/{1})^{2} = {3}', '({0}/{1})^{2} = {3}', a, b, k, p.toString())), [], 8000);
  },
};

/** P(sum = s | at least one die shows v) for two fair dice, by enumeration. */
export function condDice(s: number, v: number): Fraction {
  let cond = 0, both = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a === v || b === v) { cond++; if (a + b === s) both++; }
  return fr(both, cond);
}
const condDiceGen: Generator = {
  id: 'condDice', category: 'probability', name: L('Conditioning on partial information', 'Kısmi bilgiye koşullama'), minLevel: 1,
  make: (r: Rng, _lv: number) => {
    const v = r.int(1, 6), s = v + r.int(1, 6);
    const p = condDice(s, v);
    let both = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if ((a === v || b === v) && a + b === s) both++;
    return ans(Lf('Two fair dice are rolled. You are told at least one shows {0}. Probability the total is {1}?', 'İki hilesiz zar atılıyor. En az birinin {0} geldiği söyleniyor. Toplamın {1} olma olasılığı?', v, s), p,
      M(L('Shrink the sample space', 'Örnek uzayı küçült'), Lf('Outcomes with a {0}: 11 (not 12 — ({0},{0}) is counted once)', '{0} içeren sonuçlar: 11 (12 değil — ({0},{0}) bir kez sayılır)', v), Lf('Of these, total {0}: {1} → {2}', 'Bunlardan toplamı {0} olan: {1} → {2}', s, both, p.toString())),
      [M(L('Common trap', 'Yaygın tuzak'), L('“At least one” is not “the first die”: the conditioning set has 11 outcomes.', '“En az biri” “ilk zar” değildir: koşul kümesinde 11 sonuç vardır.'))], 12000);
  },
};

const diceVar: Generator = {
  id: 'diceVariance', category: 'probability', name: L('Variance of sums', 'Toplamların varyansı'), minLevel: 2,
  make: (r: Rng, lv: number) => {
    const k = r.int(1, 2 + Math.min(6, lv)), n = r.pick([4, 6, 8, 10, 12]);
    const v1 = fr(n * n - 1, 12);
    const v = v1.mul(fr(k));
    return ans(Lf('Variance of the total of {0} independent fair {1}-sided dice (faces 1…{1})?', '{0} bağımsız hilesiz {1} yüzlü zarın (yüzler 1…{1}) toplamının varyansı?', k, n), v,
      M(L('Discrete uniform variance, then add', 'Kesikli düzgün varyans, sonra topla'), Lf('One die: ({0}² − 1)/12 = {1}', 'Tek zar: ({0}² − 1)/12 = {1}', n, v1.toString()), Lf('× {0} (independent) = {1}', '× {0} (bağımsız) = {1}', k, v.toString())), [], 10000);
  },
};

export const PROB_GENERATORS: Generator[] = [patternWaitGen, birthdayGen, ruinGen, coupon, distinctFaces, orderStat, condDiceGen, diceVar];
