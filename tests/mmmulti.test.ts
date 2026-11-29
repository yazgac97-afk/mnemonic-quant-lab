import { createMulti, posteriorMulti, quoteMulti, settleMulti, coachMulti, mmMultiLevel, validateMulti, exposure, correlation, type MultiConfig } from '../src/engines/mm/multi';
import { posterior, type MMConfig } from '../src/engines/mm/simulator';
import { Rng } from '../src/core/rng';

const play = (cfg: MultiConfig, seed: number, quoter: (m: number[]) => { bid: number; ask: number }[]) => {
  let s = createMulti(cfg, seed);
  while (!s.done) s = quoteMulti(s, quoter(posteriorMulti(cfg, s.signals).mean));
  return s;
};

describe('multi-instrument MM', () => {
  it('single instrument Kalman equals the closed-form posterior', () => {
    const cfg = mmMultiLevel(1).config;
    const one: MultiConfig = { ...cfg, instruments: [cfg.instruments[0]] };
    const mm: MMConfig = { rounds: 5, arrivalsPerRound: 1, informedProb: 0, informedNoise: 1, priorMean: one.factorMean, priorSd: one.factorSd, signalSd: one.instruments[0].signalSd, invLimit: 5, feePerLot: 0, maxSpread: 5, minSpread: 0.1, noiseDecay: 1, lotSize: 1 };
    const sig = [101.2, 99.4, 103.1, 100.7];
    const a = posteriorMulti(one, sig.map((x) => [x]));
    const b = posterior(mm, sig);
    expect(a.mean[0]).toBeCloseTo(b.mean, 9);
    expect(Math.sqrt(a.cov[0][0])).toBeCloseTo(b.sd, 9);
  });

  it('a missing signal is inferred from the correlated instrument (β-scaled)', () => {
    const cfg: MultiConfig = { ...mmMultiLevel(8).config, missProb: 0 };
    const prior = posteriorMulti(cfg, []);
    const p = posteriorMulti(cfg, [[110, null]]);
    // B = 0.5 F + 50 + η: a +10 surprise in A moves the B estimate by ≈ β × shrunk surprise
    const dA = p.mean[0] - prior.mean[0], dB = p.mean[1] - prior.mean[1];
    expect(dA).toBeGreaterThan(0);
    expect(dB / dA).toBeCloseTo(0.5, 6);
    // inverse instrument moves the other way
    const c3 = mmMultiLevel(15).config;
    const q = posteriorMulti(c3, [[110, null, null]]);
    expect(q.mean[2]).toBeLessThan(posteriorMulti(c3, []).mean[2]);
  });

  it('posterior covariance stays symmetric positive and shrinks with information', () => {
    const cfg = mmMultiLevel(18).config;
    const s = play(cfg, 42, (m) => m.map((x) => ({ bid: x - 1, ask: x + 1 })));
    const { cov } = posteriorMulti(cfg, s.signals);
    for (let i = 0; i < cov.length; i++) { expect(cov[i][i]).toBeGreaterThan(0); for (let j = 0; j < cov.length; j++) expect(cov[i][j]).toBeCloseTo(cov[j][i], 9); }
    const P0 = posteriorMulti({ ...cfg, driftSd: 0 }, []).cov;
    const P1 = posteriorMulti({ ...cfg, driftSd: 0 }, s.signals).cov;
    expect(P1[0][0]).toBeLessThan(P0[0][0]);
  });

  it('P&L identity: edge at fill + carry − fees = settlement P&L; limits hold', () => {
    for (let lv = 1; lv <= 20; lv++) for (let seed = 1; seed <= 15; seed++) {
      const cfg = mmMultiLevel(lv).config;
      const rng = new Rng(seed * 13);
      const s = play(cfg, seed * 977 + lv, (m) => m.map((x) => { const h = Math.max(cfg.minSpread, Math.min(cfg.maxSpread, 1 + rng.next() * 2)) / 2; const sk = rng.normal(0, 1); return { bid: x + sk - h, ask: x + sk + h }; }));
      const r = settleMulti(s);
      expect(r.edge + r.carry - r.fees).toBeCloseTo(r.pnl, 6);
      for (const l of s.logs) {
        for (const q of l.invAfter) expect(Math.abs(q)).toBeLessThanOrEqual(cfg.invLimit);
      }
      expect(s.logs.length).toBe(cfg.rounds);
      for (const l of s.logs.slice(1)) expect(l.signals.some((x) => x != null)).toBe(true);
      expect(coachMulti(s).length).toBeGreaterThan(0);
    }
  });

  it('factor-risk limit blocks only exposure-increasing fills', () => {
    const cfg = mmMultiLevel(12).config;
    expect(cfg.riskLimit).toBeLessThan(99);
    let blocked = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = play(cfg, seed, (m) => m.map((x) => ({ bid: x - 3, ask: x - 3 + cfg.minSpread }))); // keep selling → exposure grows
      const r = settleMulti(s);
      blocked += r.nBlockedRisk;
      for (const l of s.logs) expect(Math.abs(exposure(cfg, l.invAfter))).toBeLessThanOrEqual(cfg.riskLimit + 1e-9);
    }
    expect(blocked).toBeGreaterThan(0);
  });

  it('levels: adjacent configs differ, structure changes at 7 and 13, quotes validated', () => {
    for (let lv = 1; lv < 20; lv++) expect(JSON.stringify(mmMultiLevel(lv).config)).not.toBe(JSON.stringify(mmMultiLevel(lv + 1).config));
    expect(mmMultiLevel(6).config.instruments[1].beta).toBe(1);
    expect(mmMultiLevel(7).config.instruments[1].beta).toBe(0.5);
    expect(mmMultiLevel(12).config.instruments.length).toBe(2);
    expect(mmMultiLevel(13).config.instruments.length).toBe(3);
    expect(correlation(mmMultiLevel(13).config, 2)).toBeLessThan(0);
    expect(correlation(mmMultiLevel(20).config, 1)).toBeGreaterThan(correlation(mmMultiLevel(7).config, 1));
    const c = mmMultiLevel(5).config;
    expect(validateMulti(c, [{ bid: 100, ask: 101 }, { bid: 101, ask: 100 }])).toEqual({ inst: 1, err: 'crossed' });
    expect(() => quoteMulti(createMulti(c, 1), [{ bid: 100, ask: 101 }])).toThrow();
  });

  it('quoting at the posterior beats quoting at a stale prior on average', () => {
    let good = 0, bad = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const cfg = mmMultiLevel(10).config;
      good += settleMulti(play(cfg, seed, (m) => m.map((x) => ({ bid: x - 1.2, ask: x + 1.2 })))).pnl;
      const prior = posteriorMulti(cfg, []).mean;
      bad += settleMulti(play(cfg, seed, () => prior.map((x) => ({ bid: x - 1.2, ask: x + 1.2 })))).pnl;
    }
    expect(good).toBeGreaterThan(bad);
  });
});
