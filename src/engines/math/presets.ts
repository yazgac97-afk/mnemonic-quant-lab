/**
 * Quick presets (Dec 2026): one tap starts a fixed, well-defined session.
 *   "Addition · 100 questions · 6 min" — two-digit numbers 11–99, no multiples of 10, 80 with a carry and 20 without,
 *   in a shuffled order. The plan is a list of (generator, seed, level), so a session can be continued and every
 *   question rebuilt exactly. Counts and minutes come from the preset definition, never typed into the UI.
 */
import { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';
import { exact, F, M } from './generators';
import type { Generator } from './types';

const two = (rng: Rng) => { let x; do x = rng.int(11, 99); while (x % 10 === 0); return x; };
export const hasCarry = (a: number, b: number) => (a % 10) + (b % 10) >= 10;

function addGen(id: string, carry: boolean): Generator {
  return {
    id,
    category: 'arithmetic',
    name: carry ? L('Two-digit addition with a carry', 'Eldeli iki basamaklı toplama') : L('Two-digit addition without a carry', 'Eldesiz iki basamaklı toplama'),
    minLevel: 1,
    make(rng) {
      let a = two(rng), b = two(rng);
      for (let k = 0; k < 200 && hasCarry(a, b) !== carry; k++) { a = two(rng); b = two(rng); }
      const tens = Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10, units = (a % 10) + (b % 10);
      return exact(Lf('{0} + {1}', '{0} + {1}', a, b), F(a + b),
        M(L('Tens, then units', 'Önce onlar, sonra birler'), Lf('{0} + {1} = {2}', '{0} + {1} = {2}', Math.floor(a / 10) * 10, Math.floor(b / 10) * 10, tens), Lf('{0} + {1} = {2}', '{0} + {1} = {2}', a % 10, b % 10, units), Lf('{0} + {1} = {2}', '{0} + {1} = {2}', tens, units, a + b)),
        [], 2500);
    },
  };
}
export const PRESET_GENERATORS: Generator[] = [addGen('pre:add2c', true), addGen('pre:add2n', false)];

export interface PresetPlan { gen: string; seed: number; level: number }
export interface Preset {
  id: string;
  name: L;
  /** e.g. "100 questions · 6 min" (built from count and minutes) */
  count: number;
  minutes: number | null;
  plan: (seed: number) => PresetPlan[];
  /** generators for open sessions (plan used when present) */
  gens?: string[];
}

const shuffle = <T,>(xs: T[], rng: Rng) => { for (let i = xs.length - 1; i > 0; i--) { const j = rng.int(0, i); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
const fromGens = (gens: string[], n: number, level: number) => (seed: number) => { const rng = new Rng(seed >>> 0); return Array.from({ length: n }, (_, i) => ({ gen: gens[i % gens.length], seed: rng.int(1, 2 ** 31 - 2), level })); };

export const PRESETS: Preset[] = [
  {
    id: 'add100', name: L('Addition', 'Toplama'), count: 100, minutes: 6,
    plan: (seed) => { const rng = new Rng(seed >>> 0); return shuffle([...Array(80).fill('pre:add2c'), ...Array(20).fill('pre:add2n')] as string[], rng).map((gen) => ({ gen, seed: rng.int(1, 2 ** 31 - 2), level: 3 })); },
  },
  { id: 'mul50', name: L('Multiplication', 'Çarpma'), count: 50, minutes: null, plan: fromGens(['mul', 'diffSquares', 'mul3x3'], 50, 5) }, // every third one is 3×3 (1 Jan 2027)
  { id: 'mul3', name: L('3 × 3 digits', '3 × 3 basamak'), count: 20, minutes: null, plan: fromGens(['mul3x3'], 20, 5) },
  { id: 'sqrt', name: L('Square roots', 'Karekök bulma'), count: 30, minutes: null, plan: fromGens(['sqrtPerfect', 'sqrtPerfect', 'roots', 'squares'], 30, 6) },
  { id: 'fracmemo', name: L('Fraction table', 'Kesir ezberi'), count: 40, minutes: null, plan: fromGens(['fracMemo'], 40, 3) },
  { id: 'fracpct', name: L('Fraction ↔ percent', 'Kesir ↔ yüzde'), count: 30, minutes: null, plan: fromGens(['fracToPct', 'fracToDec', 'decToFrac', 'pctOf'], 30, 4) },
  { id: 'mixed40', name: L('Mixed', 'Karma'), count: 40, minutes: 8, plan: fromGens(['mul', 'pctOf', 'fracToPct', 'diffSquares', 'pctChange', 'fracToDec'], 40, 5) },
];

/** "100 questions · 6 min" */
export const presetLabel = (p: Preset) => (p.minutes ? Lf('{0} questions · {1} min', '{0} soru · {1} dk', p.count, p.minutes) : Lf('{0} questions', '{0} soru', p.count));
