import { skillFrac } from './adaptive';
/**
 * Today's plan. Pure function of the learner's own data: due cards, open mistakes, adaptive levels and
 * when each area was last trained. No invented data: an area with no history is labelled "not started".
 * Every block carries the reason it was chosen so the plan is explainable.
 */
import { L, Lf } from '../i18n/core';
import type { SkillLevel } from './adaptive';

export type ProfileId = 'balanced' | 'interview' | 'memory' | 'quant' | 'desk' | 'light';
export type ActivityKey = 'review' | 'mistakes' | 'memory' | 'math' | 'weak' | 'arena' | 'advmath';

export const PROFILES: Record<ProfileId, { name: L; desc: L; weights: Partial<Record<ActivityKey, number>> }> = {
  balanced: { name: L('Balanced', 'Dengeli'), desc: L('Memory, mental math, interview drills and theory in equal measure.', 'Hafıza, zihinsel matematik, mülakat alıştırmaları ve teori eşit ölçüde.'), weights: { memory: 0.25, math: 0.25, arena: 0.2, advmath: 0.15, weak: 0.15 } },
  interview: { name: L('Interview preparation', 'Mülakat hazırlığı'), desc: L('Probability, market-making and fast arithmetic first.', 'Önce olasılık, piyasa yapıcılık ve hızlı aritmetik.'), weights: { arena: 0.4, math: 0.3, weak: 0.15, advmath: 0.15 } },
  memory: { name: L('Memory athlete', 'Hafıza sporcusu'), desc: L('Mostly memory systems, with math to keep sharp.', 'Ağırlıkla hafıza sistemleri, keskin kalmak için biraz matematik.'), weights: { memory: 0.55, math: 0.15, weak: 0.15, arena: 0.15 } },
  quant: { name: L('Quant theory', 'Kantitatif teori'), desc: L('Calculus, linear algebra, probability and stochastic topics.', 'Kalkülüs, lineer cebir, olasılık ve stokastik konular.'), weights: { advmath: 0.35, math: 0.25, arena: 0.2, weak: 0.2 } },
  desk: { name: L('Trading desk', 'İşlem masası'), desc: L('Desk arithmetic under time pressure, plus interview drills.', 'Zaman baskısında masa aritmetiği ve mülakat alıştırmaları.'), weights: { math: 0.4, arena: 0.25, weak: 0.2, memory: 0.15 } },
  light: { name: L('Light day', 'Hafif gün'), desc: L('Short maintenance: reviews, a sprint and one memory game.', 'Kısa bakım: tekrarlar, bir sprint ve bir hafıza oyunu.'), weights: { math: 0.5, memory: 0.5 } },
};

export interface PlannerInput {
  profile: string;
  minutes: number;
  now: number;
  dueCards: number;
  openMistakes: number;
  skills: Record<string, SkillLevel>;
  sessions: { module: string; startedAt: number }[];
  /** Display name for a skill key such as "math:pctOf"; falls back to the key. */
  skillName?: (key: string) => L;
}

export interface PlanBlock {
  key: ActivityKey;
  route: 'srs' | 'mistakes' | 'memory' | 'math' | 'arena' | 'advmath' | 'games';
  sub?: string;
  minutes: number;
  reason: L;
}

const ROUTE: Record<ActivityKey, PlanBlock['route']> = { review: 'srs', mistakes: 'mistakes', memory: 'memory', math: 'games', weak: 'math', arena: 'arena', advmath: 'advmath' };
const MODULE_OF: Partial<Record<ActivityKey, string>> = { memory: 'memory', math: 'math', arena: 'arena', advmath: 'advmath' };
const DAY = 86_400_000;
const MIN_BLOCK = 3;

/** Weakest practised skill (≥5 attempts), or null. */
export function weakestSkill(skills: Record<string, SkillLevel>): [string, SkillLevel] | null {
  const xs = Object.entries(skills).filter(([, v]) => v.n >= 5).sort((a, b) => skillFrac(a[0], a[1].level) - skillFrac(b[0], b[1].level));
  return xs[0] ?? null;
}

