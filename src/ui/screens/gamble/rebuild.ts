/** Small shared bits for continuing a gambling session. */
import { genGQ, TOPIC_BY_ID, type GQ, type GTopic } from '../../../engines/gamble/questions';

export const ACCENT = '#e8c46a';
/** Rebuild a saved gambling question from (topic, seed, level). */
export const rebuildGQ = (topic: string, seed: number, level: number): GQ | null => (TOPIC_BY_ID[topic as GTopic] ? genGQ(topic as GTopic, seed, level) : null);
