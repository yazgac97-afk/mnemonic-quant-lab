import { processCalcTags, verifyExerciseJson, parseExtraction } from '../src/ai/client';

describe('AI numeric safety layer', () => {
  it('evaluates [[calc]] tags with the engine and flags wrong model claims', () => {
    const segs = processCalcTags('Forward = [[calc: 32.5*(1+0.45*90/365)/(1+0.05*90/360)]] and wrong [[calc: 2+2 = 5]].');
    const calcs = segs.filter((s) => s.kind === 'calc');
    expect(calcs).toHaveLength(2);
    expect(calcs[0].value).toBeCloseTo((32.5 * (1 + 0.45 * 90 / 365)) / (1 + 0.05 * 90 / 360), 10);
    expect(calcs[0].mismatch).toBeFalsy();
    expect(calcs[1].value).toBe(4);
    expect(calcs[1].mismatch).toBe(true);
  });
  it('reports unparsable expressions instead of trusting them', () => {
    const [s] = processCalcTags('[[calc: foo(3)]]');
    expect(s.error).toBeTruthy();
  });
  it('verifies AI exercises deterministically and discards unverifiable ones', () => {
    const raw = 'Here: [{"prompt_en":"1.05^10","prompt_tr":"1,05^10","expression":"1.05^10","answer":1.7,"tolerance":0.001},{"prompt_en":"bad","expression":"import os"},{"prompt_en":"ok","expression":"sqrt(2)","answer":1.41421356}]';
    const v = verifyExerciseJson(raw);
    expect(v).toHaveLength(2);
    expect(v[0].answer).toBeCloseTo(1.62889, 4);
    expect(v[0].modelDisagreed).toBe(true);
    expect(v[1].modelDisagreed).toBe(false);
  });
  it('parses note extraction packs', () => {
    const p = parseExtraction('{"lesson_title":"T","lesson_summary":"S","flashcards":[{"front":"a","back":"b"},{"front":"","back":"x"}],"exercises":[{"prompt_en":"e","expression":"2*3","answer":6}]}');
    expect(p.flashcards).toHaveLength(1);
    expect(p.exercises[0].answer).toBe(6);
  });
});
