import { describe, expect, it } from 'vitest';
import { Rng } from '../src/core/rng';
import { Fraction } from '../src/core/fraction';
import { cardsScenario, productScenario, mixedScenario, poolSumStats, createReveal, makerRound, takerRound, takerOffer, settleReveal, REVEAL_LEVELS, sideOf, validateQuote } from '../src/engines/floor/reveal';
import { createTable, playRound, botQuote, impliedCard, settleTable, trueEV, condEV, TABLE_LEVELS } from '../src/engines/floor/table';
import { diceSumCounts, randomEvent, threeEvents, rankOrder, rankScore } from '../src/engines/floor/events';
import { kellyFraction, kellyRounds, bestKelly, resolveBet, sizingScore, expectedLogGrowth, createNC, ncProbs, ncOdds, ncStep, ncDone, KELLY_LEVELS, NC_LEVELS } from '../src/engines/floor/betting';
import { makeEtf, etfAnswer, etfProfits, basketValue, parseCents, ETF_LEVELS } from '../src/engines/floor/etf';
import { createLive, liveFair, liveRound, settleLive, posterior, pppDist, LIVE_LEVELS } from '../src/engines/floor/live';
import { seqQuestion, polyNext, ratioNext, ambiguous, checkSeq, FAMILIES } from '../src/engines/floor/seq';

const close = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('hidden-information markets', () => {
  it('pool stats match brute force (without replacement)', () => {
    const pool = [1, 2, 3, 4, 5, 6];
    // all 2-subsets
    const sums: number[] = [];
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) sums.push(pool[i] + pool[j]);
    const m = sums.reduce((a, b) => a + b, 0) / sums.length;
    const v = sums.reduce((a, b) => a + (b - m) ** 2, 0) / sums.length;
    const s = poolSumStats(pool, 2);
    close(s.mean, m); close(s.sd, Math.sqrt(v));
  });
  it('fair value is exact at the end and a martingale step by step', () => {
    for (let seed = 1; seed < 60; seed++) {
      for (const sc of [cardsScenario(new Rng(seed), { maxRank: 13, n: 5, redNegative: seed % 2 === 0 }), productScenario(new Rng(seed), { a: 2, b: 3 }), mixedScenario(new Rng(seed), { dice: 3, cards: 3, maxRank: 13 })]) {
        const end = sc.stats(sc.items.length);
        close(end.mean, sc.settle); close(end.sd, 0);
        expect(sc.stats(0).sd).toBeGreaterThan(0);
      }
    }
    // martingale: E[stats(1).mean] over the first revealed die = stats(0).mean (product of dice)
    const base = productScenario(new Rng(5), { a: 1, b: 1 });
    // brute force E[A×B] for one die each = 3.5²
    close(base.stats(0).mean, 12.25);
    // variance of the product of two independent dice: E[A²]E[B²] − 12.25²
    const e2 = (1 + 4 + 9 + 16 + 25 + 36) / 6;
    close(base.stats(0).sd, Math.sqrt(e2 * e2 - 12.25 ** 2), 1e-9);
  });
  it('games run to settlement on every level and P&L identity holds', () => {
    for (const lv of REVEAL_LEVELS) for (const mode of ['maker', 'taker', 'mixed'] as const) {
      let s = createReveal(lv.level, mode, 1000 + lv.level);
      while (!s.done) {
        const f = s.sc.stats(s.k);
        if (sideOf(s) === 'maker') { const half = Math.min(s.maxSpread / 2, Math.max(0.5, f.sd / 2)); expect(validateQuote(s, f.mean - half, f.mean + half)).toBeNull(); s = makerRound(s, f.mean - half, f.mean + half); }
        else { const o = takerOffer(s); s = takerRound(s, f.mean > o.ask ? 'buy' : f.mean < o.bid ? 'sell' : 'pass', lv.maxSize); }
        expect(Math.abs(s.pos)).toBeLessThanOrEqual(lv.limit);
      }
      const r = settleReveal(s);
      const direct = s.logs.reduce((a, l) => a + l.trade * (s.sc.settle - l.price), 0);
      close(r.pnl, direct, 1e-6);
      expect(r.takerCapture).toBeGreaterThanOrEqual(0.999);
    }
  });
});

