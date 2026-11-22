import { DEFAULT_PARAMS, newCard, review, type Grade } from './fsrs';
import { getState, setState, uid, type SrsCard } from './store';
import type { L } from '../i18n/core';

export function addCard(deck: string, front: L | string, back: L | string, source?: string): boolean {
  const s = getState();
  if (source && s.cards.some((c) => c.source === source)) return false;
  const f = typeof front === 'string' ? { en: front, tr: front } : front;
  const b = typeof back === 'string' ? { en: back, tr: back } : back;
  const card: SrsCard = { id: uid(), deck, front: f.en, frontTr: f.tr, back: b.en, backTr: b.tr, source, mem: newCard(), history: [], createdAt: Date.now() };
  setState((st) => void st.cards.push(card));
  return true;
}

export function gradeCard(id: string, grade: Grade, ms: number) {
  const p = getState().settings.requestRetention;
  setState((st) => {
    const c = st.cards.find((x) => x.id === id);
    if (!c) return;
    const { card, log } = review(c.mem, grade, Date.now(), ms, { ...DEFAULT_PARAMS, requestRetention: p });
    c.mem = card;
    c.history.push(log);
  });
}

export function dueCards(now = Date.now()): SrsCard[] {
  return getState()
    .cards.filter((c) => !c.suspended && c.mem.due <= now)
    .sort((a, b) => a.mem.due - b.mem.due);
}
