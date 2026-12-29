/** Modules (Trader Math layout; 29 Dec 2026): the learning modules in order (courses and game modules, with progress);
 * the book library and reference pages under "Other pages". Every page of a module belongs to this menu item. */
import { L, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { Card, Head, Hub, type HubSection } from './kit';
import { useMemo } from 'react';
import { catalog, areasOf } from '../../core/curriculum';
import { moduleCards } from './modcards';

export default function GCourses({ go }: ScreenProps) {
  const t = useT();
  const st = useAppState((s) => s);
  const sections: HubSection[] = useMemo(() => areasOf().map((a) => ({
    id: a.id, title: a.label,
    desc: a.id === 'basics' ? L('Arithmetic, then probability and combinatorics — course first, drills after.', 'Önce aritmetik, sonra olasılık ve kombinatorik — önce kurs, sonra alıştırmalar.') : L('Each game: its book lessons, drills, a test and the “What you must know” sheet.', 'Her oyun: kitap dersleri, alıştırmaları, sınavı ve “Bilmen gerekenler” kartı.'),
    cards: moduleCards(st, catalog().filter((m) => m.area === a.id), go, t),
  })), [st, go, t]);
  return (
    <div className="tm-sw">
      <Head title={t(L('Modules', 'Modüller'))} lead={t(L('In order: learn the idea, practise it, read “What you must know”, move on.', 'Sırayla: fikri öğren, alıştırmasını yap, “Bilmen gerekenler”i oku, devam et.'))} />
      <Hub hubKey="lessons" sections={sections} placeholder={L('Search modules', 'Modül ara')} statusFilter />
      {/* 29 Dec 2026: the courses already are modules above; the library and reference pages stay one tap away */}
      <details className="tm-more">
        <summary>{t(L('Other pages: book library, calculators, simulators, flashcards', 'Diğer sayfalar: kitap kütüphanesi, hesaplayıcılar, simülatörler, kartlar'))}</summary>
        <div className="tm-grid" style={{ marginTop: 14 }}>
          <Card c={{ id: 'c-lib', art: 'library', title: L('Book library', 'Kitap kütüphanesi'), blurb: L('Bollman’s Big Four casino games and Dittmar’s poker maths — every lesson, by chapter.', 'Bollman’ın dört büyük kumarhane oyunu ve Dittmar’ın poker matematiği — her ders, bölüm sırasıyla.'), cta: L('Open', 'Aç'), onOpen: () => go('gamble') }} />
          <Card c={{ id: 'c-tools', art: 'tools', title: L('Calculators', 'Hesaplayıcılar'), blurb: L('Exact roulette and craps numbers for any bet.', 'Her bahis için kesin rulet ve craps değerleri.'), cta: L('Open', 'Aç'), onOpen: () => go('gamble', 'tools') }} />
          <Card c={{ id: 'c-sims', art: 'sims', title: L('Simulators', 'Simülatörler'), blurb: L('Blackjack basic strategy, poker outs and a bankroll simulator.', 'Blackjack temel strateji, poker out’ları ve kasa simülatörü.'), cta: L('Open', 'Aç'), onOpen: () => go('gamble', 'sim') }} />
          <Card c={{ id: 'c-cards', art: 'cards', title: L('Flashcards', 'Kartlar'), blurb: L('The facts and formulas worth remembering, in spaced repetition.', 'Hatırlamaya değer bilgi ve formüller, aralıklı tekrarla.'), cta: L('Open', 'Aç'), onOpen: () => go('basics', 'cards') }} />
        </div>
      </details>
    </div>
  );
}