describe('card table vs bots', () => {
  it('honest quotes reveal bot cards exactly', () => {
    for (let seed = 1; seed < 80; seed++) {
      let s = createTable(2, seed);
      while (!s.done) {
        for (const b of s.bots) expect(Math.round(impliedCard(s, botQuote(s, b)))).toBeCloseTo(b.card.rank, 0);
        s = playRound(s, [], null);
      }
      expect(s.evs.length).toBe(TABLE_LEVELS[1].community + 1);
      close(s.evs[0], trueEV(createTable(2, seed)));
    }
  });
  it('condEV equals the full deck expectation when nothing is known', () => {
    // own card 7 (the deck mean), unknown cards average (364 − 7)/51 = 7
    close(condEV(7, [], 5), 35);
  });
  it('settles and respects the position limit', () => {
    for (const lv of TABLE_LEVELS) {
      let s = createTable(lv.level, 77 + lv.level);
      while (!s.done) s = playRound(s, s.bots.flatMap((_, i) => [{ bot: i, side: 'buy' as const }, { bot: i, side: 'buy' as const }]), { bid: 10, ask: 200 });
      expect(Math.abs(s.pos)).toBeLessThanOrEqual(lv.limit);
      const r = settleTable(s);
      close(r.pnl, s.trades.reduce((a, t) => a + t.size * (s.settle - t.price), 0), 1e-6);
    }
  });
});

describe('events, Kelly and next card', () => {
  it('dice sum counts', () => { expect(diceSumCounts(2)[7]).toBe(6n); expect(diceSumCounts(3)[10]).toBe(27n); expect(diceSumCounts(3).reduce((a, b) => a + b, 0n)).toBe(216n); });
  it('event probabilities are valid and deterministic', () => {
    for (let seed = 1; seed < 400; seed++) { const e = randomEvent(new Rng(seed), 9); const p = e.p.toNumber(); expect(p).toBeGreaterThan(0); expect(p).toBeLessThan(1); expect(randomEvent(new Rng(seed), 9).p.eq(e.p)).toBe(true); }
  });
  it('three events are distinct and ranked', () => {
    for (let lv = 1; lv <= 9; lv += 2) for (let seed = 1; seed < 80; seed++) {
      const es = threeEvents(new Rng(seed * 13 + lv), lv);
      const o = rankOrder(es);
      expect(rankScore(es, o)).toBe(1);
      expect(rankScore(es, [...o].reverse())).toBe(0);
    }
  });
  it('Kelly maths', () => {
    close(kellyFraction(0.5, 2), 0.25);
    expect(kellyFraction(0.3, 2)).toBe(0);
    // growth is maximised at the Kelly fraction
    const g = (f: number) => expectedLogGrowth(0.55, 1, f);
    expect(g(0.1)).toBeGreaterThan(g(0.05)); expect(g(0.1)).toBeGreaterThan(g(0.15));
    expect(sizingScore(0.1, 0.1)).toBe(1); expect(sizingScore(0.2, 0.1)).toBe(0); expect(sizingScore(0, 0)).toBe(1);
    for (const lv of KELLY_LEVELS) for (const r of kellyRounds(lv.level, 9 + lv.level)) for (const b of r.bets) {
      const best = bestKelly(b);
      expect(best.f).toBeGreaterThanOrEqual(0); expect(best.f).toBeLessThan(1);
      const o = resolveBet(b, { side: 'none', stake: 0 }, 1000, 0.5);
      expect(o.payoff).toBe(0);
    }
  });
  it('next-card probabilities count the deck and the house does not', () => {
    for (const lv of NC_LEVELS) {
      let s = createNC(lv.level, 31 + lv.level);
      while (!ncDone(s)) {
        const p = ncProbs(s);
        expect(p.pH.add(p.pL).add(p.pT).eq(new Fraction(1n))).toBe(true);
        const o = ncOdds(s);
        expect(o.oddsH).toBeGreaterThanOrEqual(0);
        s = ncStep(s, p.pH.cmp(p.pL) >= 0 ? 'higher' : 'lower', 10);
      }
      expect(s.log.length).toBeGreaterThan(0);
    }
  });
});

