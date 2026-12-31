/**
 * Topic keys shared by Today's training and the Mastery map.
 * - gambling question topics: "gamble:<topic>" (the gen the runner records)
 * - gambling trainers: "trainer:bj-hard" … (the category the trainers record)
 * - main-app drills: the generator id (ANY_GEN)
 */
import { L } from '../../../i18n/core';
import type { SessionRecord } from '../../../core/store';
import { answersFrom, type Answer } from '../../../core/daily';
import { TOPICS, TOPIC_BY_ID, GROUP_NAME, type GGroup, type GTopic } from '../../../engines/gamble/questions';
import { ANY_GEN } from '../../../engines/registry';
import { IS_GAMBLE_APP } from '../../../appKind';

export const TRAINERS: Record<string, L> = {
  'trainer:bj-hard': L('Blackjack — hard hands', 'Blackjack — sert eller'),
  'trainer:bj-soft': L('Blackjack — soft hands', 'Blackjack — yumuşak eller'),
  'trainer:bj-pair': L('Blackjack — pairs', 'Blackjack — çiftler'),
  'trainer:poker-outs': L('Poker — counting outs', 'Poker — out sayma'),
  'trainer:poker-river': L('Poker — hit by the river', 'Poker — river’a kadar tutma'),
  'trainer:poker-call': L('Poker — call or fold', 'Poker — call ya da fold'),
};

export const CAT_NAMES: Record<string, L> = {
  arithmetic: L('Arithmetic', 'Aritmetik'), shortcuts: L('Shortcuts', 'Kısayollar'), percent: L('Percent', 'Yüzde'), fractions: L('Fractions', 'Kesirler'),
  advanced: L('Advanced', 'İleri'), financial: L('Financial', 'Finansal'), probability: L('Probability', 'Olasılık'), sequences: L('Sequences', 'Diziler'),
};

const GKEY = (t: GTopic) => `gamble:${t}`;
export const isGambleKey = (k: string) => k.startsWith('gamble:') && !!TOPIC_BY_ID[k.slice(7) as GTopic];

/** Every answer from the history, keyed as above. The gambling app only uses gambling keys. */
export function allAnswers(sessions: SessionRecord[]): Answer[] {
  return answersFrom(sessions, (gen, category) => {
    if (category.startsWith('trainer:') && TRAINERS[category]) return category;
    if (gen && isGambleKey(gen)) return gen;
    if (!IS_GAMBLE_APP && gen && ANY_GEN[gen]) return gen;
    return null;
  });
}

export function topicName(k: string, lang: 'en' | 'tr'): string {
  if (TRAINERS[k]) return TRAINERS[k][lang];
  if (isGambleKey(k)) { const d = TOPIC_BY_ID[k.slice(7) as GTopic]; return lang === 'tr' ? d.tr : d.en; }
  const g = ANY_GEN[k];
  return g ? g.name[lang] : k;
}

export interface TopicGroup { id: string; name: L; keys: string[] }
const GAMBLE_ORDER: GGroup[] = ['arith', 'prob', 'combi', 'betting', 'roulette', 'craps', 'baccarat', 'blackjack', 'holdem', 'omaha'];

/** Gambling topic groups (always shown in full), then the trainers. */
export function gambleGroups(): TopicGroup[] {
  return [
    ...GAMBLE_ORDER.map((g) => ({ id: `g:${g}`, name: L(GROUP_NAME[g][0], GROUP_NAME[g][1]), keys: TOPICS.filter((x) => x.group === g).map((x) => GKEY(x.id)) })),
    { id: 'trainers', name: L('Trainers', 'Simülatörler'), keys: Object.keys(TRAINERS) },
  ];
}

/** Main-app drill groups by category (only drills of that category, practised or not). */
export function drillGroups(): TopicGroup[] {
  const by = new Map<string, string[]>();
  for (const g of Object.values(ANY_GEN)) {
    if (g.id.startsWith('g20:') || !CAT_NAMES[g.category]) continue;
    by.set(g.category, [...(by.get(g.category) ?? []), g.id]);
  }
  return Object.keys(CAT_NAMES).filter((c) => by.has(c)).map((c) => ({ id: `c:${c}`, name: CAT_NAMES[c], keys: by.get(c)! }));
}

/** Gambling candidates for "fresh" topics: lessons' practice topics first (course order), then the rest. */
export const GAMBLE_CANDIDATES: string[] = TOPICS.map((x) => GKEY(x.id));
