import type { L } from '../../i18n/core';
import type { Fraction } from '../../core/fraction';

export type Tolerance =
  | { kind: 'exact' } // exact rational equality
  | { kind: 'abs'; value: number } // |given − truth| ≤ value
  | { kind: 'rel'; value: number }; // |given − truth| ≤ value·|truth|

export interface Method {
  title: L;
  steps: L[];
}

export interface MathQuestion {
  gen: string; // generator id
  category: CategoryId;
  seed: number;
  level: number; // 1..20 (drills: 1–10 legacy content, 11–20 extended — see engines/drill20.ts)
  prompt: L;
  /** Exact truth when one exists (always for 'exact' questions). */
  exact: Fraction | null;
  /** Numeric truth for approximate questions / display. */
  value: number;
  /** How the answer is displayed. */
  answerText: L;
  /** Input unit: 'pct' means user types 7.5 for 7.5%; 'bp' means basis points. */
  unit: 'plain' | 'pct' | 'bp';
  tolerance: Tolerance;
  /** Exact questions vs approximations: shown explicitly in the UI. */
  nature: 'exact' | 'approximation';
  requireLowestTerms?: boolean;
  /** Also accept a decimal within this abs tolerance for fraction answers. */
  decimalFallback?: number;
  inputHint?: L;
  fastest: Method;
  alternatives: Method[];
  targetMs: number;
  /** optional exhibit shown with the prompt (order books, small tables) */
  exhibit?: ExhibitData;
  /** drill levels 14–20: the prompt is hidden this many ms after it is shown (answer from memory) */
  holdMs?: number;
  /** question type within a 20-level game (for variety tracking and analytics) */
  variant?: string;
}

export type CategoryId = 'arithmetic' | 'shortcuts' | 'percent' | 'fractions' | 'advanced' | 'financial' | 'probability' | 'sequences';

export interface Generator {
  id: string;
  category: CategoryId;
  name: L;
  minLevel: number;
  make: (rng: import('../../core/rng').Rng, level: number) => Omit<MathQuestion, 'gen' | 'category' | 'seed' | 'level'>;
}

export type BookSide = [price: number, qty: number][];
export type ExhibitData =
  | { kind: 'books'; books: { name?: string; note?: L; decimals: number; bids: BookSide; asks: BookSide }[]; note?: L }
  | { kind: 'table'; head: L[]; rows: (number | L)[][]; decimals?: number };
