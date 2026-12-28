/**
 * The gambling topic library in reading order (Bollman overviews with their section-by-section variations, then
 * Dittmar) and the game each lesson belongs to. Shared by the library screen and the course catalog.
 */
import { BOLLMAN, type GLesson } from './bollman';
import { BOLLMAN_VAR } from './bollmanVar';
import { DITTMAR } from './dittmar';
import type { GGroup } from '../../../engines/gamble/questions';

const secNo = (l: GLesson) => { const m = /^(\d+)\.(\d+)/.exec(l.title); return m ? +m[1] * 100 + +m[2] : 1e9; };
export const LIBRARY: GLesson[] = [...[...BOLLMAN.flatMap((l) => [l, ...BOLLMAN_VAR.filter((v) => v.after === l.id)])].sort((a, b) => secNo(a) - secNo(b)), ...DITTMAR];
export const LESSON_GAME = (l: GLesson): GGroup => (/probability/.test(l.group) ? 'prob' : /roulette/.test(l.group) ? 'roulette' : /craps/.test(l.group) ? 'craps' : /baccarat/.test(l.group) ? 'baccarat' : /blackjack/.test(l.group) ? 'blackjack' : l.id === 'd4' ? 'omaha' : 'holdem');

/** display numbers without repeats: a second "2.3" in the same list becomes "2.3b" (27/28 Dec 2026) */
export function uniqueNumbers(titles: string[]): string[] {
  const seen = new Map<string, number>();
  return titles.map((title) => {
    const m = /^([\d.–]+|\d+ ·)/.exec(title);
    let num = m ? m[1].replace(' ·', '') : '•';
    if (num.length > 4) num = num.split('–')[0];
    if (num === '•') return num;
    const k = seen.get(num) ?? 0;
    seen.set(num, k + 1);
    return k ? `${num}${String.fromCharCode(97 + k)}` : num;
  });
}
