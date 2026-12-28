/**
 * "What you must know" sheets (28 Dec 2026): fixed, checked content shown at the end of every module.
 * Text is Markdown with $…$ maths. Numbers in examples are never typed by hand: write {{expression}} and the app
 * computes it with core/calc (tests recompute every one). Suffixes: {{expr:2}} → 2 decimals, {{expr:%}} → value×100
 * with 2 decimals (write the % sign yourself: \% inside maths), {{expr:%1}} → value×100 with 1 decimal, {{expr:,}} → thousands separators.
 */
import type { L } from '../../i18n/core';

export interface SheetFormula { tex: string; what: L }
export interface SheetExample { q: L; steps: L[]; answer: L }
export interface Sheet {
  id: string;
  /** short practical tips */
  tricks: L[];
  /** mental shortcuts: a formula / rule of thumb you can do in your head */
  mental: SheetFormula[];
  /** formulas to know by heart, with what every symbol means */
  formulas: SheetFormula[];
  /** worked examples, step by step */
  examples: SheetExample[];
  /** common mistakes */
  mistakes: L[];
}
