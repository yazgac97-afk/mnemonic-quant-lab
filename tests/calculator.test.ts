// Calculator engine (27 Dec 2026)
import { describe, it, expect } from 'vitest';
import { calculate, fmt, fmtGrouped, invNorm, normalCdf, binomPdf, binomCdf, poissonPdf, nCr, nPr, factorial, quantile, median, stdev, modes, type CalcEnv } from '../src/core/calc';

const env = (o: Partial<CalcEnv> = {}): CalcEnv => ({ angle: 'deg', ans: 0, vars: {}, ...o });
const c = (s: string, e = env()) => calculate(s, e).value;

describe('calculator parser', () => {
  it('precedence, powers, unary minus', () => {
    expect(c('2+3*4')).toBe(14);
    expect(c('(2+3)*4')).toBe(20);
    expect(c('2^3^2')).toBe(512);
    expect(c('-2^2')).toBe(-4);
    expect(c('2^-1')).toBe(0.5);
    expect(c('10/4')).toBe(2.5);
    expect(c('7 × 6 ÷ 3 − 1')).toBe(13);
  });
  it('implicit multiplication and functions without brackets', () => {
    expect(c('2(3+4)')).toBe(14);
    expect(c('2pi')).toBeCloseTo(2 * Math.PI, 12);
    expect(c('3sqrt(16)')).toBe(12);
    expect(c('sqrt 81')).toBe(9);
    expect(c('√(2)^2')).toBeCloseTo(2, 12);
  });
  it('trig in degrees and radians', () => {
    expect(c('sin(30)')).toBeCloseTo(0.5, 14);
    expect(c('cos(90)')).toBe(0);
    expect(c('sin(180)')).toBe(0);
    expect(c('asin(1)')).toBeCloseTo(90, 12);
    expect(c('sin(pi/2)', env({ angle: 'rad' }))).toBe(1);
    expect(() => c('tan(90)')).toThrow();
  });
  it('logs, roots, factorial, combinatorics', () => {
    expect(c('log(1000)')).toBeCloseTo(3, 14);
    expect(c('log(8,2)')).toBeCloseTo(3, 14);
    expect(c('ln(e^2)')).toBeCloseTo(2, 14);
    expect(c('root(27,3)')).toBeCloseTo(3, 14);
    expect(c('root(-8,3)')).toBeCloseTo(-2, 14);
    expect(c('5!')).toBe(120);
    expect(c('0!')).toBe(1);
    expect(c('nCr(52,5)')).toBe(2598960);
    expect(c('nPr(10,3)')).toBe(720);
    expect(c('gcd(12,18,30)')).toBe(6);
    expect(c('lcm(4,6)')).toBe(12);
    expect(c('mod(-7,3)')).toBe(2);
    expect(c('round(2.71828,2)')).toBe(2.72);
    expect(factorial(0.5)).toBeCloseTo(Math.sqrt(Math.PI) / 2, 12);
  });
  it('percent like a desk calculator', () => {
    expect(c('50%')).toBe(0.5);
    expect(c('200+10%')).toBeCloseTo(220, 12);
    expect(c('200-10%')).toBeCloseTo(180, 12);
    expect(c('200*10%')).toBeCloseTo(20, 12);
  });
  it('ans and variables', () => {
    const e = env({ ans: 7 });
    expect(c('ans*2', e)).toBe(14);
    const r = calculate('x = 3^2', e);
    expect(r).toEqual({ value: 9, assigned: 'x' });
    e.vars.x = r.value;
    expect(c('2x+1', e)).toBe(19);
    expect(() => calculate('pi = 3', e)).toThrow();
  });
  it('clear errors', () => {
    expect(() => c('1/0')).toThrow(/zero/);
    expect(() => c('sqrt(-1)')).toThrow();
    expect(() => c('2+')).toThrow();
    expect(() => c('foo+1')).toThrow(/unknown/);
    expect(() => c('nCr(5)')).toThrow();
    expect(c('(2+3')).toBe(5); // a missing final ) is tolerated
  });
});

describe('statistics and distributions', () => {
  it('list statistics', () => {
    const xs = [2, 4, 4, 4, 5, 5, 7, 9];
    expect(c('mean(2,4,4,4,5,5,7,9)')).toBe(5);
    expect(stdev(xs, true)).toBe(2);
    expect(stdev(xs)).toBeCloseTo(2.138089935, 8);
    expect(median([3, 1, 2, 10])).toBe(2.5);
    expect(quantile([1, 2, 3, 4], 0.25)).toBe(1.75);
    expect(modes(xs)).toEqual([4]);
    expect(modes([1, 2, 3])).toEqual([]);
  });
  it('binomial and Poisson', () => {
    expect(binomPdf(10, 0.5, 5)).toBeCloseTo(252 / 1024, 14);
    expect(binomCdf(10, 0.5, 10)).toBe(1);
    expect(binomCdf(3, 0.5, 1)).toBeCloseTo(0.5, 14);
    expect(poissonPdf(2, 0)).toBeCloseTo(Math.exp(-2), 14);
    expect(nCr(5, 6)).toBe(0);
    expect(nPr(5, 5)).toBe(120);
  });
  it('normal and inverse normal', () => {
    expect(normalCdf(1.96)).toBeCloseTo(0.9750021048517795, 12);
    expect(invNorm(0.975)).toBeCloseTo(1.959963984540054, 9);
    expect(invNorm(0.5)).toBeCloseTo(0, 12);
    expect(invNorm(0.001)).toBeCloseTo(-3.090232306167813, 8);
    expect(invNorm(0.95, 100, 15)).toBeCloseTo(100 + 15 * 1.6448536269514722, 8);
    for (const p of [0.01, 0.2, 0.7, 0.99]) expect(normalCdf(invNorm(p))).toBeCloseTo(p, 12);
  });
});

describe('display', () => {
  it('formats without float noise', () => {
    expect(fmt(0.1 + 0.2)).toBe('0.3');
    expect(fmt(1 / 3)).toBe('0.333333333333');
    expect(fmt(2 ** 60)).toBe('1.15292150461e18');
    expect(fmtGrouped(1234567.5)).toBe('1,234,567.5');
    expect(fmt(-0.000000000123)).toMatch(/^-1\.23e-10$/);
  });
});

describe('E key / exponent', () => {
  it('2E3 is scientific notation, e alone is Euler', () => {
    expect(calculate('2E3', { angle: 'deg', ans: 0, vars: {} }).value).toBe(2000);
    expect(calculate('e', { angle: 'deg', ans: 0, vars: {} }).value).toBeCloseTo(Math.E, 14);
  });
});
