/**
 * Continue where you stopped (Dec 2026). A session saved with resume data and left unfinished can be reopened from
 * Home, Today or Results: same runner, same settings, the answers kept, the question that was on screen, and — for
 * timed sessions — the time that was left. Only sessions from the last 7 days with something left to do qualify.
 */
import { useSyncExternalStore } from 'react';
import type { SessionRecord } from './store';

const WEEK = 7 * 86400000;

export function remainingMs(s: SessionRecord): number | null {
  const lim = s.resume?.timeLimitMs;
  if (lim == null) return null;
  return Math.max(0, lim - s.items.reduce((a, i) => a + (i.ms || 0), 0));
}

export function isResumable(s: SessionRecord, now = Date.now()): boolean {
  if (!s.resume || (s.status ?? 'completed') === 'completed' || !s.items.length) return false;
  if (now - (s.startedAt + s.durationMs) > WEEK) return false;
  const c = s.resume.count;
  if (c != null && s.items.length >= c) return false;
  const r = remainingMs(s);
  if (r != null && r < 3000) return false;
  return true;
}

/** Unfinished sessions, most recently used first. */
export function resumableSessions(sessions: SessionRecord[], now = Date.now()): SessionRecord[] {
  return sessions.filter((s) => isResumable(s, now)).sort((a, b) => b.startedAt + b.durationMs - (a.startedAt + a.durationMs));
}

/** "12/50" or "12 answers" */
export const progressText = (s: SessionRecord) => (s.resume?.count ? `${s.items.length}/${s.resume.count}` : `${s.items.length}`);

// ---- request channel: any screen can ask the app shell to reopen a session
let target: string | null = null;
const subs = new Set<() => void>();
export function requestResume(id: string | null): void { target = id; subs.forEach((f) => f()); }
export function useResumeRequest(): string | null {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => target, () => target);
}
