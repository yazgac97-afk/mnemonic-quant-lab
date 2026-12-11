import { describe, expect, it } from 'vitest';
import { DAY, dueMistakes, isRetryDue, mastery, noteAnswer, pickWeak, retryAt, seedFromId, streakDays } from '../src/core/daily';
import type { MistakeRecord, SessionRecord } from '../src/core/store';

const T0 = new Date(2026, 11, 1, 10).getTime();
const ans = (key: string, ok: boolean[], t = T0) => ok.map((c, i) => ({ key, correct: c, t: t + i * 1000 }));

describe('mistake retry schedule', () => {
  it('opens on a miss, comes back after 1 day, 3 days after one correct retry, closes after two', () => {
    const list: MistakeRecord[] = [];
    const base = { module: 'gamble', gen: 'gamble:dice-sum', seed: 42, level: 3, prompt: 'p', given: '1', answer: '2', ms: 900 };
    noteAnswer(list, { ...base, ok: true, now: T0 });
    expect(list.length).toBe(0); // a correct first answer opens nothing
    noteAnswer(list, { ...base, ok: false, now: T0 });
    expect(list.length).toBe(1);
    expect(retryAt(list[0])).toBe(T0 + DAY);
    expect(isRetryDue(list[0], T0 + DAY - 1)).toBe(false);
    expect(isRetryDue(list[0], T0 + DAY)).toBe(true);
    noteAnswer(list, { ...base, ok: true, now: T0 + DAY });
    expect(retryAt(list[0])).toBe(T0 + 4 * DAY);
    noteAnswer(list, { ...base, ok: false, now: T0 + 4 * DAY });
    expect(retryAt(list[0])).toBe(T0 + 5 * DAY);
    noteAnswer(list, { ...base, ok: true, now: T0 + 5 * DAY });
    noteAnswer(list, { ...base, ok: true, now: T0 + 8 * DAY });
    expect(list[0].resolved).toBe(true);
    expect(dueMistakes(list, T0 + 30 * DAY).length).toBe(0);
  });
  it('reads the seed from a gambling question id', () => {
    expect(seedFromId('pk-worked-123456')).toBe(123456);
    expect(seedFromId('nodash')).toBeNull();
  });
});

describe('mastery', () => {
  it('colours by recent accuracy and needs 5 answers', () => {
    const m = mastery([...ans('a', [true, true, true, true, true, true]), ...ans('b', [true, false, true, true, false]), ...ans('c', [false, false, true, false, false]), ...ans('d', [true, true])], T0 + 60_000);
    expect(m.get('a')!.status).toBe('green');
    expect(m.get('b')!.status).toBe('amber');
    expect(m.get('c')!.status).toBe('red');
    expect(m.get('d')!.status).toBe('new');
  });
  it('uses only the last 20 answers', () => {
    const m = mastery(ans('x', [...Array(30).fill(false), ...Array(20).fill(true)]), T0 + DAY);
    expect(m.get('x')!.acc).toBe(1);
    expect(m.get('x')!.n).toBe(50);
  });
  it('picks red, then amber, then stale, then fresh', () => {
    const now = T0 + 10 * DAY;
    const m = mastery([...ans('g', Array(6).fill(true), T0), ...ans('a', [true, true, true, false, false], now - DAY), ...ans('r', [false, false, false, false, true], now - DAY)], now);
    expect(pickWeak(m, ['g', 'a', 'r', 'n'], 4).map((x) => [x.key, x.why])).toEqual([['r', 'red'], ['a', 'amber'], ['g', 'stale'], ['n', 'fresh']]);
  });
});

describe('streak', () => {
  it('counts consecutive days ending today or yesterday', () => {
    const s = (d: number) => ({ startedAt: T0 - d * DAY } as SessionRecord);
    expect(streakDays([s(0), s(1), s(2), s(4)], T0)).toBe(3);
    expect(streakDays([s(1), s(2)], T0)).toBe(2);
    expect(streakDays([s(3)], T0)).toBe(0);
  });
});
