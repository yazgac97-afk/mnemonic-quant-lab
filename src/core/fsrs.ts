/**
 * FSRS-4.5 scheduler (Free Spaced Repetition Scheduler, open-spaced-repetition project).
 * Chosen over SM-2 because it models memory explicitly with three variables —
 * Difficulty D, Stability S (days until R falls to 90%), Retrievability R — and its
 * default parameters were fitted on large public review datasets.
 *
 *   R(t,S) = (1 + F·t/S)^C,   C = −0.5,  F = 19/81       (so R(S,S) = 0.9)
 *   I(r,S) = S/F · (r^{1/C} − 1)                          (next interval for target r)
 */
export type Grade = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy

export interface CardMemory {
  stability: number; // days
  difficulty: number; // 1..10
  due: number; // epoch ms
  last: number | null; // epoch ms of last review
  reps: number;
  lapses: number;
  state: 'new' | 'review' | 'relearning';
}

export interface ReviewLog {
  t: number;
  grade: Grade;
  ms: number; // response time
  elapsedDays: number;
  retrievability: number | null; // predicted R at review time
  stabilityAfter: number;
}

export const DEFAULT_W = [
  0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272,
  2.8755,
];
const DECAY = -0.5;
const FACTOR = 19 / 81;
const DAY = 86_400_000;

export interface FsrsParams {
  w: number[];
  requestRetention: number; // e.g. 0.9
  maximumInterval: number; // days
}
export const DEFAULT_PARAMS: FsrsParams = { w: DEFAULT_W, requestRetention: 0.9, maximumInterval: 36500 };

export function newCard(now = Date.now()): CardMemory {
  return { stability: 0, difficulty: 0, due: now, last: null, reps: 0, lapses: 0, state: 'new' };
}

export function retrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  return Math.pow(1 + (FACTOR * elapsedDays) / stability, DECAY);
}

export function nextInterval(stability: number, p: FsrsParams = DEFAULT_PARAMS): number {
  const raw = (stability / FACTOR) * (Math.pow(p.requestRetention, 1 / DECAY) - 1);
  return Math.min(Math.max(1, Math.round(raw)), p.maximumInterval);
}

const clampD = (d: number) => Math.min(10, Math.max(1, d));

function initStability(g: Grade, w: number[]) {
  return Math.max(w[g - 1], 0.1);
}
function initDifficulty(g: Grade, w: number[]) {
  return clampD(w[4] - (g - 3) * w[5]);
}
function nextDifficulty(d: number, g: Grade, w: number[]) {
  const dPrime = d - w[6] * (g - 3);
  return clampD(w[7] * initDifficulty(3, w) + (1 - w[7]) * dPrime); // mean reversion
}
function recallStability(d: number, s: number, r: number, g: Grade, w: number[]) {
  const hard = g === 2 ? w[15] : 1;
  const easy = g === 4 ? w[16] : 1;
  return s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp((1 - r) * w[10]) - 1) * hard * easy);
}
function forgetStability(d: number, s: number, r: number, w: number[]) {
  const sf = w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - r) * w[14]);
  return Math.min(sf, s);
}

/** Apply a review. Returns the updated memory and a log entry. Pure function. */
export function review(
  card: CardMemory,
  grade: Grade,
  now = Date.now(),
  ms = 0,
  p: FsrsParams = DEFAULT_PARAMS
): { card: CardMemory; log: ReviewLog } {
  const w = p.w;
  let { stability: s, difficulty: d } = card;
  let r: number | null = null;
  const elapsed = card.last == null ? 0 : Math.max(0, (now - card.last) / DAY);

  if (card.state === 'new' || card.last == null) {
    s = initStability(grade, w);
    d = initDifficulty(grade, w);
  } else {
    r = retrievability(elapsed, s);
    d = nextDifficulty(d, grade, w);
    s = grade === 1 ? forgetStability(card.difficulty, s, r, w) : recallStability(card.difficulty, s, r, grade, w);
  }

  // A failed card comes back in 10 minutes (relearning step); otherwise schedule by FSRS interval.
  const due = grade === 1 ? now + 10 * 60_000 : now + nextInterval(s, p) * DAY;
  const next: CardMemory = {
    stability: s,
    difficulty: d,
    due,
    last: now,
    reps: card.reps + 1,
    lapses: card.lapses + (grade === 1 && card.state !== 'new' ? 1 : 0),
    state: grade === 1 ? 'relearning' : 'review',
  };
  return { card: next, log: { t: now, grade, ms, elapsedDays: elapsed, retrievability: r, stabilityAfter: s } };
}

/** Preview the interval (days) each grade would produce — shown on the grade buttons. */
export function previewIntervals(card: CardMemory, now = Date.now(), p = DEFAULT_PARAMS): Record<Grade, number> {
  const out = {} as Record<Grade, number>;
  for (const g of [1, 2, 3, 4] as Grade[]) {
    const { card: c } = review(card, g, now, 0, p);
    out[g] = (c.due - now) / DAY;
  }
  return out;
}

/**
 * Suggest a grade from objective drill data (used when a formula/number is reviewed
 * through an exercise rather than self-graded): wrong → Again; slow → Hard; fast → Easy.
 */
export function gradeFromPerformance(correct: boolean, ms: number, targetMs: number): Grade {
  if (!correct) return 1;
  if (ms > targetMs * 1.6) return 2;
  if (ms < targetMs * 0.6) return 4;
  return 3;
}
