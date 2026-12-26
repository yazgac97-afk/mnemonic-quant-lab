/**
 * The notebook (26 Dec 2026): save an AI answer, a method or anything important to keep; copy any note for
 * OneNote. Notes live in the app state (state.notes), so they are saved and backed up like all progress.
 */
import { setState } from './store';

export type NoteTag = 'method' | 'important';
export interface SavedNote { id: string; t: number; title: string; body: string; tags: string[] }

/** a title from the text: its first heading, else the first line, shortened */
export function noteTitle(body: string, fallback = ''): string {
  const h = body.match(/^\s*#{1,6}\s+(.+)$/m)?.[1] || fallback || body.split('\n').find((l) => l.trim()) || '';
  const clean = h.replace(/[*_`#>$]/g, '').replace(/\s+/g, ' ').trim();
  return clean.length > 90 ? `${clean.slice(0, 87)}…` : clean;
}

export function addNote(body: string, tags: NoteTag[], title?: string, source?: string): string {
  const id = `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  setState((s) => {
    s.notes ??= [];
    s.notes.unshift({ id, t: Date.now(), title: noteTitle(body, title), body, tags: [...tags, ...(source ? [`src:${source}`] : [])] });
  }, { durable: true });
  return id;
}
export function deleteNote(id: string): void {
  setState((s) => { s.notes = (s.notes ?? []).filter((n) => n.id !== id); }, { durable: true });
}
export function setNoteTags(id: string, tags: string[]): void {
  setState((s) => { const n = s.notes?.find((x) => x.id === id); if (n) n.tags = tags; });
}
