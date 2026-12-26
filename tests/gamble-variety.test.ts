// @vitest-environment jsdom
// More varied gambling questions (2026-12-13): extra question types for seeds ≥ V2_SEED, old seeds unchanged,
// both languages agree, the stored answer checks, the texts render, and the planner deals varied questions.
import { describe, it, expect, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { Markdown } from '../src/ui/components/Markdown';
import { setGLang } from '../src/engines/gamble/lang';
import { genGQ, checkGQ, TOPICS, V2_SEED, V3_SEED, variantCount, v2VariantCount, variantOf, type GTopic, type GQ } from '../src/engines/gamble/questions';
import { varietyMaker, pickSeed, shapeOf } from '../src/engines/gamble/plan';
import { planExam } from '../src/ui/screens/gamble/Exam';
import { Rng } from '../src/core/rng';

afterEach(() => setGLang('en'));
const seedFor = (topic: GTopic, v: number, j: number) => V3_SEED + 7 * (variantCount(topic) * j + v) + (j % 7);
const correctOf = (q: GQ) => (q.answer.kind === 'choice' ? q.answer.correct : q.answer.kind === 'num' ? String(q.answer.asPct ? q.answer.value : q.answer.value) : null);

describe('extra gambling question types', () => {
  it('old seeds rebuild exactly as before (variant 0 below V2_SEED)', () => {
    for (const t of TOPICS) for (const s of [1, 7, 123456, 9_999_999, 1_999_999_999]) expect(variantOf(t.id, s)).toBe(0);
  });
  it('seeds from the Dec 2026 range keep their question type after new types were added (26 Dec)', () => {
    // fixed expectations recorded before EXTRA3 existed
    expect(variantOf('dice-sum', V2_SEED + 7 * 5)).toBe(0); // dice-sum had no extra types then
    expect(variantOf('addition', V2_SEED + 7 * 1)).toBe(1);
    expect(variantOf('addition', V2_SEED + 7 * 4)).toBe(1); // (4 % 3)
    expect(variantOf('cards-draw', V2_SEED + 7 * 6)).toBe(2); // (6 % 4)
    expect(variantOf('rl-ha', 3_000_000_000)).toBe(0);
    const vmax = Math.max(...TOPICS.map((t) => v2VariantCount(t.id)));
    expect(V3_SEED).toBeGreaterThan(V2_SEED + 7 * (vmax * 30_000_000 + vmax) + 6); // above every V2 seed ever dealt
  });
  it('every variant of every topic: finite answer that checks, same numbers in EN and TR', () => {
    let variants = 0;
    for (const t of TOPICS) for (let v = 0; v < variantCount(t.id); v++) {
      variants++;
      for (let j = 0; j < 12; j++) {
        const seed = seedFor(t.id, v, j);
        expect(variantOf(t.id, seed)).toBe(v);
        setGLang('en'); const en = genGQ(t.id, seed, 3);
        setGLang('tr'); const tr = genGQ(t.id, seed, 3);
        if (en.answer.kind === 'num') { expect(Number.isFinite(en.answer.value), `${t.id} v${v}`).toBe(true); expect(checkGQ(en, String(en.answer.value)), `${t.id} v${v} checks`).toBe(true); }
        if (en.answer.kind === 'choice') { expect(en.answer.correct).toBeGreaterThanOrEqual(0); expect(checkGQ(en, en.answer.correct)).toBe(true); }
        const ak = (a: GQ['answer']) => JSON.stringify(a, (k, x) => (k === 'choices' || k === 'options' || k === 'labels' ? undefined : x));
        expect(ak(tr.answer), `${t.id} v${v} answer`).toEqual(ak(en.answer));
        const nums = (s: string) => (s.replace(/(\d)[.,](\d{3})(?!\d)/g, '$1$2').match(/\d+(\.\d+)?/g) ?? []).sort();
        expect(nums(tr.prompt), `${t.id} v${v} numbers`).toEqual(nums(en.prompt));
        expect(correctOf(en)).not.toBeNull();
      }
    }
    expect(variants).toBeGreaterThan(TOPICS.length + 40);
  });
  it('a few hand-checked values', () => {
    const find = (t: GTopic, test: (q: GQ) => boolean) => { for (let j = 0; j < 400; j++) for (let v = 1; v < variantCount(t); v++) { const q = genGQ(t, seedFor(t, v, j), 3); if (test(q)) return q; } return null; };
    const field = find('cr-field', (q) => /probability/i.test(q.prompt));
    expect(field && field.answer.kind === 'num' && field.answer.value).toBeCloseTo(16 / 36, 10);
    const ins = find('bj-insurance', (q) => /infinite/i.test(q.prompt));
    expect(ins && ins.answer.kind === 'num' && ins.answer.value).toBeCloseTo(100 / 13, 8);
    const pair = find('pk-start', (q) => /how many hands/i.test(q.prompt));
    expect(pair && pair.answer.kind === 'num' && pair.answer.value).toBeCloseTo(17, 10);
    const set = find('pk-runner', (q) => /set by the river/i.test(q.prompt));
    expect(set && set.answer.kind === 'num' && set.answer.value).toBeCloseTo(1 - (45 * 44) / (47 * 46), 10);
  });
  it('texts of the new types render without KaTeX errors (EN and TR)', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const el = document.createElement('div'); document.body.appendChild(el);
    const root = createRoot(el);
    for (const lang of ['en', 'tr'] as const) {
      setGLang(lang);
      for (const t of TOPICS) for (let v = 1; v < variantCount(t.id); v++) for (let j = 0; j < 3; j++) {
        const q = genGQ(t.id, seedFor(t.id, v, j), 3);
        for (const md of [q.prompt, ...q.solution, q.rationale]) {
          await act(async () => { root.render(createElement(Markdown, { text: md })); });
          expect(el.querySelectorAll('.katex-error').length, `${t.id} v${v}: ${md.slice(0, 60)}`).toBe(0);
        }
      }
    }
  }, 180000);
});

