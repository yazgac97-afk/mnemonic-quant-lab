import { ALL_KINDS, genTM, mcOptions, checkTM, type Diff } from '../src/engines/arith/qtypes';
import { TM_TESTS, questionAt, answerAt, testFromId, customTest, formatSprint, netScore, bandOf } from '../src/engines/arith/sims';
import { FIRMS, FIRM_TESTS, practiceTest } from '../src/engines/arith/firms';
import { ARITH_TESTS, testQuestion, genArith, parseSpec } from '../src/engines/arith/tests';
import { Rng } from '../src/core/rng';

describe('trading math question bank', () => {
  for (const kind of ALL_KINDS) for (const diff of ['easy', 'medium', 'hard'] as Diff[]) {
    it(`${kind}/${diff}: exact answers, accepted when typed, 4 distinct options`, () => {
      const texts = new Set<string>();
      for (let s = 1; s <= 300; s++) {
        const q = genTM(kind, diff, s * 7919);
        texts.add(q.text);
        expect(Number.isFinite(q.answer.toNumber())).toBe(true);
        expect(q.answer.toNumber()).toBeGreaterThanOrEqual(q.kind === 'missing-digit' ? 0 : 1e-9);
        if (!q.mcOnly) expect(checkTM(q, q.display), `${q.text} = ${q.display}`).toBe(true);
        if (!q.mcOnly) expect(checkTM(q, q.answer.toString())).toBe(true);
        expect(checkTM(q, String(q.answer.toNumber() * 2 + 1))).toBe(false);
        const o = mcOptions(q, s);
        expect(o.length, q.text).toBe(4);
        expect(new Set(o).size).toBe(4);
        expect(o).toContain(q.display);
        if (q.kind === 'estimate') { // the correct option is the closest one
          const v = q.answer.toNumber();
          const best = o.reduce((a, b) => (Math.abs(+b - v) < Math.abs(+a - v) ? b : a));
          expect(best).toBe(q.display);
        }
      }
      const minVar: Partial<Record<string, number>> = { 'frac-dec': 30, powers: 10, sqrt: 15, 'prob-basic': 20, 'missing-digit': 100, compare: 100, ratio: 50 };
      expect(texts.size, 'variety').toBeGreaterThan(minVar[kind] ?? (kind.startsWith('frac') && diff === 'easy' ? 30 : 100));
    });
  }
  it('non-terminating decimals accept 4 dp and the fraction', () => {
    let seen = 0;
    for (let s = 1; s < 400 && seen < 5; s++) {
      const q = genTM('frac-dec', 'hard', s);
      if (q.dp == null) continue;
      seen++;
      expect(checkTM(q, q.answer.toDecimalString(4))).toBe(true);
      expect(checkTM(q, `${q.answer.n}/${q.answer.d}`)).toBe(true);
      expect(checkTM(q, q.answer.toNumber().toFixed(1))).toBe(false);
    }
    expect(seen).toBe(5);
    expect(genTM('frac-dec', 'medium', 1).text).toMatch(/\//);
  });
});

describe('test formats', () => {
  it('every format builds all its questions deterministically', () => {
    const all = [...TM_TESTS, ...FIRM_TESTS, ...FIRMS.flatMap((f) => f.practice.map((p) => practiceTest(f, p)))];
    for (const t of all) {
      const n = t.questions ?? 200;
      for (let i = 0; i < n; i++) {
        const a = questionAt(t, 42, i), b = questionAt(t, 42, i);
        expect(a.text).toBe(b.text);
        expect(a.text.length).toBeGreaterThan(0);
        if (answerAt(t, i) === 'typed') expect(a.mcOnly).toBeFalsy();
        else expect(new Set(mcOptions(a, 42 + i).map(String)).size).toBeGreaterThanOrEqual(3);
        // the stored answer is accepted when typed
        if (answerAt(t, i) === 'typed') expect(checkTM(a, a.display)).toBe(true);
      }
    }
  });
  it('sections follow the reported structure', () => {
    const flow = FIRM_TESTS.find((t) => t.id === 'flow-60in6')!;
    expect(flow.questions).toBe(60); expect(flow.seconds).toBe(360);
    expect(['int-add', 'int-sub', 'int-mul', 'int-div']).toContain(questionAt(flow, 1, 0).kind);
    expect(answerAt(flow, 10)).toBe('typed'); expect(answerAt(flow, 50)).toBe('mc');
    const opt = FIRM_TESTS.find((t) => t.id === 'optiver-80in8')!;
    expect(opt.questions).toBe(80); expect(opt.seconds).toBe(480); expect(opt.answer).toBe('mc'); expect(opt.canSkip).toBe(false);
    expect(netScore(opt, 60, 5, 15)).toBe(50);
    expect(bandOf(opt, 56)?.en).toBe('Strong');
    expect(netScore(FIRM_TESTS.find((t) => t.id === 'optiver-80in8-m1')!, 60, 5, 15)).toBe(55);
    expect(FIRM_TESTS.find((t) => t.id === 'peak6')!.perClock).toEqual({ questions: 8, seconds: 60 });
    const sig = FIRM_TESTS.find((t) => t.id === 'sig-qe')!;
    expect(sig.calculator).toBe(true); expect(questionAt(sig, 3, 0).mq).toBeTruthy();
    expect(new Set(FIRM_TESTS.map((t) => t.id)).size).toBe(FIRM_TESTS.length);
    for (const f of FIRMS) { expect(f.tests.length).toBeGreaterThan(0); expect(f.sources.length).toBeGreaterThan(0); }
    expect(FIRMS.map((f) => f.id)).toEqual(expect.arrayContaining(['optiver', 'flow', 'sig', 'akuna', 'maven', 'alloptions', 'davinci', 'peak6', 'blackedge', 'eclipse']));
  });
  it('ids round-trip (durations, custom, digit formats)', () => {
    expect(testFromId('sprint-classic@60')!.seconds).toBe(60);
    expect(testFromId('flow-60in6@300')!.seconds).toBe(300);
    const p = practiceTest(FIRMS[0], FIRMS[0].practice[0], 90);
    expect(testFromId(p.id)!.kinds).toEqual(p.kinds); expect(testFromId(p.id)!.seconds).toBe(90);
    const c = customTest({ kinds: ['frac-add', 'pct-of'], diff: 'hard', answer: 'mc', seconds: 180, questions: 30, negative: true, auto: false });
    const r = testFromId(c.id)!;
    expect(r.kinds).toEqual(['frac-add', 'pct-of']); expect(r.wrong).toBe(-1); expect(r.questions).toBe(30);
    const f = testFromId(formatSprint(['mul2.2', 'mul3.3'], 60).id)!;
    expect(f.seconds).toBe(60);
    const q = questionAt(f, 5, 3);
    expect(q.spec === 'mul2.2' || q.spec === 'mul3.3').toBe(true);
  });
  it('digit formats have the right operand sizes and exact division', () => {
    for (const t of ARITH_TESTS.filter((x) => !x.classic && x.specs.length === 1)) {
      const sp = t.specs[0];
      for (let i = 0; i < 300; i++) {
        const q = testQuestion(t, 99, i);
        const len = (n: number) => String(n).length;
        expect(len(q.x), `${t.id} ${q.text}`).toBe(sp.a);
        expect(len(q.y), `${t.id} ${q.text}`).toBe(sp.b);
        if (sp.op === 'div') expect(q.x).toBe(q.y * q.answer);
        if (sp.op === 'sub') expect(q.answer).toBeGreaterThan(0);
      }
    }
    expect(genArith(new Rng(1), parseSpec('mul3.3')!).answer).toBeGreaterThan(9999);
  });
});
