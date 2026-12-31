/** Tools (28 Dec 2026): calculator, notebook and the reference tools, in one place (they left the main menu). */
import { ExplorerPanel, EXPLORER_TITLE, type ExplorerId } from '../components/Explorers';
import { createElement } from 'react';
import { L, useT } from '../../i18n';
import { IS_GAMBLE_APP } from '../../appKind';
import { MODULES } from '../modules';
import type { Route, ScreenProps } from '../routes';
import { Head, Hub, type CardDef, type HubSection } from '../tm/kit';

type T = [Route, string | undefined, L | undefined, L | undefined];
const GAMBLE_TOOLS: T[] = [
  ['calc', undefined, undefined, undefined],
  ['gamble', 'tools', L('Calculators', 'Hesaplayıcılar'), L('Exact roulette and craps numbers for any bet.', 'Her bahis için kesin rulet ve craps değerleri.')],
  ['gamble', 'sim', L('Simulators', 'Simülatörler'), L('Blackjack basic strategy, poker outs and a bankroll simulator.', 'Blackjack temel strateji, poker out’ları ve kasa simülatörü.')],
  ['notebook', undefined, undefined, undefined],
  ['gamble', undefined, L('Topic library', 'Konu kütüphanesi'), L('Every Bollman and Dittmar lesson in book order.', 'Bollman ve Dittmar’ın bütün dersleri kitap sırasıyla.')],
  ['today', undefined, undefined, undefined],
];
const MQL_TOOLS: T[] = [
  ['calc', undefined, undefined, undefined],
  ['notebook', undefined, undefined, undefined],
  ['vault', undefined, undefined, undefined],
  ['lab', undefined, L('Desk calculators', 'Masa hesapları'), undefined],
  ['mybooks', undefined, undefined, undefined],
  ['books', 'compare', L('Books compared', 'Kitaplar karşılaştırma'), undefined],
  ['today', undefined, undefined, undefined],
  ['coach', undefined, L('AI Coach', 'YZ Koçu'), undefined],
];

export default function Tools({ go, sub }: ScreenProps) {
  const t = useT();
  const cards: CardDef[] = (IS_GAMBLE_APP ? GAMBLE_TOOLS : MQL_TOOLS).map(([r, sub, label, blurb]) => {
    const m = MODULES[r];
    return { id: `tool:${r}/${sub ?? ''}`, art: 'tools', icon: createElement(m.icon, { size: 44 }), accent: m.accent, title: label ?? m.label, blurb: blurb ?? m.tagline ?? m.label, cta: L('Open', 'Aç'), onOpen: () => go(r, sub) };
  });
  const sections: HubSection[] = [{ id: 'tools', title: L('Tools', 'Araçlar'), desc: L('Calculate, look up, take notes.', 'Hesapla, bak, not al.'), cards }];
  // 31 Dec 2026: every live calculator in one panel
  const all = Object.keys(EXPLORER_TITLE) as ExplorerId[];
  return <div className="tm-sw"><Hub hubKey="tools" sections={sections} placeholder={L('Search tools', 'Araç ara')} top={<><Head title={t(L('Tools', 'Araçlar'))} lead={t(L('Calculator, live calculators, simulators, notebook and reference pages.', 'Hesap makinesi, canlı hesaplar, simülatörler, defter ve başvuru sayfaları.'))} /><ExplorerPanel ids={all} initial={sub} title={L('Live calculators — move a slider, watch the numbers', 'Canlı hesaplar — kaydırıcıyı oynat, sayılar değişsin')} /></>} /></div>;
}
