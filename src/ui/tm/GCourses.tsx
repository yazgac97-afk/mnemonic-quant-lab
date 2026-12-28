/** Courses (Trader Math layout): 28 Dec 2026 — the learning modules in order (courses and game modules, with progress),
 * then the full topic library and reference tools. This is the app's single "Lessons" page. */
import { L, Lf, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { COURSES } from '../../data/course';
import { Card, Head, Hub, type HubSection } from './kit';
import { useMemo } from 'react';
import { catalog, areasOf } from '../../core/curriculum';
import { moduleCards } from './modcards';
import { ResumeCard } from '../components/ModuleStrip';

export default function GCourses({ go }: ScreenProps) {
  const t = useT();
  const course = useAppState((s) => s.course);
  const prog = (id: string) => { const c = COURSES.find((x) => x.id === id)!; const d = c.lessons.filter((l) => course?.[l.id]?.done).length; return { d, n: c.lessons.length }; };
  const p1 = prog('prob'), p2 = prog('combi');
  const st = useAppState((s) => s);
  const sections: HubSection[] = useMemo(() => areasOf().map((a) => ({
    id: a.id, title: a.label,
    desc: a.id === 'basics' ? L('Arithmetic, then probability and combinatorics — course first, drills after.', 'Önce aritmetik, sonra olasılık ve kombinatorik — önce kurs, sonra alıştırmalar.') : L('Each game: its book lessons, drills, a test and the “What you must know” sheet.', 'Her oyun: kitap dersleri, alıştırmaları, sınavı ve “Bilmen gerekenler” kartı.'),
    cards: moduleCards(st, catalog().filter((m) => m.area === a.id), go, t),
  })), [st, go, t]);
  return (
    <div className="tm-sw">
      <Head title={t(L('Lessons', 'Dersler'))} lead={t(L('Modules in order: learn the idea, drill it, read the sheet, move on.', 'Sırayla modüller: fikri öğren, alıştırmasını yap, kartı oku, devam et.'))} />
      <ResumeCard go={go} />
      <Hub hubKey="lessons" sections={sections} placeholder={L('Search modules', 'Modül ara')} statusFilter />
      <h2 className="tm-h2" style={{ marginTop: 28 }}>{t(L('Everything, by type', 'Tür türüne her şey'))}</h2>
      <section className="tm-sec" style={{ marginTop: 0 }}>
        <h2>{t(L('Step-by-step courses', 'Adım adım kurslar'))}</h2>
        <p className="tm-sd">{t(L('One idea per screen, then one easy question. Start here if you are new to probability.', 'Her ekranda tek fikir, ardından tek kolay soru. Olasılıkta yeniysen buradan başla.'))}</p>
        <div className="tm-grid">
          <Card c={{ id: 'c-prob', art: 'prob', title: COURSES[0].title, blurb: COURSES[0].blurb, meta: t(Lf('{0}/{1} lessons', '{0}/{1} ders', p1.d, p1.n)), done: p1.d === p1.n, cta: p1.d ? L('Continue', 'Devam et') : L('Start', 'Başla'), onOpen: () => go('basics') }} />
          <Card c={{ id: 'c-combi', art: 'combi', title: COURSES[1].title, blurb: COURSES[1].blurb, meta: t(Lf('{0}/{1} lessons', '{0}/{1} ders', p2.d, p2.n)), done: p2.d === p2.n, cta: p2.d ? L('Continue', 'Devam et') : L('Start', 'Başla'), onOpen: () => go('basics', 'combi') }} />
        </div>
      </section>
      <section className="tm-sec">
        <h2>{t(L('The books', 'Kitaplar'))}</h2>
        <p className="tm-sd">{t(L('Bollman’s Big Four casino games and Dittmar’s poker maths, chapter by chapter, with exercises.', 'Bollman’ın dört büyük kumarhane oyunu ve Dittmar’ın poker matematiği, bölüm bölüm, alıştırmalarla.'))}</p>
        <div className="tm-grid">
          <Card c={{ id: 'c-lib', art: 'library', title: L('Topic library', 'Konu kütüphanesi'), blurb: L('Roulette, craps, baccarat, blackjack, Texas Hold’em and Omaha — every lesson with its practice.', 'Rulet, craps, bakara, blackjack, Texas Hold’em ve Omaha — her ders alıştırmasıyla.'), cta: L('Open', 'Aç'), onOpen: () => go('gamble') }} />
        </div>
      </section>
      <section className="tm-sec">
        <h2>{t(L('Reference', 'Başvuru'))}</h2>
        <p className="tm-sd">{t(L('Look something up, or try it out before you play.', 'Bir şeye bak ya da oynamadan önce dene.'))}</p>
        <div className="tm-grid">
          <Card c={{ id: 'c-tools', art: 'tools', title: L('Calculators', 'Hesaplayıcılar'), blurb: L('Exact roulette and craps numbers for any bet.', 'Her bahis için kesin rulet ve craps değerleri.'), cta: L('Open', 'Aç'), onOpen: () => go('gamble', 'tools') }} />
          <Card c={{ id: 'c-sims', art: 'sims', title: L('Simulators', 'Simülatörler'), blurb: L('Blackjack basic strategy, poker outs and a bankroll simulator.', 'Blackjack temel strateji, poker out’ları ve kasa simülatörü.'), cta: L('Open', 'Aç'), onOpen: () => go('gamble', 'sim') }} />
          <Card c={{ id: 'c-cards', art: 'cards', title: L('Flashcards', 'Kartlar'), blurb: L('The facts and formulas worth remembering, in spaced repetition.', 'Hatırlamaya değer bilgi ve formüller, aralıklı tekrarla.'), cta: L('Open', 'Aç'), onOpen: () => go('basics', 'cards') }} />
        </div>
      </section>
    </div>
  );
}
