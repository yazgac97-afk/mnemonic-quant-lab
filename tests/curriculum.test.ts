// Module catalog, progress derivation, skipping (28 Dec 2026)
import { describe, it, expect } from 'vitest';
import '../src/ui/routes'; // initialises the catalog
import { catalog, gambleCatalog, moduleFor, neighbours, moduleById } from '../src/core/curriculum';
import { moduleProgress, excludedKey, topicStats } from '../src/core/modprogress';
import { defaultState, type AppState } from '../src/core/store';
import { COURSES } from '../src/data/course';
import { LESSONS } from '../src/data/lessons';
import { uniqueNumbers } from '../src/data/books/gambling/library';
import { NAV_ENTRIES } from '../src/ui/routes';

const sess = (game: string, items: { category: string; correct: boolean; gen?: string }[], status: 'completed' | 'incomplete' = 'completed') => ({ id: game + Math.random(), module: 'math' as const, game, startedAt: 1000, durationMs: 10, items: items.map((x) => ({ prompt: 'p', answer: '1', given: '1', ms: 1, difficulty: 1, ...x })), score: 1, status });

describe('catalog', () => {
  it('MQL: unique ids, every module opens a real route, prev/next chain', () => {
    const c = catalog();
    expect(c.length).toBeGreaterThanOrEqual(30);
    expect(new Set(c.map((m) => m.id)).size).toBe(c.length);
    for (const m of c) {
      expect(m.units.length).toBeGreaterThan(0);
      expect(m.sheet).toBeTruthy();
      expect(NAV_ENTRIES.some((n) => n.route === m.route)).toBe(true);
    }
    expect(neighbours(c[0].id).prev).toBeUndefined();
    expect(neighbours(c[0].id).next?.id).toBe(c[1].id);
    expect(neighbours(c[c.length - 1].id).next).toBeUndefined();
  });
  it('gambling app: 10 game modules + 2 courses (betting maths since 31 Dec 2026), every drill topic in exactly one module', () => {
    const g = gambleCatalog();
    expect(g.length).toBe(12);
    const topics = g.flatMap((m) => m.units.filter((u) => u.kind === 'topic').map((u) => u.id));
    expect(new Set(topics).size).toBe(topics.length);
    expect(g.find((m) => m.id === 'mod:g-roulette')!.units.some((u) => u.kind === 'library')).toBe(true);
  });
  it('finds the module of a page', () => {
    expect(moduleFor('options')?.mod.id).toBe('mod:options');
    expect(moduleFor('academy', 'loci')?.mod.id).toBe('mod:academy'); // 29 Dec 2026: lesson 1 of the Academy
    expect(moduleFor('academy', 'chunking')?.mod.id).toBe('mod:academy');
    expect(moduleFor('basics')?.mod.id).toBe('mod:course-prob');
    expect(moduleFor('settings')).toBeNull();
    expect(moduleFor('calc')).toBeNull();
  });
  it('library numbers never repeat', () => {
    expect(uniqueNumbers(['2.3 A', '2.3 B', '2.4 C', '2.3 D'])).toEqual(['2.3', '2.3b', '2.4', '2.3c']);
  });
});

