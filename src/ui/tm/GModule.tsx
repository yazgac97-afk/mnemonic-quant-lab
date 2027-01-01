/**
 * Game module page (28 Dec 2026; one template since 29 Dec 2026): everything of one game in one place, as numbered
 * steps with their status — 1 Learn (book lessons) → 2 Practise (drills) → 3 Test yourself (optional placement test,
 * timed tests) → 4 "What you must know" — and one primary button that goes to the next unfinished unit.
 * The module strip above shows the breadcrumb, progress, previous / next and the Skip menu.
 */
import { useMemo, useState } from 'react';
import { ExplorerPanel, GROUP_EXPLORERS } from '../components/Explorers';
import { FractionFacts } from '../components/FractionFacts';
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
  const progress = useAppState((s) => s.progress);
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

  // 29 Dec 2026: one template — numbered steps with their status, one "next" action, the sheet once (as the last step)
  const libDone = lib.filter((u) => read.has(u.id)).length;
  const drillDone = drills.filter((u) => topics.get(u.id)?.done).length;
  const sheetSeen = !!progress?.sheetSeen?.[m.id];
  const nextLib = lib.find((u) => !read.has(u.id));
  const nextDrill = drills.find((u) => !topics.get(u.id)?.done);
  const nextUnit = nextLib ?? nextDrill;
  const nextId = nextUnit?.id;
  const stepState = (d: number, n: number) => (n && d === n ? 'done' : d > 0 ? 'started' : 'new');
  const badge = (st: string) => <span className={`gmod-st ${st}`}>{t(st === 'done' ? L('done', 'bitti') : st === 'started' ? L('in progress', 'devam') : L('new', 'yeni'))}</span>;
  let n = 0;
  const step = () => <span className="gmod-num">{++n}</span>;
  const primary = nextUnit
    ? { label: L(`${libDone + drillDone ? 'Continue' : 'Start'}: ${nextUnit.title.en}`, `${libDone + drillDone ? 'Devam et' : 'Başla'}: ${nextUnit.title.tr}`), on: () => (nextUnit.kind === 'library' ? go('gamble', `lesson:${nextUnit.id}`) : go('gdrills', nextUnit.id)) }
    : { label: sheetSeen ? L('Review the sheet', 'Kartı tekrar oku') : L('Last step: read “What you must know”', 'Son adım: “Bilmen gerekenler”i oku'), on: () => go('sheet', m.id) };
  return (
    <div className="tm-sw gmod">
      <Head title={t(m.title)} lead={t(m.blurb)} crumb={{ label: L('Modules', 'Modüller'), onClick: () => go('gcourses') }} />
      <button className="btn primary gmod-next" onClick={primary.on}>{t(primary.label).replace(/^([^:]+: )[\d.–]+\s/, '$1')} →</button>
      <ol className="gmod-steps">
        {lib.length > 0 && (
          <li className="panel gmod-sec">
            <h3>{step()}<BookOpen size={16} />{t(L('Learn — book lessons', 'Öğren — kitap dersleri'))} <span className="mono tiny muted">{libDone}/{lib.length}</span>{badge(stepState(libDone, lib.length))}</h3>
            <ul className="gmod-list">{lib.map((u, i) => (
              <li key={u.id} className={u.id === nextId ? 'is-next' : ''}><button onClick={() => go('gamble', `lesson:${u.id}`)}><span className="mono gmod-n">{nums[i]}</span><span>{u.title[lang].replace(/^([\d.–]+\s|\d+ · )/, '')}</span>{u.id === nextId && <span className="gmod-here">{t(L('next', 'sıradaki'))}</span>}{read.has(u.id) && <span className="tm-done">✓</span>}</button></li>
            ))}</ul>
          </li>
        )}
        <li className="panel gmod-sec">
          <h3>{step()}<Dumbbell size={16} />{t(L('Practise — drills', 'Çalış — alıştırmalar'))} <span className="mono tiny muted">{drillDone}/{drills.length}</span>{badge(stepState(drillDone, drills.length))}</h3>
          <ul className="gmod-list">{drills.map((u) => { const x = topics.get(u.id); return (
            <li key={u.id} className={u.id === nextId ? 'is-next' : ''}><button onClick={() => go('gdrills', u.id)}><span>{t(u.title)}</span>{u.id === nextId && <span className="gmod-here">{t(L('next', 'sıradaki'))}</span>}<span className="tiny muted mono">{x?.n ? `${Math.round((100 * x.ok) / x.n)}% · ${x.n}` : ''}</span>{x?.done && <span className="tm-done">✓</span>}</button></li>
          ); })}</ul>
        </li>
        <li className="panel gmod-sec">
          <h3>{step()}<ClipboardCheck size={16} />{t(L('Test yourself (optional)', 'Kendini sına (isteğe bağlı)'))}{known && badge('done')}</h3>
          <p className="small muted">{t(L('A 5-question placement test: with 4 or more right you can count the module as known. The timed tests mix every topic without hints.', '5 soruluk seviye testi: 4 ve üzeri doğruda modülü bildiğin olarak sayabilirsin. Süreli sınavlar bütün konuları ipucusuz karıştırır.'))}</p>
          {placed && <p className="small"><b>{t(Lf('Last placement test: {0}/{1}', 'Son seviye testi: {0}/{1}', placed.ok, placed.n))}</b></p>}
          <div className="row gap-s wrap">
            {known ? <><span className="mstrip-ok">✓ {t(L('Marked as known', 'Bildiğin olarak işaretli'))}</span><button className="btn sm ghost" onClick={() => setKnown(m.id, false)}>{t(L('Undo', 'Geri al'))}</button></>
              : <button className="btn sm" onClick={() => setPlacing(true)}><Gauge size={14} />{t(L('Placement test', 'Seviye testi'))}</button>}
            <button className="btn sm ghost" onClick={() => go('gamble', 'test')}><ClipboardCheck size={14} />{t(L('Timed tests', 'Süreli sınavlar'))}</button>
          </div>
        </li>
        <li className={`panel gmod-sec ${!nextUnit && !sheetSeen ? 'is-next' : ''}`}>
          <h3>{step()}<ScrollText size={16} />{t(L('What you must know', 'Bilmen gerekenler'))}{badge(sheetSeen ? 'done' : 'new')}</h3>
          <p className="small muted">{t(L('Tricks, mental formulas, formulas, worked examples and common mistakes — reading it closes the module.', 'Trickler, zihinden formüller, formüller, çözümlü örnekler ve sık hatalar — okuyunca modül kapanır.'))}</p>
          <button className="btn sm" onClick={() => go('sheet', m.id)}><ScrollText size={14} />{t(sheetSeen ? L('Read again', 'Tekrar oku') : L('Open the sheet', 'Kartı aç'))}</button>
        </li>
      </ol>
      {/* 31 Dec 2026: live calculators for this game — move a slider, watch the numbers */}
      {(GROUP_EXPLORERS[sub ?? ''] ?? []).length > 0 && <ExplorerPanel ids={GROUP_EXPLORERS[sub ?? '']} />}
      {sub === 'arith' && <FractionFacts onDrill={() => go('gdrills', 'ar-frac')} />}
    </div>
  );
}
