import { describe, expect, it } from 'vitest';
import { BOOKS, bookLessons, coverage, ALL_BOOK_CARDS, chapterTitle } from '../src/data/books';
import { COMPARE } from '../src/data/books/compare';
import { SHAKESPEARE, DICKENS } from '../src/data/books/smile';
import { routeQuestion } from '../src/data/books/route';
import { CARDS } from '../src/data/course/memory';
import { COURSES } from '../src/data/course';

const nonEmpty = (l: { en: string; tr: string }) => l.en.trim().length > 0 && l.tr.trim().length > 0;

describe('book academies — data integrity', () => {
  it('has the four books with unique chapter, card and technique ids', () => {
    expect(BOOKS.map((b) => b.id).sort()).toEqual(['horsley', 'mis', 'oakley', 'smile']);
    const ids = BOOKS.flatMap((b) => [...b.chapters.map((c) => c.id), ...b.techniques.map((t) => t.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    const cardIds = ALL_BOOK_CARDS.map((c) => c.id);
    expect(new Set(cardIds).size).toBe(cardIds.length);
    // book cards share the memCards store with the course cards: ids must not collide
    for (const c of CARDS) expect(cardIds).not.toContain(c.id);
    for (const id of cardIds) expect(id.startsWith('bk-')).toBe(true);
    // chapter ids must not collide with course lesson ids (both live in AppState.course)
    const courseIds = COURSES.flatMap((c) => c.lessons.map((l) => l.id));
    for (const b of BOOKS) for (const c of b.chapters) expect(courseIds).not.toContain(c.id);
  });

  it('every chapter is complete and bilingual', () => {
    for (const b of BOOKS) for (const c of b.chapters) {
      expect(nonEmpty(c.title) && nonEmpty(c.gist) && nonEmpty(c.ref)).toBe(true);
      expect(c.claims.length).toBeGreaterThanOrEqual(3);
      for (const cl of c.claims) { expect(['a', 'r', 'n']).toContain(cl.k); expect(nonEmpty(cl.md)).toBe(true); }
      expect(c.q.choices.length).toBeGreaterThanOrEqual(2);
      expect(c.q.correct).toBeGreaterThanOrEqual(0);
      expect(c.q.correct).toBeLessThan(c.q.choices.length);
      for (const ch of c.q.choices) expect(nonEmpty(ch)).toBe(true);
      expect(nonEmpty(c.q.hint) && nonEmpty(c.q.why) && nonEmpty(c.q.md)).toBe(true);
      expect(c.recall.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('cards and techniques point to real chapters', () => {
    for (const b of BOOKS) {
      const ch = new Set(b.chapters.map((c) => c.id));
      for (const k of b.cards) { expect(ch.has(k.lesson)).toBe(true); expect(nonEmpty(k.front) && nonEmpty(k.back)).toBe(true); }
      for (const t of b.techniques) { expect(ch.has(t.ch)).toBe(true); expect(t.steps.length).toBeGreaterThanOrEqual(2); }
      expect(b.cards.length).toBeGreaterThanOrEqual(5);
      expect(b.techniques.length).toBeGreaterThanOrEqual(3);
    }
    expect(chapterTitle('mis-03').en).toContain('Make It Stick');
  });

  it('builds a four-step lesson per chapter: overview, labelled points, question, free recall', () => {
    for (const b of BOOKS) {
      const ls = bookLessons(b);
      expect(ls.length).toBe(b.chapters.length);
      for (const l of ls) expect(l.steps.map((s) => s.k)).toEqual(['say', 'claims', 'ask', 'recall']);
    }
  });

  it('chapter counts match the books read', () => {
    const n = Object.fromEntries(BOOKS.map((b) => [b.id, b.chapters.length]));
    expect(n.horsley).toBe(16); // Ch 1–16
    expect(n.oakley).toBe(18); // front matter + Ch 1 merged, Ch 2–18
    expect(n.mis).toBe(10); // Preface + Ch 1–7, Ch 8 in three parts
    expect(n.smile).toBe(8);
  });

  it('coverage lists every chapter and counts omitted parts in the total', () => {
    for (const b of BOOKS) {
      const c = coverage(b, { [b.chapters[0].id]: { done: true } });
      expect(c.rows.length).toBe(b.chapters.length);
      expect(c.rows[0].done).toBe(true);
      expect(c.total).toBe(b.chapters.length + b.gaps.filter((g) => g.status === 'omitted').length);
    }
  });

  it('comparison topics reference real books and chapters', () => {
    expect(COMPARE.length).toBeGreaterThanOrEqual(12);
    expect(COMPARE.some((c) => c.relation === 'conflict')).toBe(true);
    for (const t of COMPARE) {
      expect(t.positions.length).toBeGreaterThanOrEqual(2);
      for (const p of t.positions) {
        const b = BOOKS.find((x) => x.id === p.book)!;
        expect(b.chapters.some((c) => c.id === p.ch)).toBe(true);
      }
    }
  });
});

describe('Smile routes', () => {
  it('has 37 plays and 20 novels in the book’s order', () => {
    expect(SHAKESPEARE.length).toBe(37);
    expect(new Set(SHAKESPEARE.map((s) => s.item)).size).toBe(37);
    expect(SHAKESPEARE[0].item).toBe('The Two Gentlemen of Verona');
    expect(SHAKESPEARE[13].item).toBe('The Merchant of Venice'); // the book's "14th play"
    expect(SHAKESPEARE[36].item).toBe('Henry VIII');
    expect(DICKENS.length).toBe(20);
    expect(DICKENS[10].item).toBe('Dombey and Son'); // the book's "11th novel"
    expect(DICKENS[19].item).toBe('The Mystery of Edwin Drood');
  });

  it('book answers: after Titus Andronicus → Richard III; after Barnaby Rudge → A Christmas Carol', () => {
    const after = (l: typeof SHAKESPEARE, x: string) => l[l.findIndex((s) => s.item === x) + 1].item;
    expect(after(SHAKESPEARE, 'Titus Andronicus')).toBe('Richard III');
    expect(after(SHAKESPEARE, 'Romeo and Juliet')).toBe('A Midsummer Night’s Dream');
    expect(after(DICKENS, 'Barnaby Rudge')).toBe('A Christmas Carol');
  });

  it('generated position questions are deterministic and correct', () => {
    for (let seed = 1; seed < 400; seed++) {
      const q = routeQuestion(SHAKESPEARE, seed);
      expect(routeQuestion(SHAKESPEARE, seed)).toEqual(q);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      const ans = q.choices[q.answer];
      const pos = (x: string) => SHAKESPEARE.findIndex((s) => s.item === x);
      if (q.kind === 'first') expect(pos(ans)).toBe(Math.min(pos(q.choices[0]), pos(q.choices[1])));
      if (q.kind === 'nth') expect(q.prompt.en).toContain(`number ${pos(ans) + 1}`);
      if (q.kind === 'after') expect(q.prompt.en).toContain(SHAKESPEARE[pos(ans) - 1].item);
      if (q.kind === 'before') expect(q.prompt.en).toContain(SHAKESPEARE[pos(ans) + 1].item);
    }
  });
});
