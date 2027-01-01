/**
 * Module catalog (28 Dec 2026) — one learning spine for both apps:
 *   Area → Module → Units (course lessons, library lessons, drill topics, Academy lessons, the page itself)
 *        → "What you must know" sheet → next module.
 * Built from the existing data (COURSES, LESSONS, gambling TOPICS and library, NAV_ENTRIES); no content is copied.
 */
import type { LucideIcon } from 'lucide-react';
import { Calculator, Sigma, Grid3x3, CircleDot, Dices, Crown, Spade, Club, Diamond, GraduationCap, Shapes, Scale } from 'lucide-react';
import { L } from '../i18n/core';
import { IS_GAMBLE_APP } from '../appKind';
import { COURSES } from '../data/course';
import { LESSONS as ACADEMY } from '../data/lessons';
import { LIBRARY, LESSON_GAME } from '../data/books/gambling/library';
import { localLesson } from '../data/books/gambling/tr';
import { TOPICS, GROUP_NAME, type GGroup } from '../engines/gamble/questions';
import { MODULES } from '../ui/modules';
import type { Route, WorkspaceId } from '../ui/routes';

export type UnitKind = 'course' | 'academy' | 'library' | 'topic' | 'page';
export interface Unit { id: string; kind: UnitKind; title: L; route: Route; sub?: string }
export interface Link { route: Route; sub?: string; label: L }
export interface CatModule {
  id: string;
  area: string;
  areaLabel: L;
  title: L;
  blurb: L;
  route: Route;
  sub?: string;
  units: Unit[];
  related: Link[];
  /** id of the "must know" sheet (shared by the same course in both apps) */
  sheet: string;
  icon: LucideIcon;
  accent: string;
  /** 29 Dec 2026: more sheets shown under the module's own (the Academy carries the Memory Palace, Major and PAO sheets) */
  extraSheets?: string[];
}

// ---------------- areas ----------------
export const MQL_AREAS: { id: WorkspaceId; label: L }[] = [
  { id: 'memory', label: L('Memory', 'Hafıza') },
  { id: 'math', label: L('Mathematics', 'Matematik') },
  { id: 'finance', label: L('Finance', 'Finans') },
  { id: 'trading', label: L('Trading', 'Trading') },
  { id: 'intel', label: L('Intelligence', 'Zekâ') },
  { id: 'personal', label: L('Personal', 'Kişisel') },
];

// ---------------- shared course modules ----------------
function courseModule(cid: 'prob' | 'combi', area: string, areaLabel: L): CatModule {
  const c = COURSES.find((x) => x.id === cid)!;
  return {
    id: cid === 'prob' ? 'mod:course-prob' : 'mod:course-combi', area, areaLabel,
    title: c.title, blurb: c.lessons[0]?.goal ?? c.title,
    route: 'basics', sub: cid === 'prob' ? undefined : 'combi',
    units: c.lessons.map((l) => ({ id: l.id, kind: 'course' as const, title: l.title, route: 'basics' as Route, sub: cid === 'prob' ? undefined : 'combi' })),
    related: [], sheet: cid === 'prob' ? 'course-prob' : 'course-combi', icon: cid === 'prob' ? GraduationCap : Shapes, accent: cid === 'prob' ? '#9db4ff' : '#7fd1b9',
  };
}

