import katex from 'katex';
import { STRATEGIES, recommend, strategyStat, nextStrategy, masteryReady, strategyCard, strategyKey } from '../src/engines/strategies';
import { STRATEGY_GROUPS, STRATEGY_GAME_NAME } from '../src/engines/strategies/names';
import { MEM20 } from '../src/engines/memory/levels20';
import type { SessionRecord } from '../src/core/store';

const texts = (s: (typeof STRATEGIES)[string][number]) => [s.name, s.idea, ...s.steps, s.example, s.pitfall, s.drill];

describe('strategy library', () => {
  it('every game has 3 strategies (basic, intermediate, advanced) with TR and EN text', () => {
    const keys = STRATEGY_GROUPS.flatMap((g) => g.keys.map(([k]) => k));
    expect(new Set(keys).size).toBe(keys.length);
    for (const k of keys) {
      const list = STRATEGIES[k];
      expect(list?.map((s) => s.tier), k).toEqual([1, 2, 3]);
      for (const s of list) for (const x of texts(s)) { expect(x.en.trim().length, `${k}/${s.id}`).toBeGreaterThan(1); expect(x.tr.trim().length, `${k}/${s.id}`).toBeGreaterThan(1); }
    }
    for (const id of Object.keys(MEM20)) expect(STRATEGIES[id], id).toBeTruthy();
    const ids = Object.values(STRATEGIES).flat().map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.keys(STRATEGIES).sort()).toEqual(keys.sort());
  });
  it('all inline maths renders with KaTeX', () => {
    let n = 0;
    for (const list of Object.values(STRATEGIES)) for (const s of list) for (const x of texts(s)) for (const lang of ['en', 'tr'] as const) {
      const parts = x[lang].split('$');
      expect(parts.length % 2, `${s.id}: unbalanced $ in "${x[lang]}"`).toBe(1);
      for (let i = 1; i < parts.length; i += 2) { katex.renderToString(parts[i], { throwOnError: true }); n++; }
    }
    expect(n).toBeGreaterThan(50);
  });
  it('maps sessions to strategy keys', () => {
    expect(strategyKey('memory', 'orderbook')).toBe('orderbook');
    expect(strategyKey('math', 'g20:mul')).toBe('g20:mul');
    expect(strategyKey('arena', 'mm-multi')).toBe('mm-multi');
    expect(strategyKey('arena', 'mock:quant')).toBe('mock');
    expect(strategyKey('math', 'stage:fx')).toBe('stage:fx');
    expect(strategyKey('math', 'unlimited')).toBe('quickmath');
    expect(strategyKey('arena', 'probgym')).toBe('prob');
    expect(strategyKey('math', 'mistakes:retry')).toBeNull();
    expect(STRATEGY_GAME_NAME['stage:dice'].tr).toContain('zar');
  });
});

const sess = (game: string, accs: boolean[], at: number, strategy?: string, extraItems: Partial<SessionRecord['items'][number]>[] = []): SessionRecord => ({
  id: Math.random().toString(36), module: 'memory', game, startedAt: at, durationMs: 1000, status: 'completed', score: 0,
  items: [...accs.map((c) => ({ prompt: 'x', answer: '1', given: c ? '1' : '2', correct: c, ms: 0, category: 'x', difficulty: 1 })), ...(extraItems as never[])],
  extra: strategy ? { strategy } : {},
});

describe('recommendations', () => {
  const day = 86_400_000, now = 100 * day;
  it('new game: start with the basic strategy', () => {
    const r = recommend('orderbook', [], {}, now);
    expect(r).toHaveLength(1);
    expect(r[0].tr).toContain(STRATEGIES.orderbook[0].name.tr);
  });
  it('measures a focus strategy against the baseline and detects mastery', () => {
    const ss = [
      ...Array.from({ length: 4 }, (_, i) => sess('digit-span', [true, false, false, true], now - (20 - i) * day)),
      ...Array.from({ length: 6 }, (_, i) => sess('digit-span', [true, true, true, true, true, true, true, false].slice(0, 7), now - (10 - i) * day, 'ds-chunk')),
    ];
    const st = strategyStat('digit-span', 'ds-chunk', ss);
    expect(st.n).toBe(6); expect(st.acc).toBe(1); expect(st.baseline).toBe(0.5);
    expect(masteryReady(st)).toBe(true);
    const r = recommend('digit-span', ss, { focus: 'ds-chunk', status: { 'ds-chunk': 'learning' } }, now);
    const all = r.map((x) => x.en).join(' | ');
    expect(all).toContain('is working');
    expect(all).toContain('mastery rule');
    expect(all).toContain('Rhythm and cumulative rehearsal');
    expect(nextStrategy('digit-span', { status: { 'ds-chunk': 'mastered' } })?.id).toBe('ds-rhythm');
  });
  it('spots errors at the end of sequences, low accuracy, and long breaks', () => {
    const seqItem = { prompt: '', answer: '582914370', given: '582914111', correct: false, ms: 0, category: 'sequence', difficulty: 9 };
    const ss = Array.from({ length: 5 }, (_, i) => sess('digit-span', [false, false, true], now - (12 - i) * day, undefined, [seqItem]));
    const r = recommend('digit-span', ss, {}, now).map((x) => x.en).join(' | ');
    expect(r).toContain('end of the sequence');
    expect(r).toContain('Recent accuracy');
    expect(r).toContain('days ago');
  });
  it('order book: sizes weaker than prices', () => {
    const it = (p: string, c: boolean) => ({ prompt: p, answer: '1', given: c ? '1' : '0', correct: c, ms: 0, category: 'data', difficulty: 1 });
    const ss = Array.from({ length: 4 }, (_, i) => ({ ...sess('orderbook', [], now - i * day), items: [it('Size at bid L2', false), it('Size at ask L1', false), it('Best bid price', true), it('Best ask price', true)] }));
    expect(recommend('orderbook', ss, {}, now).map((x) => x.en).join(' ')).toContain('Sizes are your weak spot');
  });
  it('review cards carry the steps in both languages', () => {
    const c = strategyCard('orderbook', STRATEGIES.orderbook[1], STRATEGY_GAME_NAME.orderbook);
    expect(c.source).toBe('strat:orderbook:ob-ladder');
    expect(c.back.tr).toContain('1. ');
    expect(c.front.tr).toContain('Emir Defteri');
  });
});

describe('sessions are tagged with the focus strategy', () => {
  it('recordSession adds extra.strategy', async () => {
    const { setState, recordSession } = await import('../src/core/store');
    setState((s) => { s.strategy = { orderbook: { focus: 'ob-top' } }; });
    const r = recordSession({ module: 'memory', game: 'orderbook', startedAt: 1, durationMs: 1, items: [{ prompt: 'a', answer: '1', given: '1', correct: true, ms: 0, category: 'x', difficulty: 1 }], score: 1 });
    expect(r.extra?.strategy).toBe('ob-top');
    const q = recordSession({ module: 'memory', game: 'grid', startedAt: 1, durationMs: 1, items: [{ prompt: 'a', answer: '1', given: '1', correct: true, ms: 0, category: 'x', difficulty: 1 }], score: 1 });
    expect(q.extra?.strategy).toBeUndefined();
  });
});
