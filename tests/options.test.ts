import { MEM_OPTIONS, effectiveParams, nextMemLevel, levelDiff, hasCustom } from '../src/engines/memory/options';
import { MEM20, memAt } from '../src/engines/memory/levels20';
import { MEM_WHY, MEM_GUIDES } from '../src/engines/memory/guides';
import { genOrderBook, genWatchlist } from '../src/engines/memory/memory';
import { Rng } from '../src/core/rng';

describe('memory game options', () => {
  it('every memory game has options, an explanation and a guide', () => {
    for (const id of Object.keys(MEM20)) {
      expect(MEM_OPTIONS[id]?.length, id).toBeGreaterThan(0);
      expect(MEM_WHY[id]?.tr.length, id).toBeGreaterThan(40);
      expect(MEM_GUIDES[id], id).toBeTruthy();
      for (const o of MEM_OPTIONS[id]) expect(o.choices.length, `${id}.${String(o.key)}`).toBeGreaterThan(1);
    }
  });
  it('no custom = exactly the level table', () => {
    for (const id of Object.keys(MEM20)) for (let lv = 1; lv <= 20; lv++) {
      const a = effectiveParams(id, lv, {}), b = memAt(id, lv).p;
      expect({ ...a, n: id === 'orderbook' ? b.n : a.n }).toEqual({ ...b, ...(id === 'grid' ? { n: Math.min(b.n, (b.gridSize ?? 9) ** 2 - 1) } : {}) });
    }
  });
  it('fixed values override only allowed keys and stay fixed across levels', () => {
    for (let lv = 1; lv <= 20; lv++) {
      const p = effectiveParams('orderbook', lv, { qtyDigits: 2, depth: 5, n: 99 } as never);
      expect(p.qtyDigits).toBe(2); expect(p.depth).toBe(5); expect(p.n).toBe(5);
    }
    expect(effectiveParams('digit-span', 5, { distractSec: 0 }).distractSec).toBeUndefined();
    expect(effectiveParams('grid', 1, { n: 30 }).n).toBe(8); // 3×3 grid caps at 8
    expect(hasCustom({})).toBe(false); expect(hasCustom({ n: 4 })).toBe(true);
  });
  it('order book quantity and price digits', () => {
    for (const qd of [1, 2, 3, 4]) for (const irr of [true, false]) for (let s = 1; s <= 30; s++) {
      const b = genOrderBook(new Rng(s), 6, { tick: 0.25, irregular: irr, qtyDigits: qd, priceDigits: 3 });
      for (const l of [...b.bids, ...b.asks]) { expect(String(l.size).length).toBe(qd); expect(Math.floor(l.price).toString().length).toBe(3); }
    }
    const w = genWatchlist(new Rng(3), 8, 2);
    for (const q of w) expect(Math.floor(q.last).toString().length).toBe(2);
    // without options the original generator is unchanged (same seed → same book)
    expect(genOrderBook(new Rng(7), 3, { tick: 0.25 })).toEqual(genOrderBook(new Rng(7), 3, { tick: 0.25, qtyDigits: undefined }));
  });
  it('slow automatic progression: two good rounds up, two bad rounds down', () => {
    expect(nextMemLevel(4, [0.9])).toEqual({ level: 4, dir: 'stay' });
    expect(nextMemLevel(4, [0.9, 0.86])).toEqual({ level: 5, dir: 'up' });
    expect(nextMemLevel(4, [0.9, 0.7])).toEqual({ level: 4, dir: 'stay' });
    expect(nextMemLevel(4, [0.4, 0.3])).toEqual({ level: 3, dir: 'down' });
    expect(nextMemLevel(20, [1, 1]).level).toBe(20);
    expect(nextMemLevel(1, [0, 0]).level).toBe(1);
    expect(levelDiff('digit-span', 3, 4).length).toBeGreaterThan(0);
  });
});

describe('auto progression migration', () => {
  it('manual 20-level prefs become adaptive once', async () => {
    const { migrate, defaultState } = await import('../src/core/store');
    const old = defaultState() as never as { gamePrefs: Record<string, { mode: string }>; settings: Record<string, unknown> };
    old.gamePrefs['g20:mul'] = { mode: 'manual', level: 5 } as never;
    const m = migrate(old);
    expect(m.gamePrefs['g20:mul'].mode).toBe('adaptive');
    const again = migrate({ ...m, gamePrefs: { 'g20:mul': { ...m.gamePrefs['g20:mul'], mode: 'manual' } } });
    expect(again.gamePrefs['g20:mul'].mode).toBe('manual'); // the user's later explicit choice is kept
  });
});
