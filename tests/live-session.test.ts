// @vitest-environment jsdom
// Save-as-you-play (2026-12-13): each answer is in storage at once; leaving keeps an incomplete session; finishing completes it.
import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { useLiveSession, type LiveSession } from '../src/core/liveSession';
import { getState } from '../src/core/store';
import { doneByGame, doneWhere } from '../src/core/doneMarks';

function mount(game: string) {
  let api: LiveSession | null = null;
  const C = () => { api = useLiveSession(() => ({ module: 'lab', game })); return null; };
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  act(() => { root.render(createElement(C)); });
  return { api: () => api!, unmount: () => act(() => root.unmount()) };
}
const item = (ok: boolean) => ({ prompt: 'q', answer: '1', given: ok ? '1' : '2', correct: ok, ms: 10, category: 'x', difficulty: 1 });
const stored = (game: string) => JSON.parse(localStorage.getItem('mql.state.v1') ?? '{}').sessions?.filter((s: { game: string }) => s.game === game) ?? [];

describe('live sessions', () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  it('writes every answer to storage immediately', () => {
    const m = mount('t:a');
    m.api().add(item(true));
    expect(stored('t:a')[0].items.length).toBe(1);
    expect(stored('t:a')[0].status).toBe('active');
    m.api().add(item(false));
    expect(stored('t:a')[0].items.length).toBe(2);
    expect(stored('t:a')[0].score).toBe(50);
    m.unmount();
    expect(stored('t:a')[0].status).toBe('incomplete');
  });
  it('close() completes; the next answer opens a new session', () => {
    const m = mount('t:b');
    m.api().add(item(true)); m.api().close({ status: 'completed' });
    m.api().add(item(true));
    m.unmount();
    const ss = getState().sessions.filter((s) => s.game === 't:b');
    expect(ss.map((s) => s.status)).toEqual(['completed', 'incomplete']);
    const d = doneByGame(getState().sessions).find((x) => x.game === 't:b')!;
    expect(d.completed).toBe(1); expect(d.incomplete).toBe(1);
    expect(doneWhere(getState().sessions, (s) => s.game === 't:b')!.times).toBe(2);
  });
  it('leaving without answering saves nothing', () => {
    const m = mount('t:c'); m.unmount();
    expect(getState().sessions.some((s) => s.game === 't:c')).toBe(false);
  });
});
