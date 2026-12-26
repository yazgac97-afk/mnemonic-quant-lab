// Progress must survive a full localStorage (26 Dec 2026): the IndexedDB copy is primary, localStorage gets a
// trimmed copy when the full one does not fit, and the newest copy wins at start-up.
import { describe, it, expect } from 'vitest';
import { compact, defaultState, type AppState } from '../src/core/store';

const big = (): AppState => {
  const s = defaultState();
  for (let k = 0; k < 120; k++) s.sessions.push({ id: `s${k}`, module: 'math', game: `topic:${k}`, startedAt: k, durationMs: 1, items: Array.from({ length: 20 }, (_, i) => ({ prompt: 'x'.repeat(500), answer: '1', given: '1', correct: true, ms: 10, category: `c${i}`, difficulty: 1, seed: i })), score: 20, status: 'completed' });
  return s;
};

describe('compact copy', () => {
  it('keeps every session, score, topic and seed; shortens only old question texts', () => {
    const s = big(), c = compact(s);
    expect(c.sessions.length).toBe(s.sessions.length);
    expect(c.compacted).toBe(true);
    expect(c.sessions.map((x) => x.score)).toEqual(s.sessions.map((x) => x.score));
    expect(c.sessions[0].items.every((it, i) => it.seed === i && it.correct && it.category === `c${i}` && it.prompt.length === 60)).toBe(true);
    expect(c.sessions.at(-1)!.items[0].prompt.length).toBe(500); // newest sessions untouched
    expect(JSON.stringify(c).length).toBeLessThan(JSON.stringify(s).length / 2);
  });
});
