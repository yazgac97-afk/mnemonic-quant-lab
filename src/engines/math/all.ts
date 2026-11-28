/** Every mental-math generator (v1 + v2 families). Import this, not the individual files. */
import { CATEGORIES, GENERATORS } from './generators';
import { GENERATORS2 } from './generators2';
import type { Generator } from './types';

export { CATEGORIES };
export const MATH_GENERATORS: Generator[] = [...GENERATORS, ...GENERATORS2];
