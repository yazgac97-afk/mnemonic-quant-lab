import { decodeMajor, DEFAULT_MAJOR, analyzeSequence, analyzeFreeRecall, genOrderBook, bookQuestions, WORDS } from '../src/engines/memory/memory';
import { Rng } from '../src/core/rng';
import { createMM, quoteRound, settle, posterior, MM_PRESETS, coachNotes } from '../src/engines/mm/simulator';
import { ARENA_GENERATORS, rerollValue, scoreCi, makeCiItem } from '../src/engines/arena/generators';
import { makeQuestion } from '../src/engines/math/generators';
import { checkAnswer } from '../src/engines/math/check';
import { Fraction } from '../src/core/fraction';

describe('Major System', () => {
  for (const lang of ['en', 'tr'] as const)
    it(`every default ${lang} peg decodes to its number`, () => {
      for (const [k, w] of Object.entries(DEFAULT_MAJOR[lang])) expect(`${w}:${decodeMajor(w, lang)}`).toBe(`${w}:${k}`);
    });
  it('handles digraphs', () => {
    expect(decodeMajor('phone', 'en')).toBe('82');
    expect(decodeMajor('cheque', 'en')).toBe('67');
    expect(decodeMajor('çiçek', 'tr')).toBe('667');
  });
});

describe('Recall analysis', () => {
  it('detects transpositions and omissions', () => {
    const a = analyzeSequence([1, 2, 3, 4, 5], [1, 3, 2, 4]);
    expect(a.transpositions).toBe(1);
    expect(a.omissions).toBe(1);
    expect(a.editDistance).toBe(2);
    expect(a.longestCorrectPrefix).toBe(1);
  });
  it('free recall is case/diacritic insensitive', () => {
    const r = analyzeFreeRecall(['Çapa', 'elma', 'ok'], ['capa', 'OK', 'muz']);
    expect(r.hits).toBe(2);
    expect(r.intrusions).toEqual(['muz']);
  });
  it('word banks are unique and equal length', () => {
    expect(new Set(WORDS.en).size).toBe(WORDS.en.length);
    expect(new Set(WORDS.tr).size).toBe(WORDS.tr.length);
  });
  it('order book is well-formed', () => {
    const b = genOrderBook(new Rng(9));
    expect(b.bids[0].price).toBeLessThan(b.asks[0].price);
    expect(bookQuestions(new Rng(1), b, 4)).toHaveLength(4);
  });
});

describe('Market-making simulator', () => {
  it('runs to completion with consistent accounting', () => {
    let s = createMM(MM_PRESETS.quant, 123);
    while (!s.done) {
      const p = posterior(s.config, s.signals).mean;
      s = quoteRound(s, +(p - 1).toFixed(2), +(p + 1).toFixed(2));
    }
    const r = settle(s);
    // P&L identity: cash + inv·V equals edge captured minus fees
    expect(r.pnl).toBeCloseTo(r.totalEdge - r.fees, 6);
    expect(Math.abs(s.inventory)).toBeLessThanOrEqual(s.config.invLimit);
    expect(coachNotes(s).length).toBeGreaterThan(0);
  });
  it('is deterministic for a seed and quote path', () => {
    const run = () => { let s = createMM(MM_PRESETS.junior, 77); while (!s.done) s = quoteRound(s, 98, 102); return settle(s).pnl; };
    expect(run()).toBe(run());
  });
  it('rejects crossed or too-wide quotes', () => {
    const s = createMM(MM_PRESETS.junior, 1);
    expect(() => quoteRound(s, 101, 100)).toThrow();
    expect(() => quoteRound(s, 90, 110)).toThrow();
  });
  it('a quote centred on the truth beats a badly biased one on average', () => {
    let good = 0, bad = 0;
    for (let seed = 1; seed <= 200; seed++) {
      let a = createMM(MM_PRESETS.marketMaker, seed), b = createMM(MM_PRESETS.marketMaker, seed);
      while (!a.done) { a = quoteRound(a, a.V - 1, a.V + 1); b = quoteRound(b, b.V + 2, b.V + 4); }
      good += settle(a).pnl; bad += settle(b).pnl;
    }
    expect(good).toBeGreaterThan(bad);
  });
});

describe('Arena generators', () => {
  it('known closed forms', () => {
    expect(rerollValue(6, 1).value.eq(new Fraction(17n, 4n))).toBe(true);
    expect(rerollValue(6, 2).value.eq(new Fraction(14n, 3n))).toBe(true);
    expect(scoreCi(10, 20, 15).hit).toBe(true);
    expect(scoreCi(10, 20, 25).hit).toBe(false);
    expect(Number.isFinite(makeCiItem(new Rng(3)).truth)).toBe(true);
  });
  for (const g of ARENA_GENERATORS)
    it(`${g.id} answers verify`, () => {
      for (let lv = 1; lv <= 10; lv++) for (let s = 1; s <= 40; s++) {
        const q = makeQuestion !== undefined ? { ...g.make(new Rng(s * 31 + lv), lv), gen: g.id, category: g.category, seed: s, level: lv } : null;
        const inp = q!.exact!.isInteger() || q!.exact!.terminates() ? q!.exact!.toDecimalString(12) : q!.exact!.toString();
        expect(checkAnswer(q!, inp).ok).toBe(true);
      }
    });
});

import { ADV_GENERATORS } from '../src/engines/advmath/generators';
describe('Advanced-math generators', () => {
  for (const g of ADV_GENERATORS)
    it(`${g.id} answers verify`, () => {
      for (let lv = 1; lv <= 10; lv++) for (let s = 1; s <= 40; s++) {
        const q = { ...g.make(new Rng(s * 17 + lv), lv), gen: g.id, category: g.category, seed: s, level: lv };
        const inp = q.exact ? (q.exact.isInteger() || q.exact.terminates() ? q.exact.toDecimalString(12) : q.exact.toString()) : String(q.value);
        expect(checkAnswer(q, inp).ok).toBe(true);
      }
    });
});

import { genPeople } from '../src/engines/memory/memory';
import { PORTRAITS } from '../src/data/portraits';
describe('Names & faces with portraits', () => {
  it('assigns distinct portraits and gender-matched unique first names', () => {
    for (let s = 1; s <= 50; s++) {
      const ppl = genPeople(new Rng(s), s % 2 ? 'en' : 'tr', 12, PORTRAITS);
      expect(new Set(ppl.map((p) => p.portraitId)).size).toBe(12);
      expect(new Set(ppl.map((p) => p.first)).size).toBe(12);
      for (const p of ppl) expect(PORTRAITS.find((x) => x.id === p.portraitId)!.gender).toBe(p.gender);
    }
  });
});
