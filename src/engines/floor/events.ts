/**
 * Library of random events with EXACT probabilities (dice, coins, cards, urns, birthdays). Used by the
 * Kelly betting game and the likelihood-ranking game. Every probability is a Fraction computed by
 * enumeration or a closed form — nothing is estimated.
 */
import { Fraction } from '../../core/fraction';
import type { Rng } from '../../core/rng';
import { Lf, type L as LT } from '../../i18n/core';
import { choose } from '../arena/generators';

export interface Ev { id: string; text: LT; p: Fraction; how: LT }
const fr = (n: bigint | number, d: bigint | number = 1) => new Fraction(BigInt(n), BigInt(d));

/** distribution of the sum of n fair dice: counts[s] for s = 0..6n */
export function diceSumCounts(n: number): bigint[] {
  let c: bigint[] = [1n];
  for (let i = 0; i < n; i++) {
    const nx: bigint[] = Array(c.length + 6).fill(0n);
    c.forEach((v, s) => { for (let f = 1; f <= 6; f++) nx[s + f] += v; });
    c = nx;
  }
  return c;
}
const pow6 = (n: number) => 6n ** BigInt(n);

function diceSumEq(n: number, s: number): Fraction { return fr(diceSumCounts(n)[s] ?? 0n, pow6(n)); }
function diceSumGe(n: number, s: number): Fraction { return fr(diceSumCounts(n).slice(s).reduce((a, b) => a + b, 0n), pow6(n)); }
function binomGe(n: number, k: number): Fraction { let t = 0n; for (let j = k; j <= n; j++) t += choose(n, j); return fr(t, 2n ** BigInt(n)); }
function binomEq(n: number, k: number): Fraction { return fr(choose(n, k), 2n ** BigInt(n)); }

type Maker = (rng: Rng, level: number) => Ev;

