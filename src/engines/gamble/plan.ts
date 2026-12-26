/**
 * Question planning for variety (Dec 2026): topics are dealt in shuffled rounds (every topic once before any
 * repeats), each topic rotates through its question types, and a question whose wording pattern was seen recently
 * (this device, last 400) is skipped. Seeds come from the V3 range, so older saved questions are unaffected.
 */
import { Rng } from '../../core/rng';
import { genGQ, variantCount, V3_SEED, type GQ, type GTopic } from './questions';

const KEY = 'mql.recentShapes.v1';
const MAX = 400;
let recent: string[] | null = null;
const load = (): string[] => { if (recent) return recent; try { recent = JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { recent = []; } if (!Array.isArray(recent)) recent = []; return recent; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(load().slice(-MAX))); } catch { /* storage unavailable: variety still works within the run */ } };

/** Wording pattern of a question: numbers removed, so "total of 8" and "total of 9" count as the same pattern. */
export const shapeOf = (q: GQ): string => `${q.topic}|${q.prompt.replace(/[\d.,]+/g, '#').toLowerCase().slice(0, 160)}`;
export function rememberShape(q: GQ): void { const r = load(); r.push(shapeOf(q)); if (r.length > MAX) r.splice(0, r.length - MAX); save(); }

/** A seed for `topic` with question type `variant`, avoiding wording patterns in `avoid`. */
export function pickSeed(topic: GTopic, variant: number, rng: Rng, avoid: Set<string>, level = 3): number {
  const vc = variantCount(topic), v0 = ((variant % vc) + vc) % vc;
  let first = 0;
  // the wanted question type first; if all its patterns were seen recently, the next types
  for (let d = 0; d < vc; d++) {
    const v = (v0 + d) % vc;
    for (let k = 0; k < (d ? 4 : 8); k++) {
      // new seeds come from the V3 range (kept below 2^32)
      const j = rng.int(0, Math.floor((4_294_967_295 - V3_SEED - 7) / (7 * vc)) - 1);
      const seed = V3_SEED + 7 * (vc * j + v) + rng.int(0, 6);
      if (!first) first = seed;
      if (!avoid.has(shapeOf(genGQ(topic, seed, level)))) return seed;
    }
  }
  return first;
}

/** Practice maker: make(i) is stable for a given i (re-renders and language switches show the same question). */
export function varietyMaker(topics: GTopic[], level = 3, seed = Rng.freshSeed()): (i: number) => GQ {
  const rng = new Rng(seed);
  const order: GTopic[] = [];
  const uses = new Map<GTopic, number>();
  const offset = new Map<GTopic, number>();
  const cache = new Map<number, GQ>();
  const seen = new Set(load());
  return (i: number) => {
    const hit = cache.get(i);
    if (hit) return genGQ(hit.topic, Number(hit.id.slice(hit.id.lastIndexOf('-') + 1)), level);
    while (order.length <= i) {
      let round = rng.shuffle(topics);
      if (order.length && round.length > 1 && round[0] === order[order.length - 1]) round = [...round.slice(1), round[0]];
      order.push(...round);
    }
    const tp = order[i];
    if (!offset.has(tp)) offset.set(tp, rng.int(0, 50));
    const n = uses.get(tp) ?? 0; uses.set(tp, n + 1);
    const s = pickSeed(tp, offset.get(tp)! + n, rng, seen, level);
    const q = genGQ(tp, s, level);
    seen.add(shapeOf(q)); rememberShape(q);
    cache.set(i, q);
    return q;
  };
}

/** The same maker for the same key (for screens that build the runner during render without a hook). */
const makers = new Map<string, (i: number) => GQ>();
export function cachedMaker(key: string, topics: GTopic[], level = 3): (i: number) => GQ {
  let m = makers.get(key);
  if (!m) { m = varietyMaker(topics, level); makers.set(key, m); if (makers.size > 20) makers.delete(makers.keys().next().value as string); }
  return m;
}
