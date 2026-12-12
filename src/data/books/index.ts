/** The four book academies. Lessons reuse the course player; cards share the memory-card store. */
import type { CLesson, Step } from '../course/probability';
import type { MemCard } from '../course/memory';
import { L } from '../../i18n/core';
import { HORSLEY } from './horsley';
import { SMILE } from './smile';
import { OAKLEY } from './oakley';
import { MAKE_IT_STICK } from './makeitstick';
import type { BookChapter, BookDef, BookId } from './types';

export type { BookDef, BookId, BookChapter } from './types';
export const BOOKS: BookDef[] = [SMILE, HORSLEY, OAKLEY, MAKE_IT_STICK];
export const bookById = (id?: string): BookDef | undefined => BOOKS.find((b) => b.id === id);

/** Turn a chapter into a lesson for the course player: overview → labelled points → question → free recall. */
export function chapterLesson(b: BookDef, c: BookChapter): CLesson {
  const steps: Step[] = [
    { k: 'say', md: L(`#### ${b.title} · ${c.ref.en}\n\n${c.gist.en}`, `#### ${b.title} · ${c.ref.tr}\n\n${c.gist.tr}`) },
    { k: 'claims', md: L('Key points from the chapter', 'Bölümün ana noktaları'), claims: c.claims },
    { k: 'ask', md: c.q.md, choices: c.q.choices, correct: c.q.correct, hint: c.q.hint, why: c.q.why },
    { k: 'recall', md: L('Close your eyes for a moment, then write down everything you remember from this chapter. Compare afterwards.', 'Bir an gözlerini kapat, sonra bu bölümden hatırladığın her şeyi yaz. Sonra karşılaştır.'), keys: c.recall },
  ];
  return { id: c.id, title: c.title, goal: c.gist, steps };
}
export const bookLessons = (b: BookDef): CLesson[] => b.chapters.map((c) => chapterLesson(b, c));

/** All book cards in one deck (they live in the same memCards store as the course cards; ids start with "bk-"). */
export const ALL_BOOK_CARDS: MemCard[] = BOOKS.flatMap((b) => b.cards);

export function chapterTitle(id: string): L {
  for (const b of BOOKS) { const c = b.chapters.find((x) => x.id === id); if (c) return L(`${b.title} · ${c.title.en}`, `${b.title} · ${c.title.tr}`); }
  return L('', '');
}

export interface CoverageRow { ch: BookChapter; lesson: boolean; cards: number; techniques: number; done: boolean }
/** Coverage manifest: every chapter has a lesson; plus how many cards and techniques come from it and whether it is done. */
export function coverage(b: BookDef, course?: Record<string, { done?: boolean }>): { rows: CoverageRow[]; covered: number; total: number } {
  const rows = b.chapters.map((ch) => ({
    ch, lesson: true,
    cards: b.cards.filter((k) => k.lesson === ch.id).length,
    techniques: b.techniques.filter((t) => t.ch === ch.id).length,
    done: !!course?.[ch.id]?.done,
  }));
  const omitted = b.gaps.filter((g) => g.status === 'omitted').length;
  return { rows, covered: rows.length, total: rows.length + omitted };
}

export const BOOK_IDS: BookId[] = BOOKS.map((b) => b.id);
