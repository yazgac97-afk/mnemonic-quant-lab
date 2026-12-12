/** Position questions on a memory route, in the style of Smile's "Test Yourself": after / before / Nth / which first. */
import { L, Lf } from '../../i18n/core';
import type { RouteStop } from './smile';

export interface RouteQ { kind: 'after' | 'before' | 'nth' | 'first'; prompt: L; choices: string[]; answer: number }

/** Small deterministic PRNG so a seed always gives the same question (testable). */
function rng(seed: number) {
  let x = (seed >>> 0) || 1;
  return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}

export function routeQuestion(list: RouteStop[], seed: number): RouteQ {
  const r = rng(seed * 2654435761 + 7);
  const n = list.length;
  const kinds: RouteQ['kind'][] = ['after', 'before', 'nth', 'first'];
  const kind = kinds[Math.floor(r() * kinds.length)];
  const pickOthers = (correct: number, k: number) => {
    const out = new Set<number>([correct]);
    while (out.size < k) out.add(Math.floor(r() * n));
    return [...out];
  };
  const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  if (kind === 'first') {
    let a = Math.floor(r() * n); let b = Math.floor(r() * n);
    while (b === a) b = Math.floor(r() * n);
    const choices = [list[a].item, list[b].item];
    return { kind, prompt: Lf('Which comes first on the route: {0} or {1}?', 'Güzergâhta hangisi önce gelir: {0} mi {1} mi?', list[a].item, list[b].item), choices, answer: a < b ? 0 : 1 };
  }
  let idx: number; let correct: number; let prompt: L;
  if (kind === 'after') { idx = Math.floor(r() * (n - 1)); correct = idx + 1; prompt = Lf('What comes after {0}?', '{0} — bundan sonra ne gelir?', list[idx].item); }
  else if (kind === 'before') { idx = 1 + Math.floor(r() * (n - 1)); correct = idx - 1; prompt = Lf('What comes before {0}?', '{0} — bundan önce ne gelir?', list[idx].item); }
  else { correct = Math.floor(r() * n); prompt = Lf('What is number {0} on the route?', 'Güzergâhta {0} numara hangisi?', correct + 1); }
  const opts = shuffle(pickOthers(correct, Math.min(4, n)));
  return { kind, prompt, choices: opts.map((i) => list[i].item), answer: opts.indexOf(correct) };
}