// ---------------- Gambling Math Lab ----------------
const G_ICON: Record<GGroup, [LucideIcon, string]> = {
  arith: [Calculator, '#b8c4d6'], prob: [Sigma, '#9db4ff'], combi: [Grid3x3, '#7fd1b9'], roulette: [CircleDot, '#e0676b'], craps: [Dices, '#f0a35e'],
  baccarat: [Crown, '#c79bff'], blackjack: [Spade, '#5fbf8a'], holdem: [Club, '#4fc3d9'], omaha: [Diamond, '#e8c46a'],
  betting: [Scale, '#f2c94c'],
};
const G_BLURB: Record<GGroup, L> = {
  arith: L('+ − × ÷ (also 3 × 3 digits), integers, decimals, division with remainder, square roots and the fraction table, each with the written method.', '+ − × ÷ (3 × 3 basamak dahil), tam sayılar, ondalıklar, kalanlı bölme, karekök ve kesir ezberi, her biri yazılı yöntemiyle.'),
  prob: L('Rules, counting, expected value and the binomial — the tools every game uses.', 'Kurallar, sayma, beklenen değer ve binom — her oyunun kullandığı araçlar.'),
  combi: L('Count, choose, lotteries and the binomial.', 'Sayma, seçme, loto ve binom.'),
  roulette: L('House edges, wheels with more zeros, betting systems.', 'Kasa avantajı, daha çok sıfırlı çarklar, bahis sistemleri.'),
  craps: L('Line bets, odds, proposition bets.', 'Line bahisleri, odds, prop bahisler.'),
  baccarat: L('The tableau, edges and side bets.', 'Tablo, avantajlar ve yan bahisler.'),
  blackjack: L('Basic strategy, counting and rule changes.', 'Temel strateji, kart sayma ve kural değişiklikleri.'),
  holdem: L('Outs, pot odds and flops.', 'Out’lar, pot oranı ve flop’lar.'),
  omaha: L('Omaha Hi-Lo hands and draws.', 'Omaha Hi-Lo elleri ve çekişleri.'),
  betting: L('Odds formats, the bookmaker’s margin, Kelly staking, variance and the gambler’s ruin.', 'Oran biçimleri, bahisçinin marjı, Kelly ile bahis büyüklüğü, varyans ve kumarbazın iflası.'),
};
const G_RELATED: Record<GGroup, Link[]> = {
  arith: [{ route: 'calc', label: L('Calculator', 'Hesap makinesi') }],
  prob: [{ route: 'calc', label: L('Probability calculator', 'Olasılık hesap makinesi') }, { route: 'basics', sub: 'cards', label: L('Memory cards', 'Hafıza kartları') }],
  combi: [{ route: 'calc', label: L('nCr / binomial calculator', 'nCr / binom hesap makinesi') }],
  roulette: [{ route: 'gamble', sub: 'tools', label: L('Roulette calculator', 'Rulet hesaplayıcısı') }, { route: 'gamble', sub: 'sim', label: L('Bankroll simulator', 'Kasa simülatörü') }],
  craps: [{ route: 'gamble', sub: 'tools', label: L('Craps calculator', 'Craps hesaplayıcısı') }],
  baccarat: [{ route: 'gamble', sub: 'tools', label: L('Calculators', 'Hesaplayıcılar') }],
  blackjack: [{ route: 'gamble', sub: 'sim', label: L('Blackjack strategy trainer', 'Blackjack strateji simülatörü') }],
  holdem: [{ route: 'gamble', sub: 'sim', label: L('Poker outs trainer', 'Poker out simülatörü') }, { route: 'calc', label: L('Odds & Kelly calculator', 'Oran ve Kelly hesap makinesi') }],
  omaha: [{ route: 'gamble', sub: 'sim', label: L('Poker trainer', 'Poker simülatörü') }],
  betting: [{ route: 'tools', label: L('Live calculators', 'Canlı hesaplar') }, { route: 'calc', label: L('Odds & Kelly calculator', 'Oran ve Kelly hesap makinesi') }, { route: 'gamble', sub: 'sim', label: L('Bankroll simulator', 'Kasa simülatörü') }],
};
export const G_ORDER: GGroup[] = ['arith', 'prob', 'combi', 'betting', 'roulette', 'craps', 'baccarat', 'blackjack', 'holdem', 'omaha'];

