/**
 * Trading-interview generators: probability, conditional probability & Bayes, dice/card/
 * coin problems, combinatorics, expected value with optimal stopping (exact dynamic
 * programming), and sequences. All answers exact (Fraction) and verified by the same
 * checker as Quick Math. All problems are original and parametric.
 */
import { Fraction } from '../../core/fraction';
import type { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';
import type { Generator, MathQuestion, Method } from '../math/types';

type Q = Omit<MathQuestion, 'gen' | 'category' | 'seed' | 'level'>;
const M = (title: L, ...steps: L[]): Method => ({ title, steps });
const fr = (n: bigint | number, d: bigint | number = 1) => new Fraction(BigInt(n), BigInt(d));

export function choose(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  k = Math.min(k, n - k);
  let r = 1n;
  for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i);
  return r;
}
function prob(prompt: L, truth: Fraction, fastest: Method, alts: Method[], targetMs: number, extra: Partial<Q> = {}): Q {
  return {
    prompt,
    exact: truth,
    value: truth.toNumber(),
    answerText: Lf('{0}  (≈ {1})', '{0}  (≈ {1})', truth.toString(), +truth.toNumber().toFixed(4)),
    unit: 'plain',
    tolerance: { kind: 'exact' },
    nature: 'exact',
    decimalFallback: 0.0005,
    inputHint: L('Fraction (a/b) or decimal to 3 dp', 'Kesir (a/b) veya 3 ondalıklı sayı'),
    fastest,
    alternatives: alts,
    targetMs,
    ...extra,
  };
}

const cards: Generator = {
  id: 'cards',
  category: 'probability',
  name: L('Card probability', 'Kart olasılığı'),
  minLevel: 1,
  make(rng: Rng, level) {
    const kind = rng.int(0, level >= 4 ? 3 : 1);
    if (kind === 0) {
      const k = rng.int(2, 3);
      let p = fr(1);
      const parts: string[] = [];
      for (let i = 0; i < k; i++) {
        p = p.mul(fr(13 - i, 52 - i));
        parts.push(`${13 - i}/${52 - i}`);
      }
      return prob(Lf('Draw {0} cards without replacement. P(all hearts)?', 'İadesiz {0} kart çekiliyor. P(hepsi kupa)?', k), p, M(L('Multiply sequential conditional probabilities', 'Ardışık koşullu olasılıkları çarpın'), Lf('{0} = {1}', '{0} = {1}', parts.join(' × '), p.toString())), [M(L('Combinations', 'Kombinasyon'), Lf('C(13,{0}) / C(52,{0})', 'C(13,{0}) / C(52,{0})', k))], 15000);
    }
    if (kind === 1) {
      const k = rng.int(2, 5);
      const p = fr(1).sub(new Fraction(choose(48, k), choose(52, k)));
      return prob(Lf('Draw {0} cards. P(at least one ace)?', '{0} kart çekiliyor. P(en az bir as)?', k), p, M(L('Complement', 'Tümleyen'), Lf('1 − P(no ace) = 1 − C(48,{0})/C(52,{0})', '1 − P(as yok) = 1 − C(48,{0})/C(52,{0})', k), Lf('= {0}', '= {0}', p.toString())), [], 20000);
    }
    if (kind === 2) {
      const p = fr(26, 52).mul(fr(26, 51));
      return prob(L('Two cards drawn. P(first red, second black)?', 'İki kart çekiliyor. P(ilki kırmızı, ikincisi siyah)?'), p, M(L('Sequential', 'Ardışık'), L('26/52 × 26/51 = 13/51', '26/52 × 26/51 = 13/51')), [], 12000);
    }
    const p = fr(3, 51);
    return prob(L('Two cards drawn. P(they form a pair — same rank)?', 'İki kart çekiliyor. P(çift — aynı değer)?'), p, M(L('First card is free', 'İlk kart serbest'), L('Second must match one of 3 remaining of that rank: 3/51 = 1/17', 'İkinci kart o değerden kalan 3 karttan biri olmalı: 3/51 = 1/17')), [], 10000);
  },
};

