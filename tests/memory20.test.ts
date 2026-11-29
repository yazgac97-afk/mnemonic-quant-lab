import { MEM20, memAt, orderedTarget } from '../src/engines/memory/levels20';
import { MEM_GUIDES } from '../src/engines/memory/guides';
import { GAMES } from '../src/ui/screens/MemoryGym';

describe('memory games — 20 levels', () => {
  it('covers all 16 games with a guide', () => {
    const ids = GAMES.map((g) => g.id);
    expect(ids).toHaveLength(16);
    for (const id of ids) { expect(MEM20[id], id).toBeTruthy(); expect(MEM_GUIDES[id], id).toBeTruthy(); }
  });
  for (const id of Object.keys(MEM20)) {
    it(`${id}: every level has distinct parameters, monotone difficulty, bilingual description`, () => {
      for (let lv = 1; lv <= 20; lv++) {
        const r = memAt(id, lv);
        expect(r.changes.length).toBeGreaterThan(0);
        for (const c of r.changes) { expect(c.en).not.toMatch(/undefined|NaN/); expect(c.tr).not.toMatch(/undefined|NaN/); }
        if (lv > 1) {
          const a = memAt(id, lv - 1).p, b = r.p;
          expect(JSON.stringify(a), `${id} L${lv - 1} vs L${lv}`).not.toBe(JSON.stringify(b));
          expect(b.n).toBeGreaterThanOrEqual(a.n);
        }
      }
    });
  }
  it('digit span follows the stated targets 3 … 52', () => {
    expect(Array.from({ length: 20 }, (_, i) => memAt('digit-span', i + 1).p.n)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 44, 52]);
  });
  it('grid never lights more than half the cells and fits the grid', () => {
    for (let lv = 1; lv <= 20; lv++) { const p = memAt('grid', lv).p; expect(p.n).toBeLessThanOrEqual((p.gridSize! ** 2) / 2); }
  });
  it('recall orders', () => {
    const d = '123456789'.split('');
    expect(orderedTarget(d, 'reverse').join('')).toBe('987654321');
    expect(orderedTarget(d, 'group-reverse').join('')).toBe('789456123');
    expect(orderedTarget(d, 'alternate').join('')).toBe('123654789');
  });
});

import { createMM, mmLevel, posterior, quoteRound, settle } from '../src/engines/mm/simulator';
describe('market making — 20 levels', () => {
  it('every level is harder on every axis than the previous one or equal, and distinct', () => {
    for (let lv = 2; lv <= 20; lv++) {
      const a = mmLevel(lv - 1).config, b = mmLevel(lv).config;
      expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
      expect(b.informedProb).toBeGreaterThan(a.informedProb);
      expect(b.priorSd).toBeGreaterThan(a.priorSd);
      expect(b.invLimit).toBeLessThanOrEqual(a.invLimit);
    }
  });
  it('a meaningful decision advantage exists at levels 1, 10 and 20: quoting around the posterior beats a biased quote', () => {
    for (const lv of [1, 10, 20]) {
      const cfg = mmLevel(lv).config; let good = 0, bad = 0;
      for (let seed = 1; seed <= 300; seed++) {
        let a = createMM(cfg, seed), b = createMM(cfg, seed);
        while (!a.done) { const m = posterior(cfg, a.signals).mean, h = cfg.maxSpread / 3; a = quoteRound(a, +(m - h).toFixed(2), +(m + h).toFixed(2)); }
        while (!b.done) { const m = posterior(cfg, b.signals).mean + cfg.priorSd, h = cfg.maxSpread / 3; b = quoteRound(b, +(m - h).toFixed(2), +(m + h).toFixed(2)); }
        good += settle(a).pnl; bad += settle(b).pnl;
      }
      expect(good, `level ${lv}`).toBeGreaterThan(bad);
    }
  });
});

import { genOrderBook, snapshotPair } from '../src/engines/memory/memory';
import { Rng as R2 } from '../src/core/rng';
describe('order book memory — instruments and snapshots', () => {
  it('levels 13+ use two instruments, 19+ three, 17+ snapshots', () => {
    expect(memAt('orderbook', 12).p.instruments).toBe(1); expect(memAt('orderbook', 13).p.instruments).toBe(2); expect(memAt('orderbook', 19).p.instruments).toBe(3);
    expect(memAt('orderbook', 16).p.snapshots).toBe(false); expect(memAt('orderbook', 17).p.snapshots).toBe(true);
  });
  it('snapshot pair changes exactly one bid level and reports it', () => {
    for (let s = 1; s < 50; s++) {
      const b = genOrderBook(new R2(s), 6, { tick: 0.01, irregular: true });
      const { snap, qs } = snapshotPair(new R2(s + 1), b);
      const changed = b.bids.map((x, i) => (x.size !== snap.bids[i].size ? i + 1 : 0)).filter(Boolean);
      expect(changed).toEqual([qs[0].answer]);
      expect(snap.bids[qs[0].answer - 1].size).toBe(qs[1].answer);
    }
  });
});

describe('market making — dynamic value', () => {
  it('levels 13+ move the hidden value; 17+ change regime; Kalman equals the static formula without drift', () => {
    expect(mmLevel(12).config.driftSd).toBeUndefined(); expect(mmLevel(13).config.driftSd).toBeGreaterThan(0);
    expect(mmLevel(17).config.regimeRound).toBeGreaterThan(0);
    const c = mmLevel(5).config, sig = [101, 99.5, 102];
    const st = posterior(c, sig), dyn = posterior({ ...c, driftSd: 1e-9 }, sig);
    expect(Math.abs(st.mean - dyn.mean)).toBeLessThan(1e-6); expect(Math.abs(st.sd - dyn.sd)).toBeLessThan(1e-6);
    let a = createMM(mmLevel(20).config, 3); const v0 = a.V;
    while (!a.done) a = quoteRound(a, +(posterior(a.config, a.signals).mean - 1).toFixed(2), +(posterior(a.config, a.signals).mean + 1).toFixed(2));
    expect(a.V).not.toBe(v0);
  });
});