export function gambleCatalog(): CatModule[] {
  const learn = L('Learn', 'Öğren'), games = L('Casino games', 'Casino oyunları');
  const prob = courseModule('prob', 'basics', learn), combi = courseModule('combi', 'basics', learn);
  const groups = G_ORDER.map((g): CatModule => {
    const [icon, accent] = G_ICON[g];
    const lib = LIBRARY.filter((l) => LESSON_GAME(l) === g && g !== 'arith');
    return {
      id: `mod:g-${g}`, area: g === 'arith' || g === 'prob' || g === 'combi' || g === 'betting' ? 'basics' : 'games', areaLabel: g === 'arith' || g === 'prob' || g === 'combi' || g === 'betting' ? learn : games,
      title: L(GROUP_NAME[g][0], GROUP_NAME[g][1]), blurb: G_BLURB[g], route: 'gmodule', sub: g,
      units: [
        ...lib.map((l) => ({ id: l.id, kind: 'library' as const, title: L(l.title, localLesson(l, 'tr').title), route: 'gamble' as Route, sub: `lesson:${l.id}` })),
        ...TOPICS.filter((x) => x.group === g).map((x) => ({ id: x.id, kind: 'topic' as const, title: L(x.en, x.tr), route: 'gdrills' as Route, sub: x.id })),
      ],
      related: G_RELATED[g], sheet: `g-${g}`, icon, accent,
    };
  });
  // arithmetic → probability course → probability drills → combinatorics course → combinatorics drills → betting maths (31 Dec 2026) → the games
  return [groups[0], prob, groups[1], combi, groups[2], ...groups.slice(3)];
}

// ---------------- Mnemonic Quant Lab ----------------
type M = [key: string, area: WorkspaceId, sheet?: string, related?: string[]];
const MQL_LIST: M[] = [
  // 29 Dec 2026: Memory Palace, Major and PAO are lessons 1, 2 and 4 of the Academy (they were separate cards with the same text)
  ['academy', 'memory', 'academy', ['memory', 'srs']],
  ['memory', 'memory', 'memory-games', ['academy', 'srs']],
  ['books', 'memory', 'books', ['lsl', 'mybooks']],
  ['lsl', 'memory', 'lsl', ['books', 'srs']],
  ['basics', 'math', 'course-prob', ['probgym', 'basics/combi', 'calc']],
  ['basics/combi', 'math', 'course-combi', ['probgym', 'gamble', 'calc']],
  ['math', 'math', 'mental-math', ['methods', 'games', 'tmtests']],
  ['methods', 'math', 'methods', ['math', 'estimation']],
  ['estimation', 'math', 'estimation', ['methods', 'calibration']],
  ['games', 'math', 'games', ['math', 'tmtests']],
  ['tmtests', 'math', 'tmtests', ['math', 'games', 'arena']],
  ['probgym', 'math', 'probgym', ['basics', 'gamble', 'calc']],
  ['gamble', 'math', 'gamble', ['probgym', 'basics/combi']],
  ['advmath', 'math', 'advmath', ['stoch', 'curriculum']],
  ['stoch', 'math', 'stoch', ['advmath', 'options']],
  ['curriculum', 'math', 'curriculum', ['advmath']],
  ['annual', 'finance', 'annual', ['fixed', 'fxcarry', 'vault']],
  ['fxcarry', 'finance', 'fxcarry', ['annual', 'futures']],
  ['futures', 'finance', 'futures', ['indexlab', 'fxcarry']],
  ['indexlab', 'finance', 'indexlab', ['futures']],
  ['options', 'finance', 'options', ['optlab', 'vol']],
  ['optlab', 'finance', 'optlab', ['options', 'vol']],
  ['vol', 'finance', 'vol', ['options', 'stoch']],
  ['fixed', 'finance', 'fixed', ['annual', 'risk']],
  ['risk', 'finance', 'risk', ['fixed', 'calc']],
  ['floor', 'trading', 'floor', ['arena', 'execlab']],
  ['arena', 'trading', 'arena', ['floor', 'tmtests']],
  ['execlab', 'trading', 'execlab', ['floor', 'arena']],
  ['calibration', 'intel', 'calibration', ['estimation']],
  ['strategies', 'intel', 'strategies', ['methods']],
  ['social', 'personal', 'social', ['resilience']],
  ['resilience', 'personal', 'resilience', ['social']],
];
export const TOOL_ROUTES: Route[] = ['calc', 'notebook', 'vault', 'lab', 'mybooks', 'srs', 'coach'];