const dice: Generator = {
  id: 'dice',
  category: 'probability',
  name: L('Dice problems', 'Zar problemleri'),
  minLevel: 1,
  make(rng, level) {
    const kind = rng.int(0, level >= 4 ? 3 : 1);
    if (kind === 0) {
      const n = rng.int(2, 6);
      const p = fr(1).sub(fr(5, 6).pow(n));
      return prob(Lf('Roll a fair die {0} times. P(at least one six)?', 'Adil bir zar {0} kez atılıyor. P(en az bir altı)?', n), p, M(L('Complement', 'Tümleyen'), Lf('1 − (5/6)^{0} = {1}', '1 − (5/6)^{0} = {1}', n, p.toString())), [], 12000);
    }
    if (kind === 1) {
      const t = rng.int(4, 11);
      let ways = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= t) ways++;
      const p = fr(ways, 36);
      return prob(Lf('Two dice. P(sum ≥ {0})?', 'İki zar. P(toplam ≥ {0})?', t), p, M(L('Count the 6×6 grid', '6×6 tabloyu sayın'), Lf('{0} favourable outcomes out of 36 → {1}', '36 sonuçtan {0} uygun → {1}', ways, p.toString())), [], 12000);
    }
    if (kind === 2) {
      const n = rng.int(2, 3);
      // E[max of n dice] = Σ_{k=1}^{6} P(max ≥ k) = Σ (1 − ((k−1)/6)^n)
      let e = fr(0);
      for (let k = 1; k <= 6; k++) e = e.add(fr(1).sub(fr(k - 1, 6).pow(n)));
      return prob(Lf('Roll {0} fair dice. Expected value of the maximum?', '{0} adil zar atılıyor. Maksimumun beklenen değeri?', n), e, M(L('Tail-sum formula', 'Kuyruk toplamı formülü'), L('E[X] = Σₖ P(X ≥ k) for non-negative integers', 'Negatif olmayan tam sayılar için E[X] = Σₖ P(X ≥ k)'), Lf('P(max ≥ k) = 1 − ((k−1)/6)^{0} → sum = {1}', 'P(max ≥ k) = 1 − ((k−1)/6)^{0} → toplam = {1}', n, e.toString())), [], 30000);
    }
    const faces = rng.pick([4, 6, 8, 12, 20]);
    return prob(Lf('Expected number of rolls of a fair {0}-sided die until the first {0}?', 'Adil {0} yüzlü zarda ilk {0} gelene kadar beklenen atış sayısı?', faces), fr(faces), M(L('Geometric distribution', 'Geometrik dağılım'), Lf('E = 1/p = {0}', 'E = 1/p = {0}', faces)), [], 6000, { decimalFallback: 0 });
  },
};

const coins: Generator = {
  id: 'coins',
  category: 'probability',
  name: L('Coin tosses', 'Yazı-tura'),
  minLevel: 1,
  make(rng, level) {
    const kind = rng.int(0, level >= 3 ? 2 : 1);
    if (kind === 0) {
      const n = rng.int(3, 10);
      const k = rng.int(0, n);
      const p = new Fraction(choose(n, k), 2n ** BigInt(n));
      return prob(Lf('{0} fair coin tosses. P(exactly {1} heads)?', '{0} adil para atışı. P(tam {1} yazı)?', n, k), p, M(L('Binomial', 'Binom'), Lf('C({0},{1}) / 2^{0} = {2}/{3} = {4}', 'C({0},{1}) / 2^{0} = {2}/{3} = {4}', n, k, choose(n, k).toString(), (2n ** BigInt(n)).toString(), p.toString())), [], 15000);
    }
    if (kind === 1) {
      const pat = rng.pick(['HH', 'HT', 'HHH']);
      const e = { HH: 6, HT: 4, HHH: 14 }[pat]!;
      return prob(Lf('Expected number of fair-coin tosses until you first see {0}?', '{0} ilk kez görülene kadar beklenen atış sayısı?', pat), fr(e), M(L('Markov chain on progress states', 'İlerleme durumları üzerinde Markov zinciri'), pat === 'HT' ? L('From start: wait for H (2 tosses), then wait for T (2 tosses) — an H keeps you in place → 4', 'Başlangıçtan: H için bekle (2 atış), sonra T için bekle (2 atış) — H gelirse yerinde kalırsınız → 4') : L('Let Eₖ = expected remaining tosses with k matched; failure resets to 0. Solve the linear system.', 'Eₖ = k eşleşme varken kalan beklenen atış; başarısızlık 0’a döndürür. Doğrusal sistemi çözün.'), Lf('Answer: {0}', 'Cevap: {0}', e)), [M(L('Shortcut for runs of n heads', 'n yazı serisi için kısayol'), L('$E = 2^{n+1} - 2$', '$E = 2^{n+1} - 2$'))], 20000, { decimalFallback: 0 });
    }
    const n = rng.pick([3, 5, 7, 9]);
    return prob(Lf('{0} fair tosses (odd). P(more heads than tails)?', '{0} adil atış (tek sayı). P(yazı sayısı turadan fazla)?', n), fr(1, 2), M(L('Symmetry', 'Simetri'), L('No ties are possible with an odd count; heads-majority and tails-majority are mirror images → 1/2', 'Tek sayıda beraberlik olamaz; yazı çoğunluğu ve tura çoğunluğu simetriktir → 1/2')), [], 8000);
  },
};

