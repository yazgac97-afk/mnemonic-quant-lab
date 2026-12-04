/**
 * Timed arithmetic tests: addition, subtraction, multiplication and division by digit format
 * (e.g. 2×1, 2×2, 3×2, 3×3, 3-digit ÷ 1-digit), plus a classic mixed set and custom mixes.
 * Every question has an exact integer answer.
 */
import { Rng } from '../../core/rng';
import { L, Lf, type L as LT } from '../../i18n/core';

export type Op = 'add' | 'sub' | 'mul' | 'div';
/** Operand digit counts. For division a = dividend digits, b = divisor digits (exact quotient ≥ 2). */
export interface OpSpec { op: Op; a: number; b: number }
export interface ArithOptions { allowNegative?: boolean; skipRound?: boolean }
export interface ArithQ { op: Op; spec: string; x: number; y: number; answer: number; text: string }

export const OP_SIGN: Record<Op, string> = { add: '+', sub: '−', mul: '×', div: '÷' };
export const OP_NAME: Record<Op, LT> = { add: L('Addition', 'Toplama'), sub: L('Subtraction', 'Çıkarma'), mul: L('Multiplication', 'Çarpma'), div: L('Division', 'Bölme') };
export const specId = (s: OpSpec) => `${s.op}${s.a}.${s.b}`;
export const specLabel = (s: OpSpec): LT => Lf('{0}-digit {1} {2}-digit', '{0} basamak {1} {2} basamak', s.a, OP_SIGN[s.op], s.b);
export function parseSpec(id: string): OpSpec | null {
  const m = /^(add|sub|mul|div)(\d)\.(\d)$/.exec(id);
  return m ? { op: m[1] as Op, a: +m[2], b: +m[3] } : null;
}

/** n-digit integer; for 1 digit 2–9; with skipRound no multiples of 10 for ≥ 2 digits */
function num(rng: Rng, d: number, skipRound: boolean): number {
  if (d <= 1) return rng.int(2, 9);
  for (;;) { const v = rng.int(10 ** (d - 1), 10 ** d - 1); if (!skipRound || v % 10 !== 0) return v; }
}

export function genArith(rng: Rng, s: OpSpec, o: ArithOptions = {}): ArithQ {
  const skip = o.skipRound !== false;
  let x: number, y: number, answer: number;
  switch (s.op) {
    case 'add': x = num(rng, s.a, skip); y = num(rng, s.b, skip); answer = x + y; break;
    case 'sub': x = num(rng, s.a, skip); y = num(rng, s.b, skip); if (!o.allowNegative && y > x) [x, y] = [y, x]; if (x === y) x += 1; answer = x - y; break;
    case 'mul': x = num(rng, s.a, skip); y = num(rng, s.b, skip); answer = x * y; break;
    case 'div': {
      // dividend with s.a digits, divisor with s.b digits, exact quotient ≥ 2
      for (let k = 0; ; k++) {
        y = num(rng, s.b, skip);
        const lo = Math.max(2, Math.ceil(10 ** (s.a - 1) / y)), hi = Math.floor((10 ** s.a - 1) / y);
        if (hi >= lo) { answer = rng.int(lo, hi); if (skip && answer % 10 === 0 && hi > lo && k < 20) continue; x = answer * y; break; }
        if (k > 50) { y = 2; answer = rng.int(Math.ceil(10 ** (s.a - 1) / 2), Math.floor((10 ** s.a - 1) / 2)); x = answer * y; break; }
      }
      break;
    }
  }
  return { op: s.op, spec: specId(s), x: x!, y: y!, answer: answer!, text: `${x!} ${OP_SIGN[s.op]} ${y!}` };
}

/** Classic mixed set: addition 2–100 + 2–100 (subtraction its inverse), multiplication 2–12 × 2–100 (division its inverse). */
export function genClassic(rng: Rng): ArithQ {
  const op = rng.pick(['add', 'sub', 'mul', 'div'] as const);
  if (op === 'add' || op === 'sub') {
    const a = rng.int(2, 100), b = rng.int(2, 100);
    return op === 'add' ? { op, spec: 'classic-add', x: a, y: b, answer: a + b, text: `${a} + ${b}` } : { op, spec: 'classic-sub', x: a + b, y: a, answer: b, text: `${a + b} − ${a}` };
  }
  const a = rng.int(2, 12), b = rng.int(2, 100);
  return op === 'mul' ? { op, spec: 'classic-mul', x: a, y: b, answer: a * b, text: `${a} × ${b}` } : { op, spec: 'classic-div', x: a * b, y: a, answer: b, text: `${a * b} ÷ ${a}` };
}