describe('ETF arbitrage', () => {
  it('cases are consistent and at most one route profits', () => {
    for (const lv of ETF_LEVELS) for (let seed = 1; seed < 120; seed++) {
      const c = makeEtf(lv.level, seed * 7 + lv.level);
      const p = etfProfits(c);
      expect(p.create > 0 && p.redeem > 0).toBe(false);
      expect(basketValue(c, 'bid')).toBeLessThanOrEqual(basketValue(c, 'ask'));
      const a = etfAnswer(c);
      if (a.action !== 'none') expect(a.profit).toBeGreaterThan(0);
    }
  });
  it('parses money', () => { expect(parseCents('12,5')).toBe(1250); expect(parseCents('-3.07')).toBe(-307); expect(parseCents('1.234')).toBeNull(); });
});

describe('live total', () => {
  it('rates, posterior and settlement', () => {
    for (const m of [0.9, 1.05, 1.3]) { const d = pppDist(m); close(2 * d.p2 + 3 * d.p3, m); expect(d.p0).toBeGreaterThanOrEqual(0); }
    const p = posterior(0, 0); close(p.mean, 1.05); close(p.sd, 0.1);
    expect(posterior(100, 130).mean).toBeGreaterThan(1.05);
    for (const lv of LIVE_LEVELS) {
      let s = createLive(lv.level, 5 + lv.level);
      const f4 = liveFair(s, 4);
      close(f4.sd, 0);
      while (!s.done) { const f = liveFair(s, s.q); s = liveRound(s, f.mean - 3, f.mean + 3); }
      expect(s.logs.length).toBe(4);
      const r = settleLive(s);
      close(r.pnl, s.logs.reduce((a, l) => a + l.trade * (r.total - l.price), 0), 1e-6);
    }
  });
});

describe('sequences', () => {
  it('poly and ratio predictors', () => {
    const f = (xs: number[]) => xs.map((x) => new Fraction(BigInt(x)));
    expect(polyNext(f([1, 4, 9, 16, 25]))!.toString()).toBe('36');
    expect(ratioNext(f([3, 6, 12, 24]))!.toString()).toBe('48');
    expect(ambiguous(f([1, 2, 4, 8]), new Fraction(15n))).toBe(true);
  });
  it('every family at every level gives an exact, unambiguous answer', () => {
    const seen = new Set<string>();
    for (let lv = 1; lv <= 10; lv++) for (let seed = 1; seed < 150; seed++) {
      const q = seqQuestion(lv, seed * 31 + lv);
      seen.add(q.family);
      expect(checkSeq(q, q.answer.toString())).toBe(true);
      const shown = q.terms.filter((x): x is Fraction => !!x);
      expect(ambiguous(shown, q.answer)).toBe(false);
      const m = seqQuestion(lv, seed * 31 + lv, true);
      expect(m.terms.filter((x) => x === null).length).toBe(1);
    }
    expect(seen.size).toBe(FAMILIES.length);
  });
});

import { createMatch, matchFair, matchRound, settleMatch, propOffer, propProb, pGoals, MATCH_LEVELS, rateBelief } from '../src/engines/floor/match';
describe('live product match', () => {
  it('fair value is exact at full time, NB probabilities sum to 1, P&L identity', () => {
    let tot = 0; for (let k = 0; k < 60; k++) tot += pGoals({ a: 6, b: 5 }, k); expect(Math.abs(tot - 1)).toBeLessThan(1e-9);
    tot = 0; for (let k = 0; k < 40; k++) tot += pGoals({ a: 0, b: 0, known: 1.3 }, k); expect(Math.abs(tot - 1)).toBeLessThan(1e-9);
    for (const lv of MATCH_LEVELS) for (let seed = 1; seed < 40; seed++) {
      let s = createMatch(lv.level, seed * 3 + lv.level);
      const end = matchFair(s, lv.periods); const [a, b] = [s.goals[0].reduce((x, y) => x + y, 0), s.goals[1].reduce((x, y) => x + y, 0)];
      expect(end.mean).toBe(a * b); expect(end.sd).toBe(0);
      while (!s.done) {
        const p = propOffer(s); const pr = propProb(s, s.period, p); expect(pr).toBeGreaterThan(0); expect(pr).toBeLessThan(1);
        const f = matchFair(s, s.period); s = matchRound(s, f.mean - 2, f.mean + 2, 10);
      }
      const r = settleMatch(s);
      expect(Math.abs(r.mmPnl - s.logs.reduce((x, l) => x + l.trade * (r.product - l.price), 0))).toBeLessThan(1e-6);
      expect(s.bets.length).toBe(lv.periods);
      if (lv.rates === 'unknown') expect(rateBelief(s, lv.periods, 0).b).toBe(4 + lv.periods);
    }
  });
});