describe('variety planner', () => {
  it('deals every topic once per round and rotates question types', () => {
    const topics = TOPICS.filter((t) => t.group === 'craps').map((t) => t.id);
    const make = varietyMaker(topics, 3, 42);
    const qs = Array.from({ length: topics.length * 3 }, (_, i) => make(i));
    for (let r = 0; r < 3; r++) expect(new Set(qs.slice(r * topics.length, (r + 1) * topics.length).map((q) => q.topic)).size).toBe(topics.length);
    for (let i = 1; i < qs.length; i++) expect(qs[i].topic === qs[i - 1].topic && topics.length > 1).toBe(false);
    // same i → same question
    expect(make(3).id).toBe(qs[3].id);
    // a 7-topic group no longer repeats one topic (the old i*7 bug)
    expect(new Set(qs.map((q) => q.topic)).size).toBe(topics.length);
  });
  it('pickSeed avoids a wording pattern when another exists', () => {
    const rng = new Rng(5), t: GTopic = 'cr-field';
    const first = genGQ(t, pickSeed(t, 0, rng, new Set()), 3);
    const avoid = new Set([shapeOf(first)]);
    const second = genGQ(t, pickSeed(t, 0, rng, avoid), 3);
    expect(shapeOf(second)).not.toBe(shapeOf(first));
  });
  it('tests: fixed 20 questions, no repeated wording pattern where avoidable', () => {
    const topics = TOPICS.filter((t) => t.group === 'prob').map((t) => t.id);
    const items = planExam(topics, 777);
    expect(items.length).toBe(20);
    expect(items.every((x) => x.seed >= V2_SEED)).toBe(true);
    const shapes = items.map((x) => shapeOf(genGQ(x.topic as GTopic, x.seed, x.level)));
    expect(new Set(shapes).size).toBeGreaterThanOrEqual(17);
  });
});

describe('answer text for tiny values (2026-12-19)', () => {
  it('keeps significant digits instead of showing 0', async () => {
    const { gAnswerText } = await import('../src/engines/gamble/questions');
    const q = { answer: { kind: 'num', value: 40 / 2598960, unit: 'p' } } as unknown as GQ;
    expect(gAnswerText(q)).toBe('0.0000154');
    const q2 = { answer: { kind: 'num', value: 0.1389, unit: 'p' } } as unknown as GQ;
    expect(gAnswerText(q2)).toBe('0.1389');
  });
});
