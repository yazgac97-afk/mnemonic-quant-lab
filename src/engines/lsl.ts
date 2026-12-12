/**
 * Learning Science Lab (MASTER EXPANSION, phase 2): small within-person experiments that compare two study methods on the
 * learner's own results, with a confidence rating before each answer. Pure functions (deterministic by seed) so they can be tested.
 * The experiments follow the comparisons named in Make It Stick and A Mind for Numbers (rereading vs retrieval, massed vs spaced,
 * blocked vs interleaved, recognition vs recall, familiarity vs understanding). Results are the learner's own data, with sample sizes shown.
 */
import { Rng } from '../core/rng';

export type ExpKind = 'reread' | 'spacing' | 'interleave' | 'recognition' | 'familiarity';
export type Conf = 'sure' | 'maybe' | 'guess';
export interface Pair { cue: string; target: string; arm: 'A' | 'B' }
export interface Rated { arm: 'A' | 'B'; ok: boolean; conf: Conf }
export interface LslRun { id: string; kind: ExpKind; t: number; items: Rated[] }

export function shuffle<T>(xs: T[], r: Rng): T[] { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** n distinct word pairs, half in arm A and half in arm B. Words never repeat inside one set. */
export function makePairs(words: string[], n: number, seed: number): Pair[] {
  const r = new Rng(seed);
  const w = shuffle([...new Set(words)], r).slice(0, 2 * n);
  return Array.from({ length: n }, (_, i) => ({ cue: w[2 * i], target: w[2 * i + 1], arm: i < n / 2 ? 'A' : 'B' }));
}

/**
 * Study order for the spacing experiment: each pair is shown `reps` times. Arm A (massed) pairs appear in back-to-back runs;
 * arm B (spaced) presentations are spread over the whole sequence. Returns indices into `pairs`.
 */
export function spacingSchedule(pairs: Pair[], reps: number, seed: number): number[] {
  const r = new Rng(seed);
  const A = pairs.map((p, i) => (p.arm === 'A' ? i : -1)).filter((i) => i >= 0);
  const B = pairs.map((p, i) => (p.arm === 'B' ? i : -1)).filter((i) => i >= 0);
  // B: reps rounds, each round a fresh shuffle → the same item never appears twice in a row inside the B stream
  const bStream: number[] = [];
  for (let k = 0; k < reps; k++) { const round = shuffle(B, r); if (bStream.length && round[0] === bStream[bStream.length - 1]) round.push(round.shift()!); bStream.push(...round); }
  const aBlocks = shuffle(A, r).map((i) => Array(reps).fill(i) as number[]);
  // interleave: put the massed blocks at evenly spaced slots inside the B stream
  const out: number[] = [];
  const gap = Math.max(1, Math.floor(bStream.length / (aBlocks.length + 1)));
  let bi = 0;
  for (let a = 0; a < aBlocks.length; a++) { for (let g = 0; g < gap && bi < bStream.length; g++) out.push(bStream[bi++]); out.push(...aBlocks[a]); }
  while (bi < bStream.length) out.push(bStream[bi++]);
  return out;
}

/** Recognition options: the target plus three studied-list distractors (other targets), shuffled. */
export function recognitionOptions(pairs: Pair[], i: number, seed: number): string[] {
  const r = new Rng(seed + i * 31);
  const others = shuffle(pairs.filter((_, j) => j !== i).map((p) => p.target), r).slice(0, 3);
  return shuffle([pairs[i].target, ...others], r);
}

export function sameWord(a: string, b: string): boolean {
  const n = (s: string) => s.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '');
  return n(a) !== '' && n(a) === n(b);
}

export interface ArmStats { n: number; k: number; acc: number | null; sure: number }
export function armStats(items: Rated[], arm: 'A' | 'B'): ArmStats {
  const xs = items.filter((x) => x.arm === arm);
  const k = xs.filter((x) => x.ok).length;
  return { n: xs.length, k, acc: xs.length ? k / xs.length : null, sure: xs.length ? xs.filter((x) => x.conf === 'sure').length / xs.length : 0 };
}

/** Accuracy per confidence level over every rated answer. */
export function calibration(runs: LslRun[]): Record<Conf, { n: number; acc: number | null }> {
  const all = runs.flatMap((r) => r.items);
  const out = {} as Record<Conf, { n: number; acc: number | null }>;
  for (const c of ['sure', 'maybe', 'guess'] as Conf[]) { const xs = all.filter((x) => x.conf === c); out[c] = { n: xs.length, acc: xs.length ? xs.filter((x) => x.ok).length / xs.length : null }; }
  return out;
}

export type Illusion = 'overconfident' | 'reread-felt-better' | 'recognition-gap' | 'familiar-not-known';
/**
 * Illusions of competence, flagged only with enough data (each needs at least `minN` answers in the groups compared):
 * - overconfident: "sure" answers are right less than 80% of the time;
 * - reread-felt-better: in the rereading experiment, the reread arm was rated "sure" more often but recalled worse;
 * - recognition-gap: recognition accuracy is at least 25 points above cued recall;
 * - familiar-not-known: items rated "I know this" were answered wrong at least 30% of the time.
 */
export function illusions(runs: LslRun[], minN = 6): Illusion[] {
  const out: Illusion[] = [];
  const cal = calibration(runs);
  if (cal.sure.n >= minN && (cal.sure.acc ?? 1) < 0.8) out.push('overconfident');
  const pool = (kind: ExpKind) => runs.filter((r) => r.kind === kind).flatMap((r) => r.items);
  const rr = pool('reread'); const a = armStats(rr, 'A'), b = armStats(rr, 'B');
  if (a.n >= minN && b.n >= minN && a.sure > b.sure && (a.acc ?? 0) < (b.acc ?? 0)) out.push('reread-felt-better');
  const rc = pool('recognition'); const ra = armStats(rc, 'A'), rb = armStats(rc, 'B');
  if (ra.n >= minN && rb.n >= minN && (ra.acc ?? 0) - (rb.acc ?? 0) >= 0.25) out.push('recognition-gap');
  const fam = pool('familiarity').filter((x) => x.conf === 'sure');
  if (fam.length >= minN && fam.filter((x) => !x.ok).length / fam.length >= 0.3) out.push('familiar-not-known');
  return out;
}