const FAMILIES: Maker[] = [
  (rng) => { const s = rng.int(4, 10); const p = diceSumEq(2, s); return { id: `2d=${s}`, text: Lf('Two dice sum to exactly {0}', 'İki zarın toplamı tam {0}', s), p, how: Lf('{0} of 36 outcomes', '36 sonucun {0} tanesi', p.mul(36).toString()) }; },
  (rng) => { const s = rng.int(7, 11); const p = diceSumGe(2, s); return { id: `2d>=${s}`, text: Lf('Two dice sum to {0} or more', 'İki zarın toplamı {0} veya üstü', s), p, how: Lf('{0} of 36 outcomes', '36 sonucun {0} tanesi', p.mul(36).toString()) }; },
  (rng) => { const s = rng.int(9, 12); const p = diceSumEq(3, s); return { id: `3d=${s}`, text: Lf('Three dice sum to exactly {0}', 'Üç zarın toplamı tam {0}', s), p, how: Lf('{0} of 216 outcomes', '216 sonucun {0} tanesi', p.mul(216).toString()) }; },
  (rng) => { const n = rng.int(2, 6); const p = fr(1).sub(fr(5n ** BigInt(n), pow6(n))); return { id: `six${n}`, text: Lf('At least one six in {0} rolls', '{0} atışta en az bir altı', n), p, how: Lf('$1 - (5/6)^{{0}}$', '$1 - (5/6)^{{0}}$', n) }; },
  (rng) => { const n = rng.int(3, 6); const q = fr(Array.from({ length: n }, (_, i) => 6 - i).reduce((a, b) => a * b, 1), 6 ** n); return { id: `distinct${n}`, text: Lf('{0} dice all show different faces', '{0} zarın hepsi farklı yüz gösterir', n), p: q, how: Lf('$6 \\cdot 5 \\cdots / 6^{{0}}$', '$6 \\cdot 5 \\cdots / 6^{{0}}$', n) }; },
  (rng) => { const n = rng.int(3, 8); const k = rng.int(Math.ceil(n / 2), n); const p = binomGe(n, k); return { id: `h${n}>=${k}`, text: Lf('At least {1} heads in {0} coin flips', '{0} yazı-turada en az {1} yazı', n, k), p, how: Lf('sum of C({0}, j) for j ≥ {1}, over $2^{{0}}$', 'j ≥ {1} için C({0}, j) toplamı, $2^{{0}}$’e bölü', n, k) }; },
  (rng) => { const n = rng.pick([4, 6, 8]); const k = n / 2; const p = binomEq(n, k); return { id: `h${n}=${k}`, text: Lf('Exactly {1} heads in {0} flips', '{0} atışta tam {1} yazı', n, k), p, how: Lf('C({0}, {1}) / $2^{{0}}$', 'C({0}, {1}) / $2^{{0}}$', n, k) }; },
  () => ({ id: 'pair2', text: Lf('Two cards from a deck form a pair', 'Desteden iki kart çift oluşturur'), p: fr(3, 51), how: Lf('second card matches: 3/51', 'ikinci kart eşleşir: 3/51') }),
  () => ({ id: 'suit2', text: Lf('Two cards from a deck have the same suit', 'Desteden iki kart aynı renkte (takım)'), p: fr(12, 51), how: Lf('second card same suit: 12/51', 'ikinci kart aynı takım: 12/51') }),
  () => ({ id: 'red2', text: Lf('Two cards from a deck are both red', 'Desteden iki kartın ikisi de kırmızı'), p: fr(26 * 25, 52 * 51), how: Lf('26/52 × 25/51', '26/52 × 25/51') }),
  (rng) => { const k = rng.int(2, 4); const p = fr(1).sub(fr(choose(48, k), choose(52, k))); return { id: `ace${k}`, text: Lf('At least one ace in {0} cards', '{0} kartta en az bir as', k), p, how: Lf('1 − C(48,{0})/C(52,{0})', '1 − C(48,{0})/C(52,{0})', k) }; },
  () => ({ id: 'face1', text: Lf('One card is a face card (J, Q, K)', 'Bir kart resimli (J, Q, K)'), p: fr(12, 52), how: Lf('12/52', '12/52') }),
  (rng) => { const r = rng.int(2, 5), b = rng.int(2, 5); const p = fr(r * (r - 1), (r + b) * (r + b - 1)); return { id: `urn${r}-${b}`, text: Lf('Urn with {0} red and {1} blue: two draws are both red', '{0} kırmızı {1} mavi top: iki çekiliş de kırmızı', r, b), p, how: Lf('{0}/{2} × {3}/{4}', '{0}/{2} × {3}/{4}', r, b, r + b, r - 1, r + b - 1) }; },
  (rng) => { const n = rng.int(5, 12); let q = fr(1); for (let i = 0; i < n; i++) q = q.mul(fr(365 - i, 365)); const p = fr(1).sub(q); return { id: `bday${n}`, text: Lf('In a group of {0}, two share a birthday', '{0} kişilik grupta iki kişinin doğum günü aynı', n), p, how: Lf('1 − (365·364·…)/365^{0}', '1 − (365·364·…)/365^{0}', n) }; },
  (rng) => { const m = rng.int(2, 4); const p = fr(1, 2 ** (m - 1)); return { id: `same${m}`, text: Lf('{0} coin flips all land the same', '{0} yazı-turanın hepsi aynı gelir', m), p, how: Lf('$2 / 2^{{0}}$', '$2 / 2^{{0}}$', m) }; },
  (rng) => { const t = rng.int(2, 5); const p = fr(1).sub(fr(1, 6)).pow(t - 1).mul(fr(1, 6)); return { id: `first6@${t}`, text: Lf('The first six appears exactly on roll {0}', 'İlk altı tam {0}. atışta gelir', t), p, how: Lf('$(5/6)^{{1}} \\cdot 1/6$', '$(5/6)^{{1}} \\cdot 1/6$', t, t - 1) }; },
];

export function randomEvent(rng: Rng, level = 5): Ev {
  const pool = level <= 2 ? FAMILIES.slice(0, 2).concat(FAMILIES[3], FAMILIES[5], FAMILIES[9], FAMILIES[11]) : FAMILIES;
  return rng.pick(pool)(rng, level);
}

/** three events with distinct probabilities; the minimum relative gap shrinks with the level */
export function threeEvents(rng: Rng, level: number): Ev[] {
  const minGap = level <= 2 ? 0.5 : level <= 4 ? 0.3 : level <= 6 ? 0.15 : 0.06;
  for (let tries = 0; tries < 500; tries++) {
    const es = [randomEvent(rng, level), randomEvent(rng, level), randomEvent(rng, level)];
    if (new Set(es.map((e) => e.id)).size < 3) continue;
    const ps = es.map((e) => e.p.toNumber()).sort((a, b) => a - b);
    if (ps[0] <= 0 || ps[2] >= 1) continue;
    const g1 = (ps[1] - ps[0]) / ps[1], g2 = (ps[2] - ps[1]) / ps[2];
    if (g1 < minGap || g2 < minGap) continue;
    if (level >= 7 && g1 > 0.6 && g2 > 0.6) continue; // high levels: keep at least one close call
    return es;
  }
  throw new Error('threeEvents: no valid triple');
}

/** correct order: most likely first */
export function rankOrder(es: Ev[]): number[] { return es.map((_, i) => i).sort((a, b) => es[b].p.cmp(es[a].p)); }
/** share of the three pairwise comparisons the player ordered correctly (1 = fully right) */
export function rankScore(es: Ev[], order: number[]): number {
  let ok = 0;
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (es[order[i]].p.cmp(es[order[j]].p) > 0) ok++;
  return ok / 3;
}
