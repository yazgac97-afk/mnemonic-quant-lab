/**
 * Exact probability engines for the gambling module (Bollman: roulette, craps, baccarat, blackjack;
 * Dittmar: Hold'em / Omaha odds). Everything is computed — enumeration or closed form — never typed in.
 */

export function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  r = Math.min(r, n - r);
  let x = 1;
  for (let i = 1; i <= r; i++) x = (x * (n - r + i)) / i;
  return Math.round(x);
}
export const nPr = (n: number, r: number): number => (r < 0 || r > n ? 0 : Array.from({ length: r }, (_, i) => n - i).reduce((a, b) => a * b, 1));
export const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

export function gcdN(a: number, b: number): number { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
/** "a/b" reduced (integers only). */
export function frac(a: number, b: number): string { const g = gcdN(a, b) || 1; return `\\frac{${a / g}}{${b / g}}`; }
export const pct = (x: number, d = 2): string => `${(100 * x).toFixed(d)}\\%`;
export const r4 = (x: number): number => Math.round(x * 1e4) / 1e4;

/** Two dice: number of the 36 outcomes giving each sum. */
export const ways2d6 = (s: number): number => (s < 2 || s > 12 ? 0 : 6 - Math.abs(s - 7));

// ───────────────────────── Roulette ─────────────────────────
export interface RouletteBet { id: string; name: string; numbers: number; pays: number }
/** Turkish names of the roulette bets (29 Dec 2026: shared by the calculator and the questions) */
export const BET_TR: Record<string, string> = {
  straight: 'Tek sayı (straight up)', split: 'Split (2 sayı)', street: 'Street (3 sayı)', corner: 'Corner (4 sayı)',
  sixline: 'Six-line (6 sayı)', dozen: 'Düzine / sütun (12 sayı)', even: 'Kırmızı / siyah / tek / çift / yüksek / alçak (18 sayı)',
};
export const ROULETTE_BETS: RouletteBet[] = [
  { id: 'straight', name: 'Single number (straight up)', numbers: 1, pays: 35 },
  { id: 'split', name: 'Split (2 numbers)', numbers: 2, pays: 17 },
  { id: 'street', name: 'Street (3 numbers)', numbers: 3, pays: 11 },
  { id: 'corner', name: 'Corner (4 numbers)', numbers: 4, pays: 8 },
  { id: 'sixline', name: 'Six-line (6 numbers)', numbers: 6, pays: 5 },
  { id: 'dozen', name: 'Dozen / column (12 numbers)', numbers: 12, pays: 2 },
  { id: 'even', name: 'Red / black / odd / even / high / low (18 numbers)', numbers: 18, pays: 1 },
];
/** Expected value per 1 unit: win `pays` with k/N, lose 1 otherwise. */
export const evBet = (k: number, N: number, pays: number): number => (k * pays - (N - k)) / N;

// ───────────────────────── Craps ─────────────────────────
/** P(point p is made before a 7). */
export const pointWin = (p: number): number => ways2d6(p) / (ways2d6(p) + 6);
/** Pass line: exact P(win) = 244/495. */
export function passWin(): number {
  let p = 8 / 36; // 7 or 11
  for (const k of [4, 5, 6, 8, 9, 10]) p += (ways2d6(k) / 36) * pointWin(k);
  return p;
}
/** Expected rolls to resolve one pass-line decision (557/165). */
export function passRolls(): number {
  let e = 1;
  for (const k of [4, 5, 6, 8, 9, 10]) e += (ways2d6(k) / 36) * (36 / (ways2d6(k) + 6));
  return e;
}
/** True odds paid on a free-odds bet behind point p (as payout per 1). */
export const trueOdds = (p: number): number => 6 / ways2d6(p);
/** Pass line + m× odds: house edge per total amount wagered. */
export const passWithOddsHA = (m: number): number => (1 - 2 * passWin()) / (1 + (2 / 3) * m);

// ───────────────────────── Baccarat ─────────────────────────
export interface BacResult { banker: number; player: number; tie: number; banker6: number; natural: number; /** Banker wins with a 3-card 7 (EZ Baccarat push / Dragon 7) */ banker37: number }
const bacCache = new Map<number, BacResult>();
/** Banker draws given its two-card total b and the player's third card x (null if the player stood). */
export function bankerDraws(b: number, x: number | null): boolean {
  if (x === null) return b <= 5;
  if (b <= 2) return true;
  if (b === 3) return x !== 8;
  if (b === 4) return x >= 2 && x <= 7;
  if (b === 5) return x >= 4 && x <= 7;
  if (b === 6) return x === 6 || x === 7;
  return false;
}
/** Exact probabilities from an n-deck shoe (card values 0..9; tens/faces count 0). */
export function baccarat(decks = 8): BacResult {
  const hit = bacCache.get(decks);
  if (hit) return hit;
  const c = Array.from({ length: 10 }, (_, v) => (v === 0 ? 16 : 4) * decks);
  let N = 52 * decks;
  const R: BacResult = { banker: 0, player: 0, tie: 0, banker6: 0, natural: 0, banker37: 0 };
  const take = (v: number) => { const p = c[v] / N; c[v]--; N--; return p; };
  const put = (v: number) => { c[v]++; N++; };
  for (let p1 = 0; p1 < 10; p1++) { const a = take(p1);
    for (let b1 = 0; b1 < 10; b1++) { if (!c[b1]) continue; const b = take(b1);
      for (let p2 = 0; p2 < 10; p2++) { if (!c[p2]) continue; const cc = take(p2);
        for (let b2 = 0; b2 < 10; b2++) { if (!c[b2]) continue; const d = take(b2);
          const w0 = a * b * cc * d;
          const P = (p1 + p2) % 10, B = (b1 + b2) % 10;
          const score = (w: number, pt: number, bt: number, b3 = false) => { if (bt > pt) { R.banker += w; if (bt === 6) R.banker6 += w; if (b3 && bt === 7) R.banker37 += w; } else if (pt > bt) R.player += w; else R.tie += w; };
          if (P >= 8 || B >= 8) { R.natural += w0; score(w0, P, B); }
          else if (P <= 5) {
            for (let x = 0; x < 10; x++) { if (!c[x]) continue; const e = take(x); const pt = (P + x) % 10;
              if (bankerDraws(B, x)) { for (let y = 0; y < 10; y++) { if (!c[y]) continue; const f = c[y] / N; score(w0 * e * f, pt, (B + y) % 10, true); } }
              else score(w0 * e, pt, B);
              put(x); }
          } else if (B <= 5) { for (let y = 0; y < 10; y++) { if (!c[y]) continue; const f = c[y] / N; score(w0 * f, P, (B + y) % 10, true); } }
          else score(w0, P, B);
          put(b2); }
        put(p2); }
      put(b1); }
    put(p1); }
  bacCache.set(decks, R);
  return R;
}
/** Expected values per unit: banker (5% commission), player, tie paying t:1, commission-free banker (6 pays 1:2). */
export function bacEV(decks = 8, tiePays = 8) {
  const r = baccarat(decks);
  return {
    banker: 0.95 * r.banker - r.player,
    player: r.player - r.banker,
    tie: tiePays * r.tie - (1 - r.tie),
    noCommBanker: (r.banker - r.banker6) + 0.5 * r.banker6 - r.player,
    /** EZ Baccarat: no commission, Banker wins with a 3-card 7 push */
    ezBanker: r.banker - r.banker37 - r.player,
    /** Dragon 7 side bet paying 40 to 1 */
    dragon7: 40 * r.banker37 - (1 - r.banker37),
  };
}

// ───────────────────────── Blackjack ─────────────────────────
/** Infinite-deck card probabilities by value (1 = ace, 10 = ten-count). */
export const BJ_P = (v: number): number => (v === 10 ? 4 / 13 : 1 / 13);
export interface DealerDist { 17: number; 18: number; 19: number; 20: number; 21: number; bust: number; bj: number }
/** Dealer's final-total distribution given the upcard (infinite deck). h17: dealer hits soft 17. Includes dealer naturals (no peek conditioning). */
export function dealerDist(up: number, h17 = false): DealerDist {
  const out: DealerDist = { 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, bust: 0, bj: 0 };
  const go = (tot: number, ace: boolean, n: number, w: number) => {
    const softTot = ace && tot + 10 <= 21;
    const t = softTot ? tot + 10 : tot;
    if (n === 2 && t === 21) { out.bj += w; return; }
    if (t > 21) { out.bust += w; return; }
    if (t >= 17 && !(h17 && t === 17 && softTot)) { out[t as 17] += w; return; }
    for (let v = 1; v <= 10; v++) go(tot + v, ace || v === 1, n + 1, w * BJ_P(v));
  };
  go(up, up === 1, 1, 1);
  return out;
}
/** P(natural) from the top of an n-deck shoe (n = Infinity → 32/169). */
export function pNatural(n: number): number {
  if (!Number.isFinite(n)) return 2 * (1 / 13) * (4 / 13);
  return 2 * ((4 * n) / (52 * n)) * ((16 * n) / (52 * n - 1));
}
export const HILO: Record<number, number> = { 1: -1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 0, 8: 0, 9: 0, 10: -1 };

/** Basic strategy for 6 decks, dealer stands on soft 17, no double after split, no surrender — Bollman's Table 5.2
 * summary. H hit, S stand, D double (else hit), d double (else stand), P split. Columns: dealer 2..10, A. */
export const BS_HARD: Record<number, string> = {
  8: 'HHHHHHHHHH', 9: 'HDDDDHHHHH', 10: 'DDDDDDDDHH', 11: 'DDDDDDDDDH', 12: 'HHSSSHHHHH',
  13: 'SSSSSHHHHH', 14: 'SSSSSHHHHH', 15: 'SSSSSHHHHH', 16: 'SSSSSHHHHH', 17: 'SSSSSSSSSS',
};
export const BS_SOFT: Record<number, string> = { // soft total 13 (A2) .. 20 (A9)
  13: 'HHHDDHHHHH', 14: 'HHHDDHHHHH', 15: 'HHDDDHHHHH', 16: 'HHDDDHHHHH', 17: 'HDDDDHHHHH', 18: 'SddddSSHHH', 19: 'SSSSSSSSSS', 20: 'SSSSSSSSSS',
};
export const BS_PAIRS: Record<number, string> = { // pair rank (1 = aces)
  1: 'PPPPPPPPPP', 2: 'HHPPPPHHHH', 3: 'HHPPPPHHHH', 4: 'HHHHHHHHHH', 5: 'DDDDDDDDHH', 6: 'HPPPPHHHHH',
  7: 'PPPPPPHHHH', 8: 'PPPPPPPPPP', 9: 'PPPPPSPPSS', 10: 'SSSSSSSSSS',
};
export type BJAction = 'Hit' | 'Stand' | 'Double' | 'Split';
const col = (up: number) => (up === 1 ? 9 : up - 2);
export function basicStrategy(c1: number, c2: number, up: number): BJAction {
  const m = (ch: string): BJAction => (ch === 'H' ? 'Hit' : ch === 'S' ? 'Stand' : ch === 'P' ? 'Split' : 'Double');
  // 'd' = double if allowed, otherwise stand — doubling is always allowed on the first two cards here
  if (c1 === c2) return m(BS_PAIRS[c1][col(up)]);
  if (c1 === 1 || c2 === 1) { const st = 11 + (c1 === 1 ? c2 : c1); return m(BS_SOFT[st][col(up)] === 'd' ? 'D' : BS_SOFT[st][col(up)]); }
  const t = c1 + c2;
  if (t <= 8) return 'Hit';
  if (t >= 17) return 'Stand';
  return m(BS_HARD[t][col(up)]);
}

// ───────────────────────── Poker (Dittmar) ─────────────────────────
/** P(at least one of `outs` hits) with `cards` unseen and `k` cards to come. */
export const pHit = (outs: number, unseen: number, k: number): number => 1 - nCr(unseen - outs, k) / nCr(unseen, k);
/** Odds against as "x to 1". */
export const oddsAgainst = (p: number): number => (1 - p) / p;
/** Equity needed to call: the call divided by the final pot (pot + bet + call). */
export const potOddsEquity = (pot: number, bet: number, call = bet): number => call / (pot + bet + call);
/** P(n even-money losses in a row) on a wheel with `zeros` zeros — the stake size does not enter. */
export const lossStreakP = (n: number, zeros: 1 | 2): number => (zeros === 1 ? 19 / 37 : 20 / 38) ** n;
