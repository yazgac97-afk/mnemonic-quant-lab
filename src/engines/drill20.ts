/**
 * 20-level ladder for the single-technique drills (Quick Math, Probability Gym, Advanced Math, Arena drills).
 *
 * Levels 1–10 are exactly the levels the drills always had: same numbers for the same seed, same target
 * time, so existing skill levels, mistakes and replays keep their meaning.
 *
 * Levels 11–20 are new and add difficulty along real dimensions:
 *   1. Content — drills listed in NATIVE20 have new content tiers above level 10 (more digits, harder
 *      percentages, larger denominators, higher-degree polynomials, …), written into the generator itself.
 *      Other drills use their level-10 content (their hardest).
 *   2. Speed — the target time shrinks by 4.5 % per level above 10 (level 20 = 55 % of the level-10 time).
 *      The target drives the adaptive level, the optional per-question timer and the speed records.
 *   3. Hold — from level 14 the prompt is hidden after a short exposure (1.5× target time at level 14,
 *      0.9× at level 20, never below 1.2 s): you keep the numbers in your head. Questions that come with
 *      an exhibit (table/order book) are never hidden.
 */
import { L, Lf } from '../i18n/core';
import type { MathQuestion } from './math/types';

export const DRILL_MAX = 20;

/** Drills whose generator has its own content tiers above level 10. */
export const NATIVE20 = new Set<string>([
  // generators.ts
  'add', 'sub', 'mul', 'div', 'decimals', 'negatives', 'base100', 'square5', 'squareNear', 'diffSquares', 'multSpecial', 'complement', 'fastDiv',
  'estimate', 'pctOf', 'pctChange', 'bps', 'simplify', 'fracToDec', 'fracCompare', 'squares', 'roots', 'powers', 'weightedAvg',
  // generators2.ts (tiered + level-scaled ranges)
  'orderOps', 'compensation', 'doubleHalve', 'digitRemainder', 'fracAdd', 'fracSub', 'fracMul', 'fracDiv', 'reciprocal', 'markupDiscount', 'relAbs',
  'cubeRoot', 'ruleOf72', 'logDiff', 'commission', 'slippage', 'dv01Quick', 'riskReward', 'carryQuick', 'basisAnnual',
  // advanced math + arena
  'derivative', 'integral', 'det', 'combinatorics',
]);

export interface DrillStep {
  level: number;
  /** level passed to the generator */
  content: number;
  /** multiplier on the generator's target time */
  timeFactor: number;
  /** prompt exposure as a multiple of the (scaled) target time; null = always visible */
  holdFactor: number | null;
}

export function drillStep(level: number, native: boolean): DrillStep {
  const n = Math.max(1, Math.min(DRILL_MAX, Math.round(level) || 1));
  const k = Math.max(0, n - 10);
  return {
    level: n,
    content: native ? n : Math.min(10, n),
    timeFactor: k ? +(1 - 0.045 * k).toFixed(3) : 1,
    holdFactor: n >= 14 ? +(1.5 - 0.1 * (n - 14)).toFixed(2) : null,
  };
}

/** Apply the ladder's speed and hold dimensions to a generated question (content is already level-specific). */
export function applyDrillLadder<Q extends Pick<MathQuestion, 'targetMs' | 'exhibit'> & { holdMs?: number }>(q: Q, step: DrillStep): Q {
  if (step.level <= 10) return q;
  const targetMs = Math.max(800, Math.round(q.targetMs * step.timeFactor));
  const holdMs = step.holdFactor != null && !q.exhibit ? Math.max(1200, Math.round(targetMs * step.holdFactor)) : undefined;
  return { ...q, targetMs, ...(holdMs ? { holdMs } : {}) };
}

/** Plain-language description of what a drill level asks for (shown in the level picker). */
export function drillLevelInfo(genId: string, level: number): L {
  const s = drillStep(level, NATIVE20.has(genId));
  if (s.level <= 10) return Lf('Level {0}: the drill’s standard content for this level.', 'Seviye {0}: bu seviyenin standart içeriği.', s.level);
  const parts: L[] = [];
  parts.push(NATIVE20.has(genId) ? L('harder numbers than level 10', 'seviye 10’dan zor sayılar') : L('level-10 content (hardest)', 'seviye 10 içeriği (en zoru)'));
  parts.push(Lf('target time × {0}', 'hedef süre × {0}', s.timeFactor));
  if (s.holdFactor != null) parts.push(Lf('prompt hidden after {0}× target time', 'soru {0}× hedef süreden sonra gizlenir', s.holdFactor));
  return { en: `Level ${s.level}: ${parts.map((p) => p.en).join(' · ')}`, tr: `Seviye ${s.level}: ${parts.map((p) => p.tr).join(' · ')}` };
}
