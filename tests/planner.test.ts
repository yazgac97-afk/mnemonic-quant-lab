import { planToday, PROFILES, weakestSkill } from '../src/core/planner';

const now = Date.UTC(2026, 10, 28, 9);
const base = { profile: 'balanced', minutes: 30, now, dueCards: 0, openMistakes: 0, skills: {}, sessions: [] };
const sum = (b: { minutes: number }[]) => b.reduce((a, x) => a + x.minutes, 0);

describe('planner', () => {
  it('uses exactly the session length for every profile and length', () => {
    for (const profile of Object.keys(PROFILES)) for (const minutes of [10, 15, 20, 30, 45, 60, 90]) for (const due of [0, 5, 80]) {
      const b = planToday({ ...base, profile, minutes, dueCards: due, openMistakes: 6, skills: { 'math:pctOf': { level: 3, n: 9, lastUpdated: now } } });
      expect(sum(b)).toBe(minutes);
      for (const x of b) { expect(x.minutes).toBeGreaterThanOrEqual(3); expect(x.reason.en.length).toBeGreaterThan(5); expect(x.reason.tr.length).toBeGreaterThan(5); }
    }
  });
  it('puts due reviews first and caps them at 40%', () => {
    const b = planToday({ ...base, dueCards: 500 });
    expect(b[0].key).toBe('review');
    expect(b[0].minutes).toBe(12);
  });
  it('adds no weak-point block without ≥5 attempts, and names the weakest drill when there is one', () => {
    expect(planToday(base).some((x) => x.key === 'weak')).toBe(false);
    expect(weakestSkill({ 'math:a': { level: 2, n: 4, lastUpdated: 0 } })).toBeNull();
    const b = planToday({ ...base, skills: { 'math:pctOf': { level: 2.4, n: 12, lastUpdated: now }, 'math:mul2': { level: 6, n: 30, lastUpdated: now } } });
    const w = b.find((x) => x.key === 'weak')!;
    expect(w.sub).toBe('pctOf');
    expect(w.reason.en).toContain('12 attempts');
  });
  it('explains idle areas from real session dates', () => {
    const b = planToday({ ...base, sessions: [{ module: 'memory', startedAt: now - 5 * 86_400_000 }, { module: 'math', startedAt: now - 3600_000 }] });
    expect(b.find((x) => x.key === 'memory')!.reason.en).toContain('5 days');
    expect(b.find((x) => x.key === 'arena')!.reason.en).toContain('not trained this yet');
  });
  it('unknown profile falls back to balanced', () => {
    expect(planToday({ ...base, profile: 'nonsense' }).map((x) => x.key)).toEqual(planToday(base).map((x) => x.key));
  });
});
