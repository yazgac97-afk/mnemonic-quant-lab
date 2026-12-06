import type { OverbyNote } from './types';
import { OVERBY_1 } from './overby1';
import { OVERBY_2 } from './overby2';
import { OVERBY_3 } from './overby3';
import { OVERBY_4 } from './overby4';
import { OVERBY_5 } from './overby5';
import { OVERBY_6 } from './overby6';
export { OVERBY_FRONT } from './overbyFront';
export { OVERBY_BACK } from './overbyBack';

export const OVERBY_NOTES: Record<string, OverbyNote> = { ...OVERBY_1, ...OVERBY_2, ...OVERBY_3, ...OVERBY_4, ...OVERBY_5, ...OVERBY_6 };
