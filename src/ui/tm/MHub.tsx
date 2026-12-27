/**
 * Mnemonic Quant Lab library hubs in the Trader Math navigation (26 Dec 2026): one page per area (Memory,
 * Mathematics, Finance, Trading, Intelligence, Personal) listing every page of that area as a card, with search,
 * bookmarks and grid/list view. Cards open the existing pages; nothing about them changes.
 */
import { useMemo } from 'react';
import { L, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { MODULES } from '../modules';
import { MQL_NAV, MQL_WORKSPACES, type NavEntry, type ScreenProps, type WorkspaceId } from '../routes';
import { Head, Hub, type CardDef, type HubSection } from './kit';

/** illustration per area */
export const WS_ART: Record<WorkspaceId, string> = { today: 'daily', memory: 'cards', math: 'arith', finance: 'tools', trading: 'sims', intel: 'tests', personal: 'library' };
const WS_LEAD: Partial<Record<WorkspaceId, L>> = {
  memory: L('Techniques, books and memory games.', 'Teknikler, kitaplar ve hafıza oyunları.'),
  math: L('Mental maths, test simulations, probability, gambling and advanced mathematics.', 'Zihinsel matematik, test simülasyonları, olasılık, kumar matematiği ve ileri matematik.'),
  finance: L('Formulas and desk calculators: FX, futures, options, volatility, bonds and risk.', 'Formüller ve masa hesapları: döviz, vadeli, opsiyon, volatilite, tahvil ve risk.'),
  trading: L('Interview arena, trading floor games and execution.', 'Mülakat arenası, trading floor oyunları ve emir uygulama.'),
  intel: L('Calibration, performance reports, strategies, the mistake notebook and the AI coach.', 'Kalibrasyon, performans raporları, stratejiler, hata defteri ve YZ koçu.'),
  personal: L('Social intelligence, resilience, reviews, statistics and settings.', 'Sosyal zekâ, dayanıklılık, tekrarlar, istatistikler ve ayarlar.'),
};

/** sessions per route module, for the small count on each card */
const MODULE_OF: Partial<Record<string, string>> = { memory: 'memory', math: 'math', vault: 'formula', arena: 'arena', advmath: 'advmath', lab: 'lab', srs: 'srs' };

export default function MHub({ go, sub }: ScreenProps) {
  const t = useT();
  const ws = (MQL_WORKSPACES.some((w) => w.id === sub) ? sub : 'memory') as WorkspaceId;
  const wsLabel = MQL_WORKSPACES.find((w) => w.id === ws)!.label;
  const counts = useAppState((s) => {
    const m: Record<string, number> = {};
    for (const x of s.sessions) m[x.module] = (m[x.module] ?? 0) + 1;
    return JSON.stringify(m);
  });
  const pagesDone = useAppState((s) => s.pagesDone);
  const sections: HubSection[] = useMemo(() => {
    const n = JSON.parse(counts) as Record<string, number>;
    const card = (x: NavEntry): CardDef => {
      const mod = MODULES[x.route];
      const c = MODULE_OF[x.route] ? n[MODULE_OF[x.route]!] ?? 0 : 0;
      return {
        id: `mql:${x.key}`, art: WS_ART[ws], title: x.label, blurb: mod?.tagline ?? x.label,
        meta: c ? t(L(`${c} sessions`, `${c} oturum`)) : undefined,
        done: !!pagesDone?.[x.sub ? `${x.route}:${x.sub}` : x.route], cta: L('Open', 'Aç'), onOpen: () => go(x.route, x.sub), search: x.keywords,
      };
    };
    const own = MQL_NAV.filter((x) => x.ws === ws && x.route !== 'dashboard');
    return [{ id: ws, title: wsLabel, desc: WS_LEAD[ws] ?? wsLabel, cards: own.map(card) }];
  }, [ws, wsLabel, counts, go, t, pagesDone]);
  return <Hub hubKey={`mhub:${ws}`} sections={sections} placeholder={L('Search this area', 'Bu alanda ara')} top={<Head title={t(wsLabel)} lead={WS_LEAD[ws] ? t(WS_LEAD[ws]!) : undefined} />} />;
}