const bayes: Generator = {
  id: 'bayes',
  category: 'probability',
  name: L('Bayes’ theorem', 'Bayes teoremi'),
  minLevel: 2,
  make(rng) {
    const prev = fr(rng.pick([1, 2, 5, 10, 20]), 100);
    const sens = fr(rng.pick([80, 90, 95, 99]), 100);
    const spec = fr(rng.pick([80, 90, 95, 99]), 100);
    const tp = prev.mul(sens);
    const fp = fr(1).sub(prev).mul(fr(1).sub(spec));
    const post = tp.div(tp.add(fp));
    const pn = prev.toNumber() * 100;
    return prob(
      Lf('A trading signal fires on {0}% of true breakouts and falsely on {1}% of non-breakouts. Breakouts occur {2}% of the time. P(breakout | signal)?', 'Bir alım-satım sinyali gerçek kırılımların %{0}’inde, kırılım olmayanların %{1}’inde yanlışlıkla tetikleniyor. Kırılımlar zamanın %{2}’sinde oluyor. P(kırılım | sinyal)?', sens.toNumber() * 100, +(100 - spec.toNumber() * 100).toFixed(0), pn),
      post,
      M(L('Natural frequencies (imagine 10,000 cases)', 'Doğal frekanslar (10000 vaka düşünün)'), Lf('True positives: 10000 × {0} × {1} = {2}', 'Doğru pozitif: 10000 × {0} × {1} = {2}', prev.toNumber(), sens.toNumber(), tp.mul(10000).toNumber()), Lf('False positives: 10000 × {0} × {1} = {2}', 'Yanlış pozitif: 10000 × {0} × {1} = {2}', fr(1).sub(prev).toNumber(), fr(1).sub(spec).toNumber(), fp.mul(10000).toNumber()), Lf('Posterior = {0} / ({0} + {1}) = {2}', 'Sonsal = {0} / ({0} + {1}) = {2}', tp.mul(10000).toNumber(), fp.mul(10000).toNumber(), post.toString())),
      [M(L('Formula', 'Formül'), L('P(B|S) = P(S|B)P(B) / [P(S|B)P(B) + P(S|¬B)P(¬B)]', 'P(B|S) = P(S|B)P(B) / [P(S|B)P(B) + P(S|¬B)P(¬B)]'))],
      40000
    );
  },
};

const urn: Generator = {
  id: 'urn',
  category: 'probability',
  name: L('Conditional probability (urns)', 'Koşullu olasılık (torbalar)'),
  minLevel: 2,
  make(rng) {
    const r = rng.int(2, 8);
    const b = rng.int(2, 8);
    const n = r + b;
    const same = fr(r * (r - 1) + b * (b - 1), n * (n - 1));
    return prob(Lf('A bag has {0} red and {1} blue balls. Draw 2 without replacement. P(same colour)?', 'Torbada {0} kırmızı ve {1} mavi top var. İadesiz 2 top çekiliyor. P(aynı renk)?', r, b), same, M(L('Sum of the two ways', 'İki yolun toplamı'), Lf('P(RR) + P(BB) = {0}·{1}/({2}·{3}) + {4}·{5}/({2}·{3}) = {6}', 'P(KK) + P(MM) = {0}·{1}/({2}·{3}) + {4}·{5}/({2}·{3}) = {6}', r, r - 1, n, n - 1, b, b - 1, same.toString())), [], 20000);
  },
};

