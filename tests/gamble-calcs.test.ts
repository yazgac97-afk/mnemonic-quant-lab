import { describe, expect, it } from 'vitest';
import { rouletteEV, crapsTable } from '../src/ui/screens/gamble/Calcs';

describe('roulette calculator', () => {
  it('single number on a European wheel: EV = 35/37 − 36/37 = −1/37', () => {
    expect(rouletteEV(37, 1, 35, 'none')).toBeCloseTo(-1 / 37, 12);
    expect(rouletteEV(38, 1, 35, 'none')).toBeCloseTo(-2 / 38, 12);
  });
  it('every standard bet on a wheel has the same edge', () => {
    for (const [k, p] of [[2, 17], [3, 11], [4, 8], [6, 5], [12, 2], [18, 1]]) expect(rouletteEV(37, k, p, 'none')).toBeCloseTo(-1 / 37, 12);
  });
  it('la partage halves the even-money edge; single en prison as stated', () => {
    expect(rouletteEV(37, 18, 1, 'partage')).toBeCloseTo(-1 / 74, 12);
    expect(rouletteEV(37, 18, 1, 'prison')).toBeCloseTo(-19 / 1369, 12);
    expect(rouletteEV(38, 18, 1, 'partage')).toBeCloseTo(-2 / 38, 12); // not applied on the double-zero wheel
  });
});

describe('craps calculator', () => {
  it('Pass wins 244/495; Don’t Pass (bar 12) EV −3/220 per bet and −3/215... per decision', () => {
    const c = crapsTable();
    expect(c.pass.win).toBeCloseTo(244 / 495, 12);
    expect(c.pass.ev).toBeCloseTo(-7 / 495, 12);
    expect(c.comeOut.pointEst).toBeCloseTo(24 / 36, 12);
    expect(c.dontPass.win + c.dontPass.push + c.dontPass.lose).toBeCloseTo(1, 12);
    expect(c.dontPass.evPerBet).toBeCloseTo(-3 / 220, 12);
    expect(c.dontPass.evPerDecision).toBeCloseTo(-3 / 220 / (35 / 36), 12);
  });
});
