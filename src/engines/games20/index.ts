/** All 20-level games. Registered as generators so questions can be rebuilt from (id, seed, level). */
import { MUL20 } from './mul';
import { PCT20 } from './pct';
import { EST20 } from './est';
import { BIDASK20 } from './bidask';
import { PROB20 } from './prob';
import { FIN20 } from './fin';
import { MM20 } from './curriculum';
import type { Game20 } from './types';

export const GAMES20: Game20[] = [MM20, MUL20, PCT20, EST20, PROB20, FIN20, BIDASK20];
export const GAME20_BY_ID: Record<string, Game20> = Object.fromEntries(GAMES20.map((g) => [g.id, g]));