const combinatorics: Generator = {
  id: 'combinatorics',
  category: 'probability',
  name: L('Combinatorics', 'Kombinatorik'),
  minLevel: 1,
  make(rng, level) {
    const kind = rng.int(0, level >= 4 ? 2 : 1);
    if (kind === 0) {
      const n = rng.int(5, level >= 11 ? 30 : 14);
      const k = rng.int(2, Math.min(level >= 11 ? 9 : 5, n - 1));
      return prob(Lf('How many ways to choose a committee of {1} from {0} people?', '{0} kişiden {1} kişilik kaç farklı komite seçilebilir?', n, k), new Fraction(choose(n, k)), M(L('n! / (k!(n−k)!)', 'n! / (k!(n−k)!)'), Lf('C({0},{1}) = {2}', 'C({0},{1}) = {2}', n, k, choose(n, k).toString())), [M(L('Symmetry', 'Simetri'), Lf('C(n,k) = C(n,n−k): pick the smaller of {0} and {1}', 'C(n,k) = C(n,n−k): {0} ve {1} arasından küçüğünü seçin', k, n - k))], 10000, { decimalFallback: 0, inputHint: L('Integer', 'Tam sayı') });
    }
    if (kind === 1) {
      const n = rng.int(4, level >= 11 ? 14 : 8);
      const k = rng.int(2, Math.min(level >= 11 ? 6 : 4, n));
      let p = 1n;
      for (let i = 0; i < k; i++) p *= BigInt(n - i);
      return prob(Lf('How many ordered podiums (1st..{1}) from {0} traders?', '{0} trader arasından kaç farklı sıralı kürsü (1.–{1}.) oluşturulabilir?', n, k), new Fraction(p), M(L('Permutations n!/(n−k)!', 'Permütasyon n!/(n−k)!'), Lf('{0} = {1}', '{0} = {1}', Array.from({ length: k }, (_, i) => n - i).join(' × '), p.toString())), [], 8000, { decimalFallback: 0, inputHint: L('Integer', 'Tam sayı') });
    }
    const word = rng.pick(level >= 11 ? ['COLLATERAL', 'VOLATILITY', 'ARBITRAGE', 'SETTLEMENT', 'LIQUIDITY', 'STATISTICS'] : ['LEVEL', 'TRADER', 'MARGIN', 'OPTIONS', 'BASIS', 'SETTLE']);
    const counts = new Map<string, number>();
    for (const ch of word) counts.set(ch, (counts.get(ch) ?? 0) + 1);
    let num = 1n;
    for (let i = 2; i <= word.length; i++) num *= BigInt(i);
    let den = 1n;
    const rep: string[] = [];
    for (const [ch, c] of counts) {
      for (let i = 2; i <= c; i++) den *= BigInt(i);
      if (c > 1) rep.push(`${ch}×${c}`);
    }
    const v = new Fraction(num / den);
    return prob(Lf('Distinct arrangements of the letters of {0}?', '{0} kelimesinin harflerinin farklı dizilişleri?', word), v, M(L('Multinomial: n! / Π(repeats!)', 'Multinom: n! / Π(tekrar!)'), Lf('{0}! / ({1}) = {2}', '{0}! / ({1}) = {2}', word.length, rep.length ? rep.join(', ') + ' !' : '1', v.toString())), [], 15000, { decimalFallback: 0, inputHint: L('Integer', 'Tam sayı') });
  },
};

/** Exact value of "roll an s-sided die, may re-roll up to n times, receive the final face". */
export function rerollValue(sides: number, rerolls: number): { value: Fraction; thresholds: number[] } {
  let v = fr(sides + 1, 2); // no rerolls left: E[face]
  const thresholds: number[] = [];
  for (let k = 1; k <= rerolls; k++) {
    let acc = fr(0);
    for (let f = 1; f <= sides; f++) acc = acc.add(fr(f).cmp(v) >= 0 ? fr(f) : v);
    thresholds.unshift(Math.ceil(v.toNumber()) - 1); // re-roll if face ≤ this (face < continuation value)
    v = acc.div(sides);
  }
  return { value: v, thresholds };
}

