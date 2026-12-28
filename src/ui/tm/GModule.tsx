/**
 * Game module page (28 Dec 2026): everything of one game in one place, in order —
 * book lessons → drills → optional 5-question placement test → test → "What you must know".
 * The module strip above shows the breadcrumb, progress, previous / next and the Skip menu.
 */
import { useMemo, useState } from 'react';
import { BookOpen, Dumbbell, Gauge, ClipboardCheck, ScrollText, Check } from 'lucide-react';
import { L, Lf, useLang, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { moduleById } from '../../core/curriculum';
import { libraryRead, topicStats, setKnown, setSkipped } from '../../core/modprogress';
import { genGQ, checkGQ, gAnswerText, TOPIC_BY_ID, type GQ, type GTopic } from '../../engines/gamble/questions';
import { varietyMaker } from '../../engines/gamble/plan';
import { Runner } from '../screens/optlab/Runner';
import { ACCENT, rebuildGQ } from '../screens/gamble/rebuild';
import { uniqueNumbers } from '../../data/books/gambling/library';
import { Head } from './kit';

export default function GModule({ go, sub }: ScreenProps) {
  const t = useT();
  const m = moduleById(`mod:g-${sub ?? ''}`);
  const sessions = useAppState((s) => s.sessions);
  const known = useAppState((s) => !!s.progress?.known?.[m?.id ?? '']);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<{ ok: number; n: number } | null>(null);
  const read = libraryRead();
  const topics = useMemo(() => topicStats(sessions), [sessions]);
  const make = useMemo(() => (m ? varietyMaker(m.units.filter((u) => u.kind === 'topic').map((u) => u.id as GTopic), 3) : (_i: number) => genGQ('dice-sum', 1)), [m, placing]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <div className="panel">{t(L('Module not found.', 'Modül bulunamadı.'))}</div>;
  const lib = m.units.filter((u) => u.kind === 'library');
  const drills = m.units.filter((u) => u.kind === 'topic');
  const nums = uniqueNumbers(lib.map((u) => u.title.en));
  const lang = useLang();
  const name = (x: string): [string, string] => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; };

  if (placing) {
    return (
      <Runner<GQ> title={t(L('Placement test — 5 questions', 'Seviye testi — 5 soru'))} make={make} count={5} timed={false} game={`placement:${m.id}`} prefix="gamble" accent={ACCENT}
        check={checkGQ} answerOf={gAnswerText} topicName={name} rebuild={rebuildGQ}
        onExit={() => setPlacing(false)}
        renderResult={({ items }) => {
          const ok = items.filter((x) => x.ok).length;
          return (
            <div className="panel col gap-s">
              <h2>{t(L('Placement test', 'Seviye testi'))}: {ok}/{items.length}</h2>
              <p>{ok >= 4 ? t(L('You already know most of this module. Mark it as known (it counts as done) or skip it — your choice.', 'Bu modülün çoğunu zaten biliyorsun. Bildiğin olarak işaretleyebilir (bitmiş sayılır) ya da atlayabilirsin — karar senin.')) : t(L('Worth working through: start with the lessons and the drills below.', 'Çalışmaya değer: aşağıdaki derslerle ve alıştırmalarla başla.'))}</p>
              <div className="row gap-s wrap">
                {ok >= 4 && <button className="btn primary" onClick={() => { setKnown(m.id, true); setPlaced({ ok, n: items.length }); setPlacing(false); }}><Check size={14} />{t(L('Mark as known', 'Biliyorum olarak işaretle'))}</button>}
                {ok >= 4 && <button className="btn" onClick={() => { setSkipped(m.id, true); setPlacing(false); }}>{t(L('Skip this module', 'Bu modülü atla'))}</button>}
                <button className="btn ghost" onClick={() => { setPlaced({ ok, n: items.length }); setPlacing(false); }}>{t(L('Back to the module', 'Modüle dön'))}</button>
              </div>
            </div>
          );
        }} />
    );
  }

  return (
    <div className="tm-sw gmod">
      <Head title={t(m.title)} lead={t(m.blurb)} crumb={{ label: L('Lessons', 'Dersler'), onClick: () => go('gcourses') }} />
      <div className="gmod-grid">
        {lib.length > 0 && (
          <section className="panel gmod-sec">
            <h3><BookOpen size={16} />{t(L('1 · Book lessons', '1 · Kitap dersleri'))} <span className="mono tiny muted">{lib.filter((u) => read.has(u.id)).length}/{lib.length}</span></h3>
            <ul className="gmod-list">{lib.map((u, i) => (
              <li key={u.id}><button onClick={() => go('gamble', `lesson:${u.id}`)}><span className="mono gmod-n">{nums[i]}</span><span>{u.title[lang].replace(/^([\d.–]+\s|\d+ · )/, '')}</span>{read.has(u.id) && <span className="tm-done">✓</span>}</button></li>
            ))}</ul>
          </section>
        )}
        <section className="panel gmod-sec">
          <h3><Dumbbell size={16} />{t(lib.length ? L('2 · Drills', '2 · Alıştırmalar') : L('1 · Drills', '1 · Alıştırmalar'))} <span className="mono tiny muted">{drills.filter((u) => topics.get(u.id)?.done).length}/{drills.length}</span></h3>
          <ul className="gmod-list">{drills.map((u) => { const x = topics.get(u.id); return (
            <li key={u.id}><button onClick={() => go('gdrills', u.id)}><span>{t(u.title)}</span><span className="tiny muted mono">{x?.n ? `${Math.round((100 * x.ok) / x.n)}% · ${x.n}` : ''}</span>{x?.done && <span className="tm-done">✓</span>}</button></li>
          ); })}</ul>
        </section>
        <section className="panel gmod-sec">
          <h3><Gauge size={16} />{t(L('Already know it?', 'Zaten biliyor musun?'))}</h3>
          <p className="small muted">{t(L('An optional 5-question placement test. With 4 or more right you can mark the module as known or skip it.', 'İsteğe bağlı 5 soruluk seviye testi. 4 ve üzeri doğruda modülü bildiğin olarak işaretleyebilir ya da atlayabilirsin.'))}</p>
          {placed && <p className="small"><b>{t(Lf('Last placement test: {0}/{1}', 'Son seviye testi: {0}/{1}', placed.ok, placed.n))}</b></p>}
          {known ? <div className="row gap-s"><span className="mstrip-ok">✓ {t(L('Marked as known', 'Bildiğin olarak işaretli'))}</span><button className="btn sm ghost" onClick={() => setKnown(m.id, false)}>{t(L('Undo', 'Geri al'))}</button></div>
            : <button className="btn sm" onClick={() => setPlacing(true)}>{t(L('Start the placement test', 'Seviye testini başlat'))}</button>}
        </section>
        <section className="panel gmod-sec">
          <h3><ClipboardCheck size={16} />{t(L('Test & sheet', 'Sınav ve kart'))}</h3>
          <div className="col gap-s">
            <button className="btn sm ghost" onClick={() => go('gamble', 'test')}><ClipboardCheck size={14} />{t(L('Timed tests', 'Süreli sınavlar'))}</button>
            <button className="btn sm" onClick={() => go('sheet', m.id)}><ScrollText size={14} />{t(L('What you must know', 'Bilmen gerekenler'))}</button>
          </div>
        </section>
      </div>
    </div>
  );
}
