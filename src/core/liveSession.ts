/**
 * Save-as-you-play (Dec 2026). A session is opened on the first answer and every answer is written to storage at once,
 * so nothing is lost if the player leaves the screen, switches tab or the app is closed. Leaving without finishing
 * keeps the answers as an "incomplete" session (shown in Results); finishing marks it completed and updates records.
 */
import { useEffect, useRef } from 'react';
import { appendItem, beginSession, endSession, type ItemResult, type SessionRecord } from './store';

type Meta = Omit<SessionRecord, 'id' | 'items' | 'score' | 'durationMs' | 'status' | 'startedAt'>;
type Patch = Partial<Pick<SessionRecord, 'score' | 'levels' | 'extra' | 'hints'>>;

export interface LiveSession {
  /** Save one answer now (opens the session on the first one). */
  add: (item: ItemResult, patch?: Patch) => void;
  /** Close the session as completed (or incomplete); the next add() starts a new one. */
  close: (patch?: Patch & { status?: 'completed' | 'incomplete' }) => void;
  /** Answers saved in the open session. */
  count: () => number;
}

/** Running score as a percentage of correct answers. */
export const pctScore = (items: { correct: boolean }[]) => (items.length ? Math.round((100 * items.filter((x) => x.correct).length) / items.length) : 0);

export function useLiveSession(meta: () => Meta): LiveSession {
  const id = useRef<string | null>(null);
  const items = useRef<ItemResult[]>([]);
  const metaRef = useRef(meta);
  metaRef.current = meta;
  const api = useRef<LiveSession | null>(null);
  if (!api.current) {
    api.current = {
      add: (item, patch) => {
        if (!id.current) { id.current = beginSession({ ...metaRef.current(), startedAt: Date.now() }); items.current = []; }
        const i = items.current.length;
        items.current.push(item);
        appendItem(id.current, item, i, { score: pctScore(items.current), ...patch });
      },
      close: (patch) => {
        if (!id.current) return;
        endSession(id.current, { score: pctScore(items.current), ...patch });
        id.current = null; items.current = [];
      },
      count: () => items.current.length,
    };
  }
  useEffect(() => () => { if (id.current) endSession(id.current, { score: pctScore(items.current), status: 'incomplete' }); id.current = null; }, []);
  return api.current;
}
