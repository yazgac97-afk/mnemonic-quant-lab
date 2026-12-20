// @vitest-environment jsdom
/**
 * Quick presets and continuing a session (Dec 2026 brief §5, §9):
 * a 100-question run closed after 37 answers reopens with the same 37 records, the next planned question and the
 * remaining time; a held Enter / double submit gives one record; the review queue 39 → 10 studied → 29.
 */
import { describe, expect, it, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { PRESETS, hasCarry } from '../src/engines/math/presets';
import { buildQuestion } from '../src/engines/registry';
import { getState, setState } from '../src/core/store';
import { isResumable, progressText, remainingMs, resumableSessions } from '../src/core/resume';
import { QuestionRunner } from '../src/ui/components/QuestionRunner';
import { dueCards, gradeCard } from '../src/core/cards';
import { newCard } from '../src/core/fsrs';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('addition preset', () => {
  it('100 questions: 80 with a carry, 20 without, 11–99, no multiples of 10', () => {
    const plan = PRESETS.find((p) => p.id === 'add100')!.plan(12345);
    expect(plan.length).toBe(100);
    let carry = 0;
    for (const it of plan) {
      const q = buildQuestion(it.gen, it.seed, it.level);
      const [a, b] = q.prompt.en.split(' + ').map(Number);
      for (const x of [a, b]) { expect(x).toBeGreaterThanOrEqual(11); expect(x).toBeLessThanOrEqual(99); expect(x % 10).not.toBe(0); }
      if (hasCarry(a, b)) carry++;
      expect(it.gen === 'pre:add2c').toBe(hasCarry(a, b));
    }
    expect(carry).toBe(80);
  });
});

const setInput = (el: HTMLInputElement, v: string) => {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  set.call(el, v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
};

function mount(props: Parameters<typeof QuestionRunner>[0]) {
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  act(() => { root.render(createElement(QuestionRunner, props)); });
  return { el, unmount: () => act(() => root.unmount()) };
}
const prompt = (el: HTMLElement) => el.querySelector('.stage-screen .prompt')?.textContent ?? '';

describe('continue a 100-question session', () => {
  it('restores 37 records, the next planned question and the remaining time; one record per answer', () => {
    const plan = PRESETS.find((p) => p.id === 'add100')!.plan(777);
    const props = { module: 'math' as const, game: 'preset:add100', mode: 'custom' as const, gens: ['pre:add2c', 'pre:add2n'], replay: plan, questionCount: 100, timeLimitMs: 360_000, autoAccept: true, onExit: () => {} };
    vi.useFakeTimers();
    const a = mount(props);
    const input = () => a.el.querySelector<HTMLInputElement>('input.input.big')!;
    for (let k = 0; k < 37; k++) {
      const q = buildQuestion(plan[k].gen, plan[k].seed, plan[k].level);
      expect(prompt(a.el)).toBe(q.prompt.en);
      const ans = String(q.exact!.toNumber() + (k % 5 === 0 ? 1 : 0)); // every fifth answer wrong
      act(() => { setInput(input(), ans); });
      // a second Enter right after (held key / auto-accept racing Enter) must not add a record
      act(() => { input().form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); input().form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
      // wrong answers show the panel: go on with Enter-equivalent
      act(() => { vi.advanceTimersByTime(2000); }); // brief feedback, then the next question
    }
    a.unmount();
    const rec = getState().sessions.find((s) => s.game === 'preset:add100')!;
    expect(rec.items.length).toBe(37);
    expect(rec.status).toBe('incomplete');
    expect(isResumable(rec)).toBe(true);
    expect(progressText(rec)).toBe('37/100');
    const left = remainingMs(rec)!;
    expect(left).toBe(360_000 - rec.items.reduce((s, i) => s + i.ms, 0));
    expect(resumableSessions(getState().sessions)[0].id).toBe(rec.id);
    // the 38th planned question is the one that was showing
    expect(rec.resume!.pending).toEqual({ gen: plan[37].gen, seed: plan[37].seed, level: plan[37].level });

    const b = mount({ ...props, resume: rec });
    expect(prompt(b.el)).toBe(buildQuestion(plan[37].gen, plan[37].seed, plan[37].level).prompt.en);
    expect(b.el.textContent).toContain('38/100');
    // answer it: the same record grows to 38 and the next planned question (39th) follows
    const q38 = buildQuestion(plan[37].gen, plan[37].seed, plan[37].level);
    act(() => { setInput(b.el.querySelector<HTMLInputElement>('input.input.big')!, String(q38.exact!.toNumber())); });
    const again = getState().sessions.filter((s) => s.game === 'preset:add100');
    expect(again.length).toBe(1);
    expect(again[0].items.length).toBe(38);
    act(() => { vi.advanceTimersByTime(2000); });
    expect(prompt(b.el)).toBe(buildQuestion(plan[38].gen, plan[38].seed, plan[38].level).prompt.en);
    b.unmount();
    vi.useRealTimers();
  });
});

describe('review queue', () => {
  it('39 cards due, 10 studied → 29 remain', () => {
    const now = Date.now();
    setState((s) => {
      s.cards = Array.from({ length: 39 }, (_, i) => ({ id: `c${i}`, deck: 'formulas', front: 'f', back: 'b', mem: { ...newCard(now - 86400000), due: now - 1000 }, history: [], createdAt: now - 86400000 }));
    });
    expect(dueCards(now).length).toBe(39);
    for (const c of dueCards(now).slice(0, 10)) gradeCard(c.id, 3, 2000);
    expect(dueCards(Date.now()).length).toBe(29);
  });
});
