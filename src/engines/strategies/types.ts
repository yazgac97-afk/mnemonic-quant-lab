import type { L } from '../../i18n/core';

/** 1 = basic, 2 = intermediate, 3 = advanced */
export type Tier = 1 | 2 | 3;

export interface Strategy {
  id: string;
  tier: Tier;
  name: L;
  /** the idea in one or two sentences */
  idea: L;
  steps: L[];
  example: L;
  pitfall: L;
  /** how to practise it in this app */
  drill: L;
}

type P = [string, string];
const l = ([en, tr]: P): L => ({ en, tr });

/** Compact constructor: every text is an [en, tr] pair. Inline maths in $…$ is rendered with KaTeX. */
export function S(id: string, tier: Tier, name: P, idea: P, steps: P[], example: P, pitfall: P, drill: P): Strategy {
  return { id, tier, name: l(name), idea: l(idea), steps: steps.map(l), example: l(example), pitfall: l(pitfall), drill: l(drill) };
}