const evGames: Generator = {
  id: 'evGames',
  category: 'probability',
  name: L('Expected value & optimal stopping', 'Beklenen değer ve optimal durma'),
  minLevel: 3,
  make(rng) {
    const sides = rng.pick([6, 6, 8, 10, 4]);
    const n = rng.int(1, 3);
    const { value, thresholds } = rerollValue(sides, n);
    return prob(
      Lf('Roll a fair {0}-sided die; you are paid the face value. You may re-roll up to {1} time(s) (must accept the last roll). Value of the game with optimal play?', 'Adil {0} yüzlü bir zar atıyorsunuz; yüz değeri kadar ödeme alıyorsunuz. En fazla {1} kez yeniden atabilirsiniz (son atışı kabul etmelisiniz). Optimal oyunda oyunun değeri?', sides, n),
      value,
      M(L('Backward induction', 'Geriye doğru tümevarım'), Lf('With no re-rolls left, E = {0}', 'Yeniden atış kalmadığında E = {0}', (sides + 1) / 2), L('With one more re-roll, keep a face only if it beats the continuation value; average.', 'Bir atış hakkı daha varken, yüzü yalnızca devam değerini aşıyorsa tutun; ortalamasını alın.'), Lf('Re-roll thresholds (re-roll if ≤): {0}', 'Yeniden atma eşikleri (≤ ise yeniden at): {0}', thresholds.join(', ')), Lf('Value = {0}', 'Değer = {0}', value.toString())),
      [],
      45000
    );
  },
};

function seqQ(prompt: L, next: number, rule: L, ms: number): Q {
  return { prompt, exact: fr(next), value: next, answerText: Lf('{0}', '{0}', next), unit: 'plain', tolerance: { kind: 'exact' }, nature: 'exact', fastest: M(L('Rule', 'Kural'), rule), alternatives: [M(L('General tactic', 'Genel taktik'), L('Take first differences, then ratios; check squares/cubes ± constant; look for interleaved sequences.', 'Önce farkları, sonra oranları alın; kare/küp ± sabit kontrol edin; iç içe dizilere bakın.'))], targetMs: ms };
}
const sequences: Generator = {
  id: 'sequences',
  category: 'sequences',
  name: L('Sequences & patterns', 'Diziler ve örüntüler'),
  minLevel: 1,
  make(rng, level) {
    const kind = rng.int(0, level >= 6 ? 6 : level >= 3 ? 4 : 2);
    const show = (xs: number[]) => xs.join(', ') + ', ?';
    switch (kind) {
      case 0: {
        const a = rng.int(-20, 50);
        const d = rng.int(-9, 15) || 4;
        const xs = Array.from({ length: 5 }, (_, i) => a + i * d);
        return seqQ(Lf('{0}', '{0}', show(xs)), a + 5 * d, Lf('Arithmetic: +{0}', 'Aritmetik: +{0}', d), 6000);
      }
      case 1: {
        const a = rng.int(1, 6);
        const r = rng.pick([2, 3, -2]);
        const xs = Array.from({ length: 5 }, (_, i) => a * r ** i);
        return seqQ(Lf('{0}', '{0}', show(xs)), a * r ** 5, Lf('Geometric: ×{0}', 'Geometrik: ×{0}', r), 7000);
      }
      case 2: {
        const c = rng.int(-5, 5);
        const s = rng.int(1, 4);
        const xs = Array.from({ length: 5 }, (_, i) => (i + s) ** 2 + c);
        return seqQ(Lf('{0}', '{0}', show(xs)), (5 + s) ** 2 + c, Lf('n² {0} {1}', 'n² {0} {1}', c >= 0 ? '+' : '−', Math.abs(c)), 10000);
      }
      case 3: {
        const a = rng.int(1, 5);
        const b = rng.int(1, 7);
        const xs = [a, b];
        while (xs.length < 7) xs.push(xs[xs.length - 1] + xs[xs.length - 2]);
        return seqQ(Lf('{0}', '{0}', show(xs.slice(0, 6))), xs[6], L('Fibonacci-type: each term is the sum of the previous two', 'Fibonacci tipi: her terim önceki ikisinin toplamı'), 9000);
      }
      case 4: {
        const a = rng.int(1, 9);
        const d1 = rng.int(1, 4);
        const dd = rng.int(1, 3);
        const xs = [a];
        let d = d1;
        while (xs.length < 7) {
          xs.push(xs[xs.length - 1] + d);
          d += dd;
        }
        return seqQ(Lf('{0}', '{0}', show(xs.slice(0, 6))), xs[6], Lf('Second differences constant (= {0})', 'İkinci farklar sabit (= {0})', dd), 12000);
      }
      case 5: {
        const a = rng.int(1, 20);
        const b = rng.int(30, 60);
        const da = rng.int(2, 6);
        const db = -rng.int(1, 5);
        const xs: number[] = [];
        for (let i = 0; i < 4; i++) xs.push(a + i * da, b + i * db);
        return seqQ(Lf('{0}', '{0}', show(xs.slice(0, 7))), xs[7], Lf('Interleaved: odd positions +{0}, even positions {1}', 'İç içe: tek pozisyonlar +{0}, çift pozisyonlar {1}', da, db), 14000);
      }
      default: {
        const m = rng.int(2, 3);
        const c = rng.int(-3, 3) || 1;
        const xs = [rng.int(1, 4)];
        while (xs.length < 6) xs.push(xs[xs.length - 1] * m + c);
        return seqQ(Lf('{0}', '{0}', show(xs.slice(0, 5))), xs[5], Lf('xₙ₊₁ = {0}·xₙ {1} {2}', 'xₙ₊₁ = {0}·xₙ {1} {2}', m, c >= 0 ? '+' : '−', Math.abs(c)), 15000);
      }
    }
  },
};

