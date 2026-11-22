/**
 * Adaptive difficulty: a weighted up/down staircase per skill, converging on the level
 * where the user is ~80% accurate at a reasonable speed (the "desirable difficulty"
 * zone). Levels are continuous in [1, 10]; generators round them to discrete tiers.
 *
 *   correct & fast  → +0.30      correct & slow → +0.08
 *   wrong           → −0.45      (asymmetric: ~3 correct per error to rise)
 */
export interface SkillLevel {
  level: number;
  n: number;
  lastUpdated: number;
}

export function updateLevel(cur: SkillLevel | undefined, correct: boolean, ms: number, targetMs: number): SkillLevel {
  const base = cur ?? { level: 2, n: 0, lastUpdated: 0 };
  let delta: number;
  if (!correct) delta = -0.45;
  else if (ms <= targetMs) delta = 0.3;
  else delta = 0.08;
  // early items move faster (calibration), later items move more conservatively
  const gain = base.n < 10 ? 1.5 : 1;
  const level = Math.min(10, Math.max(1, base.level + delta * gain));
  return { level, n: base.n + 1, lastUpdated: Date.now() };
}

export function tier(level: number): number {
  return Math.min(10, Math.max(1, Math.round(level)));
}
