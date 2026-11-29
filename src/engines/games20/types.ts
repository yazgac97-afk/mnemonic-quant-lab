/** 20-level game definitions. A game's levels table is the single source for generation AND the preview. */
import type { Rng } from '../../core/rng';
import type { L } from '../../i18n/core';
import type { AdaptivePolicy } from '../../core/difficulty';
import type { CategoryId, Generator, MathQuestion } from '../math/types';

export type Q = Omit<MathQuestion, 'gen' | 'category' | 'seed' | 'level'>;
export interface LevelSpec {
  /** what a question at this level contains — shown before starting */
  changes: L[];
}
export interface GameGuide {
  overview: L;
  trains: L[];
  objective: L;
  rules: L[];
  steps: L[];
  scoring: L[];
  mistakes: L[];
  techniques: L[];
}
export type GameCat = 'math' | 'prob' | 'trading' | 'fin' | 'memory';
export interface Game20 {
  id: string;
  version: string;
  cat: GameCat;
  category: CategoryId;
  name: L;
  desc: L;
  /** difficulty dimensions this game actually varies */
  dimensions: L[];
  levels: LevelSpec[]; // exactly 20
  make: (r: Rng, level: number) => Q;
  guide: GameGuide;
  policy?: AdaptivePolicy;
}
export const asGenerator = (g: Game20): Generator => ({ id: g.id, category: g.category, name: g.name, minLevel: 1, make: g.make });
