import { describe, it, expect } from 'vitest';
import { BOLLMAN } from '../src/data/books/gambling/bollman';
import { BOLLMAN_VAR } from '../src/data/books/gambling/bollmanVar';
import { DITTMAR } from '../src/data/books/gambling/dittmar';
import { LESSON_TR, GROUP_TR, localLesson } from '../src/data/books/gambling/tr';

const ALL = [...BOLLMAN, ...BOLLMAN_VAR, ...DITTMAR];
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

describe('Turkish gambling lessons (2026-12-12)', () => {
  it('cover all 34 lessons and every group name', () => {
    expect(ALL.length).toBe(34);
    for (const l of ALL) expect(LESSON_TR[l.id], l.id).toBeDefined();
    for (const l of ALL) expect(GROUP_TR[l.group], l.group).toBeDefined();
    expect(Object.keys(LESSON_TR).sort()).toEqual(ALL.map((l) => l.id).sort());
  });
  it('keep the structure of each English lesson (formulas, tables, headings, list items)', () => {
    for (const l of ALL) {
      const tr = LESSON_TR[l.id].md;
      expect(count(tr, /\$\$/g), `${l.id} display math`).toBe(count(l.md, /\$\$/g));
      expect(count(tr, /\$/g), `${l.id} inline math`).toBe(count(l.md, /\$/g));
      expect(count(tr, /^\|/gm), `${l.id} table rows`).toBe(count(l.md, /^\|/gm));
      expect(count(tr, /^#{2,3} /gm), `${l.id} headings`).toBe(count(l.md, /^#{2,3} /gm));
      expect(count(tr, /^\s*(- |\d+\. )/gm), `${l.id} list items`).toBe(count(l.md, /^\s*(- |\d+\. )/gm));
    }
  });
  it('keeps the section number at the start of each title', () => {
    for (const l of ALL) expect(LESSON_TR[l.id].title.split(' ')[0]).toBe(l.title.split(' ')[0]);
  });
  it('switches only in Turkish', () => {
    const l = BOLLMAN[0];
    expect(localLesson(l, 'en')).toBe(l);
    expect(localLesson(l, 'tr').md).toBe(LESSON_TR[l.id].md);
    expect(localLesson(l, 'tr').id).toBe(l.id);
  });
});