function mqlCatalog(nav: { key: string; route: Route; sub?: string; label: L }[]): CatModule[] {
  const byKey = new Map(nav.map((n) => [n.key, n]));
  return MQL_LIST.map(([key, area, sheet, rel]): CatModule => {
    const [route, sub] = key.split('/') as [Route, string | undefined];
    if (key === 'basics' || key === 'basics/combi') { const m = courseModule(key === 'basics' ? 'prob' : 'combi', area, MQL_AREAS.find((a) => a.id === area)!.label); return { ...m, related: links(rel, byKey) }; }
    const mod = MODULES[route];
    const n = byKey.get(key);
    const units: Unit[] = key === 'academy'
      ? ACADEMY.map((l) => ({ id: l.id, kind: 'academy' as const, title: l.title, route: 'academy' as Route, sub: l.id }))
      : [{ id: key, kind: 'page' as const, title: n?.label ?? mod.label, route, sub }];
    return {
      id: `mod:${key}`, area, areaLabel: MQL_AREAS.find((a) => a.id === area)!.label,
      title: n?.label ?? mod.label, blurb: mod.tagline ?? mod.label, route, sub, units,
      related: links(rel, byKey), sheet: sheet ?? key, icon: mod.icon, accent: mod.accent ?? '#e2b93b',
      ...(key === 'academy' ? { extraSheets: ['loci', 'major', 'pao'] } : {}),
    };
  });
}
function links(keys: string[] | undefined, byKey: Map<string, { route: Route; sub?: string; label: L }>): Link[] {
  return (keys ?? []).map((k) => { const n = byKey.get(k); const [route, sub] = k.split('/') as [Route, string | undefined]; return { route, sub, label: n?.label ?? MODULES[route]?.label ?? L(k, k) }; });
}

// ---------------- catalog of this app ----------------
let cache: CatModule[] | null = null;
/** nav is passed in by the UI (routes.ts imports screens, so it cannot be imported here without a cycle) */
export function initCatalog(nav: { key: string; route: Route; sub?: string; label: L }[]): CatModule[] {
  cache = IS_GAMBLE_APP ? gambleCatalog() : mqlCatalog(nav);
  return cache;
}
export function catalog(): CatModule[] {
  if (!cache) throw new Error('catalog not initialised');
  return cache;
}
export const moduleById = (id: string) => catalog().find((m) => m.id === id);
/** 29 Dec 2026: a module that is one open-ended page (a gym, a lab, a simulator) — shown as a practice module, without a percentage */
export const isPractice = (m: CatModule) => m.units.length === 1 && m.units[0].kind === 'page';
/** the hash path of a unit or module ("arena", "academy/loci", "gdrills/rl-ha") */
export const pathOf = (x: { route: string; sub?: string }) => (x.sub ? `${x.route}/${x.sub}` : x.route);
export function neighbours(id: string): { prev?: CatModule; next?: CatModule } {
  const c = catalog(); const i = c.findIndex((m) => m.id === id);
  return { prev: i > 0 ? c[i - 1] : undefined, next: i >= 0 && i < c.length - 1 ? c[i + 1] : undefined };
}
export function areasOf(): { id: string; label: L }[] {
  const seen = new Map<string, L>();
  for (const m of catalog()) if (!seen.has(m.area)) seen.set(m.area, m.areaLabel);
  return [...seen].map(([id, label]) => ({ id, label }));
}

/** which module a screen belongs to (null = list, hub, tool or progress page) */
export function moduleFor(route: string, sub?: string): { mod: CatModule; unit?: Unit } | null {
  const c = cache ?? [];
  if (route === 'gmodule') { const m = c.find((x) => x.route === 'gmodule' && x.sub === sub); return m ? { mod: m } : null; }
  if (route === 'gdrills' && sub) { for (const m of c) { const u = m.units.find((x) => x.kind === 'topic' && x.id === sub); if (u) return { mod: m, unit: u }; } return null; }
  if (route === 'gamble' && sub?.startsWith('lesson:')) { const id = sub.slice(7); for (const m of c) { const u = m.units.find((x) => x.kind === 'library' && x.id === id); if (u) return { mod: m, unit: u }; } return null; }
  if (route === 'academy' && sub) { const m = c.find((x) => x.id === 'mod:academy'); const u = m?.units.find((x) => x.id === sub); return m ? { mod: m, unit: u } : null; }
  const m = c.find((x) => x.route === route && (x.sub ?? '') === (sub ?? '') && x.route !== 'gmodule');
  return m ? { mod: m } : null;
}
