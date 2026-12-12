import { describe, it, expect } from 'vitest';
import { mergeStates } from '../src/core/sync';
import { defaultState } from '../src/core/store';

describe('merge keeps learning progress (2026-12-12)', () => {
  it('unions course, memory cards, own cards and test history; further-along side wins', () => {
    const a = defaultState();
    const b = defaultState();
    a.course = { l1: { step: 2, right: 1, asked: 1 }, l2: { step: 5, done: true, right: 3, asked: 3 } };
    b.course = { l1: { step: 4, right: 2, asked: 2 }, l3: { step: 1, right: 0, asked: 0 } };
    a.memCards = { c1: { box: 1, due: 10, reps: 1 } };
    b.memCards = { c1: { box: 2, due: 20, reps: 3 }, c2: { box: 0, due: 5, reps: 1 } };
    b.userCards = [{ id: 'uc-x', front: 'f', back: 'b', lesson: 'gamble', createdAt: 1 }];
    b.gexam = { history: [{ id: 'e1', title: 'T', kind: 'final', items: [], answers: [], startedAt: 1, correct: [], endedAt: 2 }] };
    const m = mergeStates(a, b).state;
    expect(m.course!.l1.step).toBe(4);
    expect(m.course!.l2.done).toBe(true);
    expect(m.course!.l3).toBeDefined();
    expect(m.memCards!.c1.reps).toBe(3);
    expect(m.memCards!.c2).toBeDefined();
    expect(m.userCards!.map((c) => c.id)).toEqual(['uc-x']);
    expect(m.gexam!.history.length).toBe(1);
  });
});
