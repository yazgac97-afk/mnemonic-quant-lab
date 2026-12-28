/** Dashboard (Trader Math layout): continue, three doors (Courses · Drills · Tests), activity strip, recent topics, bookmarks. */
import { ResumeCard } from '../components/ModuleStrip';
import { useMemo } from 'react';
import { L, Lf, useLang, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { TOPICS, TOPIC_BY_ID, type GTopic } from '../../engines/gamble/questions';
import { COURSES } from '../../data/course';
import { requestResume, resumableSessions, progressText, remainingMs } from '../../core/resume';
import { sessionName } from '../../core/sessionNames';
import { Art, Card, Head, useBookmarks, type CardDef } from './kit';
import './GDrills'; // registers readable names for drill sessions

const DAY = 86400000;

export default function GHome({ go }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const sessions = useAppState((s) => s.sessions);
  const course = useAppState((s) => s.course);
  const openMistakes = useAppState((s) => s.mistakes.filter((m) => !m.resolved).length);
  const marks = useBookmarks();
  const now = Date.now();
  const gs = sessions.filter((s) => s.items.length > 0);
  const today = new Date().toDateString();
  const d1 = gs.filter((s) => new Date(s.startedAt).toDateString() === today).length;
  const d7 = gs.filter((s) => now - s.startedAt < 7 * DAY).length;
  const res = resumableSessions(sessions).slice(0, 3);
  const lessonsTotal = COURSES.reduce((a, c) => a + c.lessons.length, 0);
  const lessonsDone = COURSES.reduce((a, c) => a + c.lessons.filter((l) => course?.[l.id]?.done).length, 0);

  // topics you practised most recently (from every gambling session)
  const recent = useMemo(() => {
    const seen = new Map<string, number>();
    for (const s of [...sessions].sort((a, b) => b.startedAt - a.startedAt)) for (const it of s.items) if (it.category && TOPIC_BY_ID[it.category as GTopic] && !seen.has(it.category)) seen.set(it.category, s.startedAt);
    return [...seen.keys()].slice(0, 3);
  }, [sessions]);
  const topicCard = (id: string): CardDef => { const d = TOPIC_BY_ID[id as GTopic]; return { id, art: d.group, title: L(d.en, d.tr), blurb: L('Open the topic: settings, your statistics and a worked example.', 'Konuyu aç: ayarlar, istatistiklerin ve çözümlü bir örnek.'), onOpen: () => go('gdrills', id) }; };

  const big = (art: string, onOpen: () => void, ey: L, title: L, d: L, meta: string) => (
    <button className="tm-big" onClick={onOpen}>
      <Art id={art} />
      <span className="tm-cb"><span className="tm-ey">{t(ey)}</span><b className="tm-ct">{t(title)}</b><span className="tm-bl">{t(d)}</span><span className="tm-cf"><span className="tm-meta">{meta}</span><span className="tm-pill">{t(L('Open', 'Aç'))}</span></span></span>
    </button>
  );
  const left = (s: (typeof res)[number]) => { const ms = remainingMs(s); if (ms == null) return ''; const q = Math.ceil(ms / 1000); return ` · ${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; };
  void lang;
  return (
    <div className="tm-sw">
      <Head title={t(L('Today', 'Bugün'))} lead={t(L('Pick up where you left off, or choose what to practise.', 'Kaldığın yerden devam et ya da ne çalışacağını seç.'))} />
      <ResumeCard go={go} />
      {res.length > 0 && (
        <section className="tm-sec" style={{ marginTop: 0, marginBottom: 22 }}>
          <h2>{t(L('Continue', 'Devam et'))}</h2>
          <div className="tm-row" style={{ marginTop: 14 }}>
            {res.map((s) => (
              <button key={s.id} className="tm-cont" onClick={() => requestResume(s.id)}>
                <b>{t(sessionName(s))}</b>
                <span>{t(L('Question', 'Soru'))} {progressText(s)}{left(s)}</span>
                <i>{t(L('Continue', 'Devam'))} →</i>
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="tm-bigs">
        {big('courses', () => go('gcourses'), L('Learn', 'Öğren'), L('Courses', 'Dersler'), L('Step-by-step probability, combinatorics and the two books, lesson by lesson.', 'Adım adım olasılık, kombinatorik ve iki kitap, ders ders.'), t(Lf('{0}/{1} lessons', '{0}/{1} ders', lessonsDone, lessonsTotal)))}
        {big('dice', () => go('gdrills'), L('Build your reflexes', 'Reflekslerini geliştir'), L('Drills', 'Alıştırmalar'), L('Every topic as a short round, with a worked solution after each question.', 'Her konu kısa bir tur olarak; her sorudan sonra çözümüyle.'), t(Lf('{0} topics', '{0} konu', TOPICS.length)))}
        {big('tests', () => go('gamble', 'test'), L('Test yourself', 'Kendini sına'), L('Tests', 'Sınavlar'), L('Timed tests without hints; every question reviewed at the end.', 'İpucusuz süreli sınavlar; sonunda her soru incelenir.'), '')}
      </div>
      <section className="tm-strip" aria-label={t(L('Activity', 'Etkinlik'))}>
        <div className="tm-sx"><b>{d1}</b><span>{t(L('Sessions today', 'Bugünkü oturum'))}</span></div>
        <div className="tm-sx"><b>{d7}</b><span>{t(L('Last 7 days', 'Son 7 gün'))}</span></div>
        <div className="tm-sx"><b>{gs.length}</b><span>{t(L('All sessions', 'Tüm oturumlar'))}</span></div>
        <button className="tm-sx" onClick={() => go('mistakes')}><b>{openMistakes}</b><span>{t(L('Open mistakes →', 'Açık hatalar →'))}</span></button>
      </section>
      <section className="tm-sec">
        <h2>{t(L('Today', 'Bugün'))}</h2>
        <p className="tm-sd">{t(L('One plan: cards that are due, mistakes due for a retry, your weakest topics, then a game.', 'Tek plan: vadesi gelen kartlar, tekrarı gelen hatalar, en zayıf konuların, sonra bir oyun.'))}</p>
        <div className="tm-grid">
          <Card c={{ id: 'h-daily', art: 'daily', title: L('Today’s training', 'Bugünün antrenmanı'), blurb: L('Choose 5, 15 or 30 minutes; the plan fits itself to the time.', '5, 15 ya da 30 dakika seç; plan süreye göre ayarlanır.'), onOpen: () => go('today'), cta: L('Open', 'Aç') }} />
          <Card c={{ id: 'h-mistakes', art: 'mistakes', title: L('Mistakes', 'Hatalar'), blurb: L('Questions you missed, grouped by topic and by the slip that caused them.', 'Kaçırdığın sorular, konuya ve hataya göre gruplanmış.'), meta: openMistakes ? t(Lf('{0} open', '{0} açık', openMistakes)) : '', onOpen: () => go('mistakes'), cta: L('Open', 'Aç') }} />
          <Card c={{ id: 'h-cards', art: 'cards', title: L('Flashcards', 'Kartlar'), blurb: L('Spaced-repetition cards for the facts and formulas worth remembering.', 'Hatırlamaya değer bilgi ve formüller için aralıklı tekrar kartları.'), onOpen: () => go('basics', 'cards'), cta: L('Open', 'Aç') }} />
        </div>
      </section>
      {recent.length > 0 && (
        <section className="tm-sec"><h2>{t(L('Recently practised', 'Son çalışılanlar'))}</h2><div className="tm-grid" style={{ marginTop: 16 }}>{recent.map((id) => <Card key={id} c={topicCard(id)} />)}</div></section>
      )}
      {marks.filter((m) => TOPIC_BY_ID[m as GTopic]).length > 0 && (
        <section className="tm-sec"><h2>{t(L('Bookmarks', 'Yer imleri'))}</h2><div className="tm-grid" style={{ marginTop: 16 }}>{marks.filter((m) => TOPIC_BY_ID[m as GTopic]).slice(0, 6).map((id) => <Card key={id} c={topicCard(id)} />)}</div></section>
      )}
    </div>
  );
}