export const ARENA_GENERATORS: Generator[] = [cards, dice, coins, bayes, urn, combinatorics, evGames, sequences];

// ---------------------------------------------------------------- Confidence-interval market game
export interface CiItem {
  prompt: L;
  truth: number;
  hint: L;
}
/** Quantities whose true value is computable (no external facts) — quote a market around them. */
export function makeCiItem(rng: Rng): CiItem {
  const k = rng.int(0, 5);
  if (k === 0) {
    const n = rng.int(15, 40);
    let lg = 0;
    for (let i = 2; i <= n; i++) lg += Math.log10(i);
    return { prompt: Lf('Number of digits in {0}!', '{0}! sayısının basamak sayısı', n), truth: Math.floor(lg) + 1, hint: L('Stirling: log₁₀ n! ≈ n log₁₀(n/e) + ½ log₁₀(2πn)', 'Stirling: log₁₀ n! ≈ n log₁₀(n/e) + ½ log₁₀(2πn)') };
  }
  if (k === 1) {
    const a = rng.int(11, 99), b = rng.int(11, 99), c = rng.int(11, 99);
    return { prompt: Lf('{0} × {1} × {2}', '{0} × {1} × {2}', a, b, c), truth: a * b * c, hint: L('Round each factor; track the % errors', 'Her çarpanı yuvarlayın; yüzde hataları takip edin') };
  }
  if (k === 2) {
    const b = rng.pick([1.05, 1.07, 1.1, 1.15, 1.2]);
    const n = rng.int(10, 40);
    return { prompt: Lf('{0}^{1}', '{0}^{1}', b, n), truth: b ** n, hint: L('Use ln: n·ln(b) and rule of 72', 'ln kullanın: n·ln(b) ve 72 kuralı') };
  }
  if (k === 3) {
    const n = rng.int(20, 60);
    return { prompt: Lf('Sum of the squares 1² + 2² + … + {0}²', '1² + 2² + … + {0}² toplamı', n), truth: (n * (n + 1) * (2 * n + 1)) / 6, hint: L('n(n+1)(2n+1)/6 ≈ n³/3', 'n(n+1)(2n+1)/6 ≈ n³/3') };
  }
  if (k === 4) {
    const n = rng.int(1000, 99999);
    return { prompt: Lf('√{0}', '√{0}', n), truth: Math.sqrt(n), hint: L('Bracket between perfect squares', 'Tam kareler arasına sıkıştırın') };
  }
  const n = rng.int(30, 64);
  return { prompt: Lf('2^{0}', '2^{0}', n), truth: 2 ** n, hint: L('2¹⁰ ≈ 10³ (1024)', '2¹⁰ ≈ 10³ (1024)') };
}
/** Score a CI quote: 0 if the truth is outside; otherwise higher for tighter (log-width) markets. */
export function scoreCi(bid: number, ask: number, truth: number): { hit: boolean; score: number } {
  if (!(bid < ask) || truth < bid || truth > ask) return { hit: false, score: 0 };
  const width = Math.log(Math.max(ask, 1e-9) / Math.max(bid, 1e-9));
  return { hit: true, score: Math.max(1, Math.round(100 * Math.exp(-width * 3))) };
}
