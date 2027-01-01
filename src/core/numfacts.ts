/**
 * Number facts shared by Synapse and Alea (1 Jan 2027): exact decimal expansions of fractions (with the repeating
 * part found by long division, never typed in), the fraction table to memorise, the square-root-by-last-digit
 * method and the criss-cross steps for 3-digit × 3-digit multiplication. Pure functions, no UI.
 */

export interface Expansion { int: number; pre: string; rep: string }

/** exact decimal expansion of n/d (n ≥ 0, d > 0): integer part, non-repeating digits, repeating cycle ('' if it ends) */
export function expand(n: number, d: number): Expansion {
  const int = Math.floor(n / d);
  let r = n % d;
  const seen = new Map<number, number>();
  let digits = '';
  while (r !== 0 && !seen.has(r)) {
    seen.set(r, digits.length);
    r *= 10;
    digits += String(Math.floor(r / d));
    r %= d;
  }
  if (r === 0) return { int, pre: digits, rep: '' };
  const at = seen.get(r)!;
  return { int, pre: digits.slice(0, at), rep: digits.slice(at) };
}

/** "0.375", "0.142857…" (cycle written once, then …) */
export function decText(n: number, d: number): string {
  const e = expand(n, d);
  if (!e.pre && !e.rep) return String(e.int);
  if (!e.rep) return `${e.int}.${e.pre}`;
  const cyc = e.rep.length < 3 ? e.rep.repeat(e.rep.length === 1 ? 3 : 2) : e.rep;
  return `${e.int}.${e.pre}${cyc}…`;
}

/** LaTeX with an overline on the cycle: 0.1\overline{6} */
export function decTex(n: number, d: number): string {
  const e = expand(n, d);
  if (!e.pre && !e.rep) return String(e.int);
  return `${e.int}.${e.pre}${e.rep ? `\\overline{${e.rep}}` : ''}`;
}

/** short LaTeX for tables: long cycles (1/17, 1/19) show their first six digits and … instead of the whole cycle */
export function decTexShort(n: number, d: number, max = 8): string {
  const e = expand(n, d);
  if (e.rep.length <= max) return decTex(n, d);
  return `${e.int}.${e.pre}${e.rep.slice(0, 6)}\ldots`;
}

/** rounded decimal for answers (4 places unless it ends sooner) */
export const decRound = (n: number, d: number, dp = 4) => +((n / d).toFixed(dp));

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** the fractions worth knowing by heart: every proper fraction in lowest terms for d ≤ 12 and d = 16, plus unit fractions */
export const FRACTION_FACTS: { n: number; d: number }[] = (() => {
  const out: { n: number; d: number }[] = [];
  for (const d of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16]) for (let n = 1; n < d; n++) if (gcd(n, d) === 1) out.push({ n, d });
  for (const d of [13, 14, 15, 17, 18, 19, 20, 25, 40, 50, 80]) out.push({ n: 1, d });
  out.push({ n: 2, d: 13 });
  return out;
})();

/** which last digits a square can end in, and the last digit(s) of its root */
export const ROOT_ENDINGS: Record<number, number[]> = { 0: [0], 1: [1, 9], 4: [2, 8], 5: [5], 6: [4, 6], 9: [3, 7] };

/** √N for a perfect square N = x² by the last-digit method: head (from N without its last two digits), candidates, choice */
export function sqrtSteps(N: number) {
  const x = Math.round(Math.sqrt(N));
  const head = Math.floor(N / 100);
  const t = Math.floor(Math.sqrt(head)); // largest t with t² ≤ head
  const cands = (ROOT_ENDINGS[N % 10] ?? []).map((u) => 10 * t + u);
  const mid = 10 * t + 5;
  return { x, head, t, cands, mid, midSq: mid * mid };
}

/** criss-cross (vertically and crosswise) for a 3-digit × 3-digit product: column sums, carries and digits from the right */
export function crissCross(a: number, b: number) {
  const A = String(a).padStart(3, '0').split('').map(Number); // [hundreds, tens, ones]
  const B = String(b).padStart(3, '0').split('').map(Number);
  const [a2, a1, a0] = A, [b2, b1, b0] = B;
  const cols = [
    { terms: [[a0, b0]] },
    { terms: [[a1, b0], [a0, b1]] },
    { terms: [[a2, b0], [a1, b1], [a0, b2]] },
    { terms: [[a2, b1], [a1, b2]] },
    { terms: [[a2, b2]] },
  ];
  let carry = 0;
  const steps = cols.map((c, i) => {
    const raw = c.terms.reduce((s, [p, q]) => s + p * q, 0);
    const tot = raw + carry;
    const last = i === cols.length - 1;
    const row = { i, terms: c.terms, raw, carryIn: carry, tot, write: last ? tot : tot % 10, carryOut: last ? 0 : Math.floor(tot / 10) };
    carry = row.carryOut;
    return row;
  });
  return { steps, result: a * b };
}
