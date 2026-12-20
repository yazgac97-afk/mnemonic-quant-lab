import { Rng } from '../core/rng';
import { MATH_GENERATORS as GENERATORS } from './math/all';
import { ARENA_GENERATORS } from './arena/generators';
import { ADV_GENERATORS } from './advmath/generators';
import { PROB_GENERATORS } from './arena/probability2';
import { GAMES20 } from './games20';
import { asGenerator } from './games20/types';
import type { Generator, MathQuestion } from './math/types';
import { NATIVE20, applyDrillLadder, drillStep } from './drill20';
import { PRESET_GENERATORS } from './math/presets';

export const ALL_GENERATORS: Generator[] = [...GENERATORS, ...ARENA_GENERATORS, ...PROB_GENERATORS, ...ADV_GENERATORS];
export const ANY_GEN: Record<string, Generator> = Object.fromEntries([...ALL_GENERATORS, ...PRESET_GENERATORS, ...GAMES20.map(asGenerator)].map((g) => [g.id, g]));

/** Build a question deterministically from (generator, seed, level) — replayable for mistake review. */
export function buildQuestion(genId: string, seed: number, level: number): MathQuestion {
  const g = ANY_GEN[genId];
  if (!g) throw new Error(`Unknown generator ${genId}`);
  if (genId.startsWith('g20:')) return { ...g.make(new Rng(seed), level), gen: g.id, category: g.category, seed, level };
  // single-technique drills: 20-level ladder (1–10 unchanged; 11–20 extended content / speed / hold)
  const step = drillStep(level, NATIVE20.has(genId));
  return { ...applyDrillLadder(g.make(new Rng(seed), step.content), step), gen: g.id, category: g.category, seed, level: step.level };
}
