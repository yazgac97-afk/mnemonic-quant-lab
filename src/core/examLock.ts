/**
 * Exam lock (Dec 2026): while a test is running, the AI assistant, hints and colour feedback stay closed until the
 * answers are submitted. Screens that run a test call useExamLock(true); the assistant reads useExamLocked().
 */
import { useEffect, useSyncExternalStore } from 'react';

let locks = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function useExamLock(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    locks++; emit();
    return () => { locks = Math.max(0, locks - 1); emit(); };
  }, [on]);
}
export const isExamLocked = () => locks > 0;
export function useExamLocked(): boolean {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => locks > 0, () => false);
}
