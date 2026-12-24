/** Courses (Trader Math layout): the step-by-step courses, the two books, and reference tools. */
import { L, Lf, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { COURSES } from '../../data/course';
import { Card, Head } from './kit';

export default function GCourses({ go }: ScreenProps) {
  const t = useT();
  const course = useAppState((s) => s.course);
  const prog = (id: string) => { const c = COURSES.find((x) => x.id === id)!; const d = c.lessons.filter((l) => course?.[l.id]?.done).length; return { d, n: c.lessons.length }; };
  const p1 = prog('prob'), p2 = prog('combi');
  return (
    <div className="tm-sw">
      <Head title={t(L('Courses', 'Dersler'))} lead={t(L('Learn the idea first, then drill it.', 'Önce fikri öğren, sonra çalış.'))} />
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
