import { Fraction } from '../src/core/fraction';
import { Rng } from '../src/core/rng';
import { evaluate, parseExpr, freeVars, normCdf } from '../src/core/expr';
import { newCard, review, retrievability, nextInterval } from '../src/core/fsrs';
import { updateLevel } from '../src/core/adaptive';
import { median, quantile } from '../src/core/stats';

describe('Fraction', () => {
  it('is exact where floats are not', () => {
    expect(Fraction.parse('0.1')!.add(Fraction.parse('0.2')!).eq(Fraction.parse('0.3')!)).toBe(true);
    expect(Fraction.from('1.15').mul(3).toDecimalString()).toBe('3.45');
  });
  it('parses fractions, percents, bp, comma decimals, exponents', () => {
    expect(Fraction.parse('7/8')!.toNumber()).toBe(0.875);
    expect(Fraction.parse('12.5%')!.toString()).toBe('1/8');
    expect(Fraction.parse('25bp')!.toNumber()).toBe(0.0025);
    expect(Fraction.parse('3,25')!.toNumber()).toBe(3.25);
    expect(Fraction.parse('3.2e7')!.toNumber()).toBe(32000000);
    expect(Fraction.parse('-.5')!.toNumber()).toBe(-0.5);
    expect(Fraction.parse('abc')).toBeNull();
    expect(Fraction.parse('1/0')).toBeNull();
  });
  it('rounds non-terminating decimals', () => {
    expect(new Fraction(2n, 3n).toDecimalString(4)).toBe('0.6667');
    expect(new Fraction(1n, 7n).terminates()).toBe(false);
  });
});

describe('Rng', () => {
  it('is deterministic per seed', () => {
    const a = new Rng(42), b = new Rng(42);
    expect([a.next(), a.int(1, 100), a.digits(4)]).toEqual([b.next(), b.int(1, 100), b.digits(4)]);
  });
  it('digits(n) has n digits', () => {
    const r = new Rng(1);
    for (let i = 0; i < 500; i++) expect(String(r.digits(4)).length).toBe(4);
  });
  it('daily seed is stable for a date', () => {
    expect(Rng.dailySeed(new Date(2026, 10, 21))).toBe(Rng.dailySeed(new Date(2026, 10, 21, 23, 59)));
  });
});

describe('Expression parser', () => {
  it('respects precedence and associativity', () => {
    expect(evaluate('2 + 3 * 4')).toBe(14);
    expect(evaluate('2 ^ 3 ^ 2')).toBe(512);
    expect(evaluate('-2 ^ 2')).toBe(-4);
    expect(evaluate('(1 + 2)(3 + 4)')).toBe(21);
    expect(evaluate('2x + 1', { x: 5 })).toBe(11);
    expect(evaluate('50%')).toBe(0.5);
    expect(evaluate('2^-1')).toBe(0.5);
  });
  it('supports functions and finance formulas', () => {
    expect(evaluate('S * exp(r * T)', { S: 100, r: 0.05, T: 1 })).toBeCloseTo(105.12711, 4);
    expect(evaluate('sqrt(16) + ln(e)')).toBe(5);
    expect(normCdf(0)).toBeCloseTo(0.5, 7);
    expect(normCdf(1.96)).toBeCloseTo(0.9750021, 5);
  });
  it('reports free variables and rejects garbage', () => {
    expect([...freeVars(parseExpr('P*(1+r)^n'))].sort()).toEqual(['P', 'n', 'r']);
    expect(() => parseExpr('2 + * 3')).toThrow();
    expect(() => parseExpr('foo(2)')).toThrow();
    expect(() => evaluate('1/0')).toThrow();
  });
});

describe('FSRS', () => {
  it('R(S, S) = 0.9 and interval(S) = S at 90% retention', () => {
    expect(retrievability(10, 10)).toBeCloseTo(0.9, 10);
    expect(nextInterval(10)).toBe(10);
  });
  it('grades order stability for a new card', () => {
    const now = Date.UTC(2026, 0, 1);
    const s = [1, 2, 3, 4].map((g) => review(newCard(now), g as 1, now).card.stability);
    expect(s[0]).toBeLessThan(s[1]);
    expect(s[1]).toBeLessThan(s[2]);
    expect(s[2]).toBeLessThan(s[3]);
  });
  it('successful review increases stability, lapse decreases it', () => {
    const t0 = Date.UTC(2026, 0, 1);
    let c = review(newCard(t0), 3, t0).card;
    const t1 = c.due;
    const good = review(c, 3, t1).card;
    const fail = review(c, 1, t1).card;
    expect(good.stability).toBeGreaterThan(c.stability);
    expect(fail.stability).toBeLessThanOrEqual(c.stability);
    expect(fail.lapses).toBe(1);
  });
});

describe('Adaptive + stats', () => {
  it('rises on fast correct, falls on errors, stays in [1,10]', () => {
    let s = updateLevel(undefined, true, 100, 1000);
    expect(s.level).toBeGreaterThan(2);
    for (let i = 0; i < 100; i++) s = updateLevel(s, false, 100, 1000);
    expect(s.level).toBe(1);
  });
  it('median & quantile', () => {
    expect(median([5, 1, 3])).toBe(3);
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
  });
});

describe('Language editions', async () => {
  const { applyEdition, defaultState } = await import('../src/core/store');
  it('TR edition switches a fresh or English state to Turkish once', () => {
    const s = applyEdition(defaultState(), 'tr');
    expect(s.settings.lang).toBe('tr');
    expect(s.settings.editionApplied).toBe('tr');
  });
  it('does not override a language the user chose afterwards', () => {
    const s = applyEdition(defaultState(), 'tr');
    const userPicked = { ...s, settings: { ...s.settings, lang: 'en' as const } };
    expect(applyEdition(userPicked, 'tr').settings.lang).toBe('en');
  });
  it('bilingual build leaves state untouched', () => {
    const s = defaultState();
    expect(applyEdition(s, null)).toBe(s);
  });
});

describe('single bilingual build: first-run language', () => {
  it('fresh state asks once; existing installs never see the picker', async () => {
    const { defaultState, migrate } = await import('../src/core/store');
    expect(defaultState().settings.langChosen).toBe(false);
    const old = defaultState() as unknown as { settings: Record<string, unknown> };
    delete old.settings.langChosen;
    old.settings.lang = 'tr';
    const m = migrate(old);
    expect(m.settings.langChosen).toBe(true);
    expect(m.settings.lang).toBe('tr');
    expect(migrate({ ...defaultState(), settings: { ...defaultState().settings, langChosen: false } }).settings.langChosen).toBe(false);
  });
});