describe('progress v2 (29 Dec 2026): a visit is not a start; practice modules have no percentage', () => {
  it('opening a page does not start a module; an answer on its page does', () => {
    const s: AppState = defaultState();
    const arena = moduleById('mod:arena')!;
    s.progress = { visits: { 'mod:arena': { first: 1, last: 2, n: 5 } } };
    expect(moduleProgress(s, arena).status).toBe('new');
    s.sessions = [{ ...(sess('drill:junior', [{ category: 'x', correct: true }]) as object), module: 'arena', page: 'arena', startedAt: 10, durationMs: 5 } as never];
    const p = moduleProgress(s, arena);
    expect(p.status).toBe('started');
    expect(p.practice).toBe(true);
    expect(p.runs).toBe(1);
    expect(p.lastAt).toBe(15);
  });
  it('older sessions without a page still count for the memory gym and the arena', () => {
    const s: AppState = defaultState();
    s.sessions = [{ ...(sess('digit-span', [{ category: 'x', correct: true }]) as object), module: 'memory', startedAt: 1, durationMs: 1 } as never];
    expect(moduleProgress(s, moduleById('mod:memory')!).runs).toBe(1);
    expect(moduleProgress(s, moduleById('mod:arena')!).runs).toBe(0);
  });
  it('a practice module is done only when marked finished', () => {
    const s: AppState = defaultState();
    s.sessions = [{ ...(sess('x', [{ category: 'x', correct: true }]) as object), module: 'math', page: 'math', startedAt: 1, durationMs: 1 } as never];
    expect(moduleProgress(s, moduleById('mod:math')!).status).toBe('started');
    s.pagesDone = { math: { t: 3, en: 'Math', tr: 'Matematik', route: 'math' } };
    expect(moduleProgress(s, moduleById('mod:math')!).status).toBe('done');
  });
  it('every catalog module counts its real units (sheet ids exist)', () => {
    for (const m of catalog()) for (const id of [m.sheet, ...(m.extraSheets ?? [])]) expect(id).toBeTruthy();
  });
});

describe('progress (derived from saved data — nothing old is lost)', () => {
  it('an older state keeps its course, Academy and page completions', () => {
    const s: AppState = defaultState();
    const c = COURSES[0];
    s.course = Object.fromEntries(c.lessons.map((l) => [l.id, { step: 9, done: true, right: 1, asked: 1, t: 5 }]));
    s.lessonsDone = LESSONS.map((l) => l.id);
    s.pagesDone = { options: { t: 7, en: 'Options', tr: 'Opsiyon', route: 'options' } };
    const prob = moduleProgress(s, moduleById('mod:course-prob')!);
    expect(prob.pct).toBe(100);
    expect(prob.complete).toBe(true);
    expect(prob.status).toBe('started'); // closes once its sheet is opened
    s.progress = { sheetSeen: { 'mod:course-prob': 9 } };
    expect(moduleProgress(s, moduleById('mod:course-prob')!).status).toBe('done');
    expect(moduleProgress(s, moduleById('mod:academy')!).pct).toBe(100);
    expect(moduleById('mod:academy/loci')).toBeUndefined(); // 29 Dec 2026: part of the Academy (its 11 lessons)
    expect(moduleById('mod:academy')!.units.length).toBe(LESSONS.length);
    expect(moduleProgress(s, moduleById('mod:options')!).complete).toBe(true);
    expect(moduleProgress(s, moduleById('mod:futures')!).status).toBe('new');
  });
  it('drill topics: own round or 5 answers', () => {
    const st = topicStats([sess('gamble:topic:ev', [{ category: 'ev', correct: true }]) as never, sess('gamble:practice', Array.from({ length: 5 }, () => ({ category: 'rl-ha', correct: false }))) as never]);
    expect(st.get('ev')?.done).toBe(true);
    expect(st.get('rl-ha')?.done).toBe(true);
    expect(st.get('rl-ha')?.ok).toBe(0);
  });
  it('known = done, skipped wins, hidden areas leave the plan', () => {
    const s: AppState = defaultState();
    s.progress = { known: { 'mod:fixed': 1 } };
    expect(moduleProgress(s, moduleById('mod:fixed')!).status).toBe('done');
    s.skipped = { 'mod:fixed': 2 };
    expect(moduleProgress(s, moduleById('mod:fixed')!).status).toBe('skipped');
    expect(excludedKey(s, 'fixed')).toBe(true);
    expect(excludedKey(s, 'options')).toBe(false);
    s.hiddenAreas = ['math'];
    expect(excludedKey(s, 'mul')).toBe(true); // a mental-math drill
  });
});
