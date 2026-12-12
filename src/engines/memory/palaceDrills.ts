/**
 * Memory Palace Studio drills (MASTER EXPANSION, phase 3), built on a palace's own loci and notes.
 * Pure and seeded so every drill can be replayed and tested.
 */
import { Rng } from '../../core/rng';

export type DrillKind = 'reverse' | 'random' | 'missing' | 'misplaced' | 'notes' | 'interference';
export interface DrillQ { prompt: { en: string; tr: string }; answer: string; /** for 'misplaced': the two swapped positions */ pair?: [number, number]; shown?: string[] }

const shuffle = <T,>(xs: T[], r: Rng) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Reverse walk: the loci from last to first. */
export const reverseOrder = (loci: string[]) => [...loci].reverse();

/** Random access: "which locus is number k?" for n distinct positions. */
export function randomAccess(loci: string[], n: number, seed: number): DrillQ[] {
  const r = new Rng(seed);
  return shuffle(loci.map((_, i) => i), r).slice(0, Math.min(n, loci.length)).map((i) => ({ prompt: { en: `Locus number ${i + 1}?`, tr: `${i + 1} numaralı locus?` }, answer: loci[i] }));
}

/** Missing locus: the route with one position blanked. */
export function missingLocus(loci: string[], seed: number): DrillQ {
  const i = new Rng(seed).int(0, loci.length - 1);
  return { prompt: { en: `Which locus is missing at position ${i + 1}?`, tr: `${i + 1}. konumda eksik olan locus hangisi?` }, answer: loci[i], shown: loci.map((l, k) => (k === i ? '_____' : l)) };
}

/** Misplaced: two loci swapped; the learner names both positions. Needs at least 4 loci. */
export function misplaced(loci: string[], seed: number): DrillQ {
  const r = new Rng(seed);
  const a = r.int(0, loci.length - 1); let b = r.int(0, loci.length - 2); if (b >= a) b++;
  const shown = [...loci]; [shown[a], shown[b]] = [shown[b], shown[a]];
  const [x, y] = a < b ? [a, b] : [b, a];
  return { prompt: { en: 'Two loci have swapped places. Which two positions?', tr: 'İki locus yer değiştirdi. Hangi iki konum?' }, answer: `${x + 1},${y + 1}`, pair: [x, y], shown };
}

/** Parse "3, 7" / "3 7" / "7-3" into a sorted pair of 0-based positions. */
export function parsePair(s: string): [number, number] | null {
  const m = s.match(/\d+/g); if (!m || m.length !== 2) return null;
  const [p, q] = m.map((x) => +x - 1).sort((u, v) => u - v);
  return p === q ? null : [p, q];
}

/** Notes recall: for loci that carry a note (an association), show the locus and ask for the note. */
export function notesRecall(loci: string[], notes: string[] | undefined, n: number, seed: number): DrillQ[] {
  const r = new Rng(seed);
  const idx = loci.map((_, i) => i).filter((i) => (notes?.[i] ?? '').trim());
  return shuffle(idx, r).slice(0, n).map((i) => ({ prompt: { en: `What did you store at “${loci[i]}”?`, tr: `“${loci[i]}” üzerine ne yerleştirmiştin?` }, answer: notes![i] }));
}

/**
 * Interference: two different word lists placed on the same loci one after the other. The test asks for the SECOND list;
 * answers that come from the first list are counted as intrusions (proactive interference), not just as wrong.
 */
export function interferenceLists(words: string[], n: number, seed: number): { first: string[]; second: string[] } {
  const r = new Rng(seed);
  const w = shuffle([...new Set(words)], r);
  return { first: w.slice(0, n), second: w.slice(n, 2 * n) };
}
export function scoreInterference(answers: string[], first: string[], second: string[], same: (a: string, b: string) => boolean) {
  let correct = 0, intrusions = 0;
  answers.forEach((a, i) => { if (same(second[i], a)) correct++; else if (first.some((f) => same(f, a))) intrusions++; });
  return { correct, intrusions };
}
