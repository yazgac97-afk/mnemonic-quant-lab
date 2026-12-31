/** Today (Trader Math layout; 29 Dec 2026): the next step (one primary action), unfinished sessions, today's training,
 *  activity, recent topics, bookmarks. The three big doors left — they repeated the menu (Modules · Drills · Tests). */
import { RecallCard } from '../components/RecallCard';
import { ResumeCard } from '../components/ModuleStrip';
import { useMemo } from 'react';
import { L, Lf, useLang, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { TOPIC_BY_ID, type GTopic } from '../../engines/gamble/questions';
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
  void gs.length;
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

  const left = (s: (typeof res)[number]) => { const ms = remainingMs(s); if (ms == null) return ''; const q = Math.ceil(ms / 1000); return ` · ${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; };
  void lang;
  // 29 Dec 2026: one primary action (Next step), one secondary (Today's training); the rest is information
  return (
    <div className="tm-sw">
      <Head title={t(L('Today', 'Bugün'))} lead={t(L('Your next step, then today’s short training.', 'Sıradaki adımın, ardından bugünün kısa antrenmanı.'))} />
      <ResumeCard go={go} />
      <RecallCard go={go} />
      {res.length > 0 && (
        <section className="tm-sec" style={{ marginTop: 0, marginBottom: 18 }}>
          <h2>{t(L('Unfinished sessions', 'Yarım kalan oturumlar'))}</h2>
          <div className="tm-row" style={{ marginTop: 12 }}>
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
      <button className="bx-home tm-daily" onClick={() => go('today')}>
        <Art id="daily" cls="tm-daily-art" />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <span className="bx-home-t">{t(L('Today’s training', 'Bugünün antrenmanı'))}</span>
          <span className="bx-home-s">{t(L('5, 15 or 30 minutes: due cards → mistakes to retry → your weakest topics → one game.', '5, 15 ya da 30 dakika: vadesi gelen kartlar → tekrarı gelen hatalar → en zayıf konuların → bir oyun.'))}</span>
        </span>
        <span className="bx-home-cta">{t(L('Open', 'Aç'))} →</span>
      </button>
      <section className="tm-strip" aria-label={t(L('Activity', 'Etkinlik'))}>
        <div className="tm-sx"><b>{d1}</b><span>{t(L('Sessions today', 'Bugünkü oturum'))}</span></div>
        <div className="tm-sx"><b>{d7}</b><span>{t(L('Last 7 days', 'Son 7 gün'))}</span></div>
        <div className="tm-sx"><b>{t(Lf('{0}/{1}', '{0}/{1}', lessonsDone, lessonsTotal))}</b><span>{t(L('Course lessons', 'Kurs dersleri'))}</span></div>
        <button className="tm-sx" onClick={() => go('mistakes')}><b>{openMistakes}</b><span>{t(L('Open mistakes →', 'Açık hatalar →'))}</span></button>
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
