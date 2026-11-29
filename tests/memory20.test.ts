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
