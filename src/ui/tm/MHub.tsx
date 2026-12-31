/**
 * Mnemonic Quant Lab library hubs in the Trader Math navigation (26 Dec 2026): one page per area (Memory,
 * Mathematics, Finance, Trading, Intelligence, Personal) listing every page of that area as a card, with search,
 * bookmarks and grid/list view. Cards open the existing pages; nothing about them changes.
 */
import { createElement, useMemo } from 'react';
import { catalog } from '../../core/curriculum';
import { setAreaHidden } from '../../core/modprogress';
import { moduleCards } from './modcards';
import { L, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { MODULES } from '../modules';
import { MQL_NAV, MQL_WORKSPACES, type NavEntry, type ScreenProps, type WorkspaceId } from '../routes';
import { Head, Hub, type CardDef, type HubSection } from './kit';

const ELSEWHERE = new Set<string>(['dashboard', 'today', 'srs', 'tools', 'calc', 'notebook', 'coach', 'progress', 'mastery', 'performance', 'history', 'finished', 'mistakes', 'analytics', 'settings', 'recall']);
/** illustration per area */
export const WS_ART: Record<WorkspaceId, string> = { today: 'daily', memory: 'cards', math: 'arith', finance: 'tools', trading: 'sims', intel: 'tests', personal: 'library' };
const WS_LEAD: Partial<Record<WorkspaceId, L>> = {
  memory: L('Techniques, books and memory games.', 'Teknikler, kitaplar ve hafıza oyunları.'),
  math: L('Mental maths, test simulations, probability, gambling and advanced mathematics.', 'Zihinsel matematik, test simülasyonları, olasılık, kumar matematiği ve ileri matematik.'),
  finance: L('Formulas and desk calculators: FX, futures, options, volatility, bonds and risk.', 'Formüller ve masa hesapları: döviz, vadeli, opsiyon, volatilite, tahvil ve risk.'),
  trading: L('Interview arena, trading floor games and execution.', 'Mülakat arenası, trading floor oyunları ve emir uygulama.'),
  intel: L('Calibration and the strategy library. Reports and the mistake notebook are under Progress.', 'Kalibrasyon ve strateji kütüphanesi. Raporlar ve hata defteri İlerleme’de.'),
  personal: L('Social intelligence and resilience.', 'Sosyal zekâ ve dayanıklılık.'),
};

export default function MHub({ go, sub }: ScreenProps) {
  const t = useT();
  const ws = (MQL_WORKSPACES.some((w) => w.id === sub) ? sub : 'memory') as WorkspaceId;
  const wsLabel = MQL_WORKSPACES.find((w) => w.id === ws)!.label;
  const st = useAppState((s) => s);
  const hidden = (st.hiddenAreas ?? []).includes(ws);
  const sections: HubSection[] = useMemo(() => {
    // 28 Dec 2026: the area's learning modules (catalog order, progress rings), then its other pages and tools
    const mods = catalog().filter((m) => m.area === ws);
    const inCat = new Set(mods.map((m) => (m.sub ? `${m.route}/${m.sub}` : m.route)));
    // 29 Dec 2026: pages with their own menu item (Today, Flashcards, Tools, Progress, Settings) are not repeated here
    const other = MQL_NAV.filter((x) => x.ws === ws && !ELSEWHERE.has(x.route) && !inCat.has(x.key) && !x.key.startsWith('academy/'));
    const card = (x: NavEntry): CardDef => {
      const mod = MODULES[x.route];
      return { id: `mql:${x.key}`, art: WS_ART[ws], icon: createElement(mod.icon, { size: 44 }), accent: mod.accent, title: x.label, blurb: mod?.tagline ?? x.label, cta: L('Open', 'Aç'), onOpen: () => go(x.route, x.sub), search: x.keywords };
    };
    return [
      { id: ws, title: L('Modules', 'Modüller'), desc: L('In order — each ends with its “What you must know” sheet.', 'Sırayla — her biri “Bilmen gerekenler” kartıyla biter.'), cards: moduleCards(st, mods, go, t) },
      ...(other.length ? [{ id: `${ws}-more`, title: L('Tools and other pages', 'Araçlar ve diğer sayfalar'), desc: L('Reference pages, tools and reports of this area.', 'Bu alanın başvuru sayfaları, araçları ve raporları.'), cards: other.map(card) }] : []),
    ];
  }, [ws, go, t, st]);
  const top = (
    <>
      <Head title={t(wsLabel)} lead={WS_LEAD[ws] ? t(WS_LEAD[ws]!) : undefined} />
      {hidden && <div className="panel row between wrap gap-s"><span className="small">{t(L('This area is hidden from the menu and the plan.', 'Bu alan menüden ve plandan gizli.'))}</span><button className="btn sm" onClick={() => setAreaHidden(ws, false)}>{t(L('Show it again', 'Tekrar göster'))}</button></div>}
    </>
  );
  return <Hub hubKey={`mhub:${ws}`} sections={sections} placeholder={L('Search this area', 'Bu alanda ara')} statusFilter top={top} />;
}
