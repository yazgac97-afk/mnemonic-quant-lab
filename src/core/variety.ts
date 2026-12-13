/** Recently shown questions on this device (Dec 2026), so drills avoid showing the same question again soon. Not part of the app state or backups. */
const KEY = 'mql.recentPrompts.v1';
const MAX = 500;
let list: string[] | null = null;
const load = (): string[] => { if (list) return list; try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); list = Array.isArray(v) ? v : []; } catch { list = []; } return list; };
export const seenRecently = (sig: string): boolean => load().includes(sig);
export function remember(sig: string): void {
  const l = load(); l.push(sig); if (l.length > MAX) l.splice(0, l.length - MAX);
  try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* storage unavailable */ }
}
