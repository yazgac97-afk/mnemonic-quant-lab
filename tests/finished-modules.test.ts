// Finished modules (27 Dec 2026): built from progress already saved, so earlier completions show up too.
import { describe, it, expect } from 'vitest';
import { defaultState } from '../src/core/store';
import { finishedModules } from '../src/core/completed';
import { moduleMaterial } from '../src/ui/components/ModuleSummary';
import { COURSES } from '../src/data/course';
import { LESSONS } from '../src/data/lessons';

const sess = (game: string, status: 'completed' | 'abandoned', at = 1000) => ({ id: game + at, module: 'lab' as const, game, startedAt: at, durationMs: 5, items: [{ prompt: 'p', answer: '1', given: '1', correct: true, ms: 1, category: 'x', difficulty: 1 }], score: 1, status });

describe('finished modules', () => {
  it('lists done course lessons, studied Academy lessons, completed drill topics and marked pages', () => {
    const s = defaultState();
    const l = COURSES[0].lessons[0];
    s.course = { [l.id]: { step: 5, done: true, right: 3, asked: 3, t: 50 }, [COURSES[0].lessons[1].id]: { step: 1, right: 0, asked: 0 } };
    s.lessonsDone = [LESSONS[0].id];
    s.sessions.push(sess('gamble:topic:ev', 'completed', 2000) as never, sess('gamble:topic:outs', 'abandoned') as never);
    s.pagesDone = { 'vault:fx': { t: 3000, en: 'FX', tr: 'Döviz', route: 'vault', sub: 'fx' } };
    const keys = finishedModules(s, false).map((m) => m.key);
    expect(keys).toContain(`course:${l.id}`);
    expect(keys).not.toContain(`course:${COURSES[0].lessons[1].id}`);
    expect(keys).toContain(`academy:${LESSONS[0].id}`);
    expect(keys).toContain('topic:ev');
    expect(keys).not.toContain('topic:outs');
    expect(keys).toContain('page:vault:fx');
    expect(keys[0]).toBe('page:vault:fx'); // newest first
  });
  it('gambling app leaves out the memory Academy', () => {
    const s = defaultState(); s.lessonsDone = [LESSONS[0].id];
    expect(finishedModules(s, true).length).toBe(0);
  });
  it('summary material comes from the module itself', () => {
    const l = COURSES[1].lessons[0];
    expect(moduleMaterial(`course:${l.id}`, 'tr')).toContain(l.title.tr);
    expect(moduleMaterial(`academy:${LESSONS[0].id}`, 'en')).toContain(LESSONS[0].title.en);
    expect(moduleMaterial('topic:ev', 'en').length).toBeGreaterThan(100);
    expect(moduleMaterial('page:x', 'en')).toBe('');
  });
});