export interface ArithTest { id: string; group: Op | 'mixed'; name: LT; specs: OpSpec[]; classic?: boolean }
const T = (op: Op, a: number, b: number): ArithTest => ({ id: specId({ op, a, b }), group: op, name: Lf('{0} {1} {2}', '{0} {1} {2}', a, OP_SIGN[op], b), specs: [{ op, a, b }] });

export const ARITH_TESTS: ArithTest[] = [
  T('add', 1, 1), T('add', 2, 1), T('add', 2, 2), T('add', 3, 2), T('add', 3, 3), T('add', 4, 4),
  T('sub', 2, 1), T('sub', 2, 2), T('sub', 3, 2), T('sub', 3, 3), T('sub', 4, 4),
  T('mul', 1, 1), T('mul', 2, 1), T('mul', 2, 2), T('mul', 3, 1), T('mul', 3, 2), T('mul', 3, 3),
  T('div', 2, 1), T('div', 3, 1), T('div', 3, 2), T('div', 4, 1), T('div', 4, 2),
  { id: 'classic', group: 'mixed', name: L('Classic mix (2–100, ×2–12)', 'Klasik karışık (2–100, ×2–12)'), specs: [], classic: true },
  { id: 'mix-2x2', group: 'mixed', name: L('All four, 2-digit', 'Dört işlem, 2 basamak'), specs: [{ op: 'add', a: 2, b: 2 }, { op: 'sub', a: 2, b: 2 }, { op: 'mul', a: 2, b: 1 }, { op: 'div', a: 3, b: 1 }] },
  { id: 'mix-mul', group: 'mixed', name: L('All multiplications (2×1 … 3×3)', 'Tüm çarpımlar (2×1 … 3×3)'), specs: [{ op: 'mul', a: 2, b: 1 }, { op: 'mul', a: 2, b: 2 }, { op: 'mul', a: 3, b: 2 }, { op: 'mul', a: 3, b: 3 }] },
  { id: 'mix-hard', group: 'mixed', name: L('Hard mix (3-digit)', 'Zor karışık (3 basamak)'), specs: [{ op: 'add', a: 3, b: 3 }, { op: 'sub', a: 3, b: 3 }, { op: 'mul', a: 3, b: 2 }, { op: 'div', a: 4, b: 2 }] },
];

/** A test id is a preset id or "custom:" + spec ids joined by commas. */
export function testById(id: string): ArithTest | null {
  const p = ARITH_TESTS.find((t) => t.id === id);
  if (p) return p;
  if (id.startsWith('custom:')) {
    const specs = id.slice(7).split(',').map(parseSpec).filter((x): x is OpSpec => !!x);
    if (specs.length) return { id, group: 'mixed', name: { en: specs.map((s) => `${s.a}${OP_SIGN[s.op]}${s.b}`).join(' · '), tr: specs.map((s) => `${s.a}${OP_SIGN[s.op]}${s.b}`).join(' · ') }, specs };
  }
  return null;
}

/** Question i of a test: deterministic from the seed. Mixed tests rotate formats at random. */
export function testQuestion(test: ArithTest, seed: number, i: number, o: ArithOptions = {}): ArithQ {
  const rng = new Rng((seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0);
  if (test.classic) return genClassic(rng);
  return genArith(rng, test.specs.length === 1 ? test.specs[0] : rng.pick(test.specs), o);
}

/** Recommended order from easy to hard, used for “next test” suggestions. */
export const LADDER = ['add2.2', 'sub2.2', 'mul2.1', 'div3.1', 'add3.3', 'sub3.3', 'mul2.2', 'mul3.1', 'div3.2', 'mul3.2', 'div4.2', 'mul3.3'];

/** Target scores per minute that count as “solid” before moving on (questions answered correctly per minute). */
export function targetPerMin(id: string): number {
  const t: Record<string, number> = { 'add1.1': 40, 'add2.1': 30, 'add2.2': 25, 'add3.2': 18, 'add3.3': 15, 'add4.4': 9, 'sub2.1': 28, 'sub2.2': 22, 'sub3.2': 16, 'sub3.3': 13, 'sub4.4': 8, 'mul1.1': 40, 'mul2.1': 18, 'mul2.2': 6, 'mul3.1': 12, 'mul3.2': 4, 'mul3.3': 2, 'div2.1': 25, 'div3.1': 15, 'div3.2': 6, 'div4.1': 10, 'div4.2': 4, classic: 30, 'mix-2x2': 15, 'mix-mul': 5, 'mix-hard': 5 };
  return t[id] ?? 10;
}