export function planToday(inp: PlannerInput): PlanBlock[] {
  const total = Math.max(5, Math.min(240, Math.round(inp.minutes)));
  const prof = PROFILES[(inp.profile in PROFILES ? inp.profile : 'balanced') as ProfileId];
  const blocks: PlanBlock[] = [];
  let left = total;

  // 1. Reviews that are due come first (≈9 s per card), capped at 40% of the session.
  if (inp.dueCards > 0) {
    const m = Math.max(MIN_BLOCK, Math.min(Math.ceil(inp.dueCards * 0.15), Math.floor(total * 0.4)));
    blocks.push({ key: 'review', route: 'srs', sub: 'review', minutes: m, reason: Lf('{0} cards are due today; reviewing on time is what makes spacing work.', 'Bugün {0} kartın vadesi geldi; zamanında tekrar aralıklı öğrenmeyi işe yarar kılar.', inp.dueCards) });
    left -= m;
  }
  // 2. Open mistakes: a short exact-retry block once a few have accumulated.
  if (inp.openMistakes >= 3 && left >= MIN_BLOCK * 2) {
    const m = Math.min(8, Math.max(MIN_BLOCK, Math.ceil(inp.openMistakes * 0.5)));
    blocks.push({ key: 'mistakes', route: 'mistakes', minutes: m, reason: Lf('{0} open mistakes; retrying the identical questions closes them.', '{0} açık hata var; aynı soruları tekrar çözmek onları kapatır.', inp.openMistakes) });
    left -= m;
  }

  // 3. Distribute the rest by profile weight, boosted for areas left untrained for 3+ days.
  const weak = weakestSkill(inp.skills);
  const lastBy = (mod: string) => Math.max(-Infinity, ...inp.sessions.filter((s) => s.module === mod).map((s) => s.startedAt));
  const entries = (Object.entries(prof.weights) as [ActivityKey, number][])
    .filter(([k]) => k !== 'weak' || weak)
    .map(([k, w]) => {
      const mod = MODULE_OF[k];
      const last = mod ? lastBy(mod) : Infinity;
      const daysIdle = Number.isFinite(last) ? Math.floor((inp.now - last) / DAY) : null;
      const boost = mod && (daysIdle == null || daysIdle >= 3) ? 1.3 : 1;
      return { k, w: w * boost, daysIdle, mod };
    });
  const wsum = entries.reduce((a, e) => a + e.w, 0) || 1;
  let alloc = entries.map((e) => ({ ...e, m: Math.max(0, Math.round((left * e.w) / wsum)) }));
  // drop slivers and hand their minutes to the largest block
  alloc = alloc.filter((a) => a.m >= MIN_BLOCK);
  if (!alloc.length && left > 0) {
    const top = entries.reduce((a, b) => (b.w > a.w ? b : a), entries[0]);
    if (left >= MIN_BLOCK && top) alloc = [{ ...top, m: left }];
    else if (blocks.length) blocks[blocks.length - 1].minutes += left; // too short for another block
  } else if (alloc.length) {
    const spare = left - alloc.reduce((a, x) => a + x.m, 0); // rounding residue + dropped slivers
    const biggest = alloc.reduce((a, b) => (b.m > a.m ? b : a));
    biggest.m = Math.max(MIN_BLOCK, biggest.m + spare);
  }
  for (const a of alloc) {
    let reason: L;
    if (a.k === 'weak' && weak) {
      const name = inp.skillName ? inp.skillName(weak[0]) : L(weak[0], weak[0]);
      reason = Lf('Lowest adaptive level among practised drills: {0} at level {1} after {2} attempts.', 'Çalışılan alıştırmalar arasında en düşük uyarlanabilir seviye: {0}, {2} denemeden sonra seviye {1}.', name, Math.round(weak[1].level * 10) / 10, weak[1].n);
    } else if (a.daysIdle == null) reason = Lf('You have not trained this yet; the {0} profile gives it {1} min a day.', 'Bunu henüz hiç çalışmadın; {0} profili ona günde {1} dk ayırıyor.', prof.name, a.m);
    else if (a.daysIdle >= 3) reason = Lf('Last trained {0} days ago.', 'En son {0} gün önce çalışıldı.', a.daysIdle);
    else reason = Lf('Part of the {0} profile.', '{0} profilinin parçası.', prof.name);
    const sub = a.k === 'weak' && weak && weak[0].startsWith('math:') ? weak[0].slice(5) : undefined;
    const route = a.k === 'weak' && weak && weak[0].startsWith('mem:') ? 'memory' : ROUTE[a.k];
    blocks.push({ key: a.k, route, sub: a.k === 'math' ? 'g20:mm' : a.k === 'weak' && weak?.[0].startsWith('mem:') ? weak[0].slice(4) : sub, minutes: a.m, reason });
  }
  return blocks;
}
