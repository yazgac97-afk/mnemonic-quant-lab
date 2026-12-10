/** The step-by-step courses shown on the Course screen (route `basics`; `basics/combi` opens the second). */
import { L } from '../../i18n/core';
import { COURSE, type CLesson } from './probability';
import { COMBI } from './combinatorics';

export interface CourseDef { id: 'prob' | 'combi'; title: L; blurb: L; lessons: CLesson[] }
export const COURSES: CourseDef[] = [
  { id: 'prob', title: L('Probability from scratch', 'Sıfırdan Olasılık'), blurb: L('14 short lessons. One idea per screen, then one easy question. No prior maths needed beyond fractions.', '14 kısa ders. Her ekranda tek fikir, ardından tek kolay soru. Kesirlerden fazlasını bilmen gerekmiyor.'), lessons: COURSE },
  { id: 'combi', title: L('Combinatorics for gambling', 'Kumar için kombinatorik'), blurb: L('12 lessons: the counting tools (multiplication rule, permutations, combinations, hypergeometric, binomial, complements) and how each one solves real casino and poker questions.', '12 ders: sayma araçları (çarpma kuralı, permütasyon, kombinasyon, hipergeometrik, binom, tümleyen) ve her birinin gerçek kumarhane ve poker sorularını nasıl çözdüğü.'), lessons: COMBI },
];
export const courseById = (id?: string) => COURSES.find((c) => c.id === id) ?? COURSES[0];
