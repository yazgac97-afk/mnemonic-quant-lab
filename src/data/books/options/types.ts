/**
 * Per-structure study notes written in our own words from the two strategy books.
 * Cohen = G. Cohen, The Bible of Options Strategies (FT Prentice Hall, 2005).
 * Overby = B. Overby, The Options Playbook, 2nd ed. (TradeKing, 2009).
 * Numbers in `ex` are the books' worked-example inputs; every derived figure (max risk, breakeven, …) is
 * recomputed by the engine, never copied.
 */
export interface BookExample {
  /** underlying price when the trade is opened */
  S: number;
  /** strikes A..D in the order used by the catalogue legs */
  K: number[];
  /** option premiums in the order the option legs appear in the catalogue definition */
  prem: number[];
  /** dates / context as stated in the book */
  note: string;
  /** days to (near) expiry and far expiry, when the book gives dates */
  days?: number;
  farDays?: number;
}
export interface CohenNote {
  /** Cohen's profile row: proficiency · direction · volatility · risk · reward · type */
  profile: string;
  md: string;
  ex?: BookExample;
}
export interface OverbyNote {
  md: string;
  ex?: BookExample;
}
