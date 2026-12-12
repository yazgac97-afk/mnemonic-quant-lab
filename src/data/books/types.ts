/**
 * Book academies: one academy per book the user supplied. Every chapter of the book becomes a lesson
 * (built from the chapter's own text, paraphrased — no long quotes), every technique gets a how-to card,
 * and a spaced-repetition deck covers the points worth keeping.
 *
 * Every point carries a source label so the learner can tell them apart:
 *  - 'a' author — the author's claim, method or experience (not independently checked here);
 *  - 'r' research — a finding the book presents as research and cites (in its text or notes);
 *  - 'n' note — our supplementary note: a caveat, a correction, or where another of the four books disagrees.
 */
import { L } from '../../i18n/core';
import type { Claim, ClaimKind } from '../course/claims';
import type { MemCard } from '../course/memory';

export type { Claim, ClaimKind };
export type BookId = 'horsley' | 'smile' | 'oakley' | 'mis';

export interface BookQuestion { md: L; choices: L[]; correct: number; hint: L; why: L }

export interface BookChapter {
  /** unique across all books, e.g. "hor-05" */
  id: string;
  /** chapter reference as printed in the book (EPUBs have no stable page numbers) */
  ref: L;
  title: L;
  /** one or two sentences: what the chapter is about */
  gist: L;
  claims: Claim[];
  q: BookQuestion;
  /** key points to compare a free recall against */
  recall: L[];
}

export interface Technique {
  id: string;
  name: L;
  /** chapter id the technique comes from */
  ch: string;
  kind: ClaimKind;
  steps: L[];
  example?: L;
}

export interface CoverageGap {
  ref: L;
  status: 'omitted' | 'partial';
  why: L;
}

export interface BookDef {
  id: BookId;
  title: string;
  author: string;
  year: number;
  short: L;
  blurb: L;
  chapters: BookChapter[];
  techniques: Technique[];
  cards: MemCard[];
  /** what was not turned into app content, and why */
  gaps: CoverageGap[];
  /** date the book was read in full from its own text */
  readOn: string;
}

// ---------------------------------------------------------------- compact authoring helpers
type P = [string, string];
export const cl = (k: ClaimKind, en: string, tr: string): Claim => ({ k, md: L(en, tr) });
export const ql = (md: P, choices: P[], correct: number, hint: P, why: P): BookQuestion => ({
  md: L(md[0], md[1]), choices: choices.map((c) => L(c[0], c[1])), correct, hint: L(hint[0], hint[1]), why: L(why[0], why[1]),
});
export const chap = (id: string, ref: P, title: P, gist: P, claims: Claim[], q: BookQuestion, recall: P[]): BookChapter => ({
  id, ref: L(ref[0], ref[1]), title: L(title[0], title[1]), gist: L(gist[0], gist[1]), claims, q, recall: recall.map((r) => L(r[0], r[1])),
});
export const tech = (id: string, ch: string, kind: ClaimKind, name: P, steps: P[], example?: P): Technique => ({
  id, ch, kind, name: L(name[0], name[1]), steps: steps.map((s) => L(s[0], s[1])), example: example ? L(example[0], example[1]) : undefined,
});
export const card = (id: string, ch: string, front: P, back: P): MemCard => ({ id, lesson: ch, front: L(front[0], front[1]), back: L(back[0], back[1]) });
export const gap = (ref: P, status: CoverageGap['status'], why: P): CoverageGap => ({ ref: L(ref[0], ref[1]), status, why: L(why[0], why[1]) });
