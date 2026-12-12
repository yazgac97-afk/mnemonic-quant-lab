/**
 * Mastery map: every topic coloured from the learner's own answers (≥ 5 answers; accuracy over the last 20:
 * green ≥ 85%, amber ≥ 60%, red below) and how many days since it was last practised. Tap a topic to practise it.
 */
import { useMemo, useState } from 'react';
import { L, Lf, useLang, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { mastery, MIN_ANSWERS, RECENT, STALE_DAYS, type Mastery as M } from '../../core/daily';
import { ModuleHeader } from '../components/visual';
import type { ScreenProps } from '../routes';
import { allAnswers, drillGroups, gambleGroups, isGambleKey, topicName, TRAINERS, type TopicGroup } from './daily/topics';
import { IS_GAMBLE_APP } from '../../appKind';
import { Runner } from './optlab/Runner';
import { genGQ, checkGQ, gAnswerText, TOPIC_BY_ID, type GQ, type GTopic } from '../../engines/gamble/questions';
import { QuestionRunner } from '../components/QuestionRunner';
import { BlackjackTrainer, PokerTrainer } from './gamble/Trainers';
import { Clock, Info } from 'lucide-react';
import { AIButton } from '../components/AIButton';
import './daily/daily.css';

type Filter = 'all' | 'weak' | 'red' | 'amber' | 'green' | 'new' | 'stale';

export function PracticeKey({ k, onExit }: { k: string; onExit: () => void }) {
  const t = useT();
  const lang = useLang();
  const make = useMemo(() => { const base = Date.now() % 1e7; return (i: number) => genGQ(k.slice(7) as GTopic, base + i * 7919, 3); }, [k]);
  if (k.startsWith('trainer:bj')) return <div className="col" style={{ gap: 8 }}><button className="btn sm ghost" data-back onClick={onExit}>← {t(L('Back', 'Geri'))}</button><BlackjackTrainer /></div>;
  if (k.startsWith('trainer:poker')) return <div className="col" style={{ gap: 8 }}><button className="btn sm ghost" data-back onClick={onExit}>← {t(L('Back', 'Geri'))}</button><PokerTrainer /></div>;
  if (isGambleKey(k)) return <Runner<GQ> title={topicName(k, lang)} make={make} game="practice" prefix="gamble" accent="#e8c46a" check={checkGQ} answerOf={gAnswerText} topicName={(x) => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; }} onExit={onExit} />;
  return <QuestionRunner module="math" game={`mastery:${k}`} mode="unlimited" gens={[k]} title={L(topicName(k, 'en'), topicName(k, 'tr'))} onExit={onExit} />;
}

export default function Mastery({ go }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const sessions = useAppState((s) => s.sessions);
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const now = Date.now();
  const m = useMemo(() => mastery(allAnswers(sessions), now), [sessions]);
  const groups: TopicGroup[] = useMemo(() => {
    const gg = gambleGroups();
    if (IS_GAMBLE_APP) return gg;
    // main app: drills first; gambling groups only where something was answered
    return [...drillGroups(), ...gg.filter((g) => g.keys.some((k) => m.has(k)))];
  }, [m]);

  if (open) return <PracticeKey k={open} onExit={() => setOpen(null)} />;

  const all = groups.flatMap((g) => g.keys);
  const st = (k: string): M['status'] => m.get(k)?.status ?? 'new';
  const count = (s: M['status']) => all.filter((k) => st(k) === s).length;
  const stale = all.filter((k) => m.get(k)?.stale);
  const show = (k: string) => filter === 'all' || (filter === 'stale' ? !!m.get(k)?.stale : filter === 'weak' ? st(k) === 'red' || st(k) === 'amber' : st(k) === filter);
  const ago = (d: number) => (d <= 0 ? t(L('today', 'bugün')) : d === 1 ? t(L('yesterday', 'dün')) : t(Lf('{0} days ago', '{0} gün önce', d)));
  // the main app lists only drills you have practised, with the count of the rest
  const visible = (g: TopicGroup) => g.keys.filter((k) => show(k) && (IS_GAMBLE_APP || isGambleKey(k) || TRAINERS[k] || m.has(k)));

  return (
    <div className="col fade-in mastery">
      <ModuleHeader id="mastery" chips={[
        { k: <span className="ms-dot green" />, v: count('green') },
        { k: <span className="ms-dot amber" />, v: count('amber') },
        { k: <span className="ms-dot red" />, v: count('red') },
        { k: <Clock size={13} />, v: stale.length },
      ]} />
      <div className="panel tight small muted">
        {t(Lf('Colour = accuracy over your last {0} answers in that topic: green ≥ 85%, amber ≥ 60%, red below. Grey = fewer than {1} answers yet. The clock marks topics you have not practised for {2}+ days. Tap any topic to practise it.', 'Renk = o konudaki son {0} cevabındaki doğruluk: yeşil ≥ %85, sarı ≥ %60, kırmızı altı. Gri = henüz {1} cevaptan az. Saat işareti {2}+ gündür çalışmadığın konuları gösterir. Çalışmak için herhangi bir konuya dokun.', RECENT, MIN_ANSWERS, STALE_DAYS))}
      </div>
      <div className="tabbar sticky">
        {([['all', L('All', 'Hepsi')], ['weak', L('Weak topics', 'Zayıf konular')], ['red', L('Red', 'Kırmızı')], ['amber', L('Amber', 'Sarı')], ['green', L('Green', 'Yeşil')], ['stale', L('Not practised lately', 'Uzun süredir yok')], ['new', L('Not enough data', 'Az veri')]] as [Filter, L][]).map(([f, n]) => (
          <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{t(n)}</button>
        ))}
      </div>
      {groups.map((g) => {
        const ks = visible(g);
        const hidden = !IS_GAMBLE_APP && !isGambleKey(g.keys[0]) && filter === 'all' ? g.keys.filter((k) => !m.has(k)).length : 0;
        if (!ks.length && !hidden) return null;
        const done = g.keys.filter((k) => st(k) === 'green').length;
        return (
          <section key={g.id} className="col" style={{ gap: 6 }}>
            <div className="row between"><strong>{t(g.name)}</strong><span className="small muted mono">{done}/{g.keys.length}</span></div>
            <div className="ms-bar">{g.keys.map((k) => <i key={k} className={`ms-${st(k)}`} />)}</div>
            <div className="ms-grid">
              {ks.map((k) => {
                const x = m.get(k);
                return (
                  <div key={k} className={`ms-cell-wrap ${info === k ? 'on' : ''}`}>
                    <button className={`ms-cell ms-${st(k)}`} onClick={() => setOpen(k)}>
                      <span className="ms-name">{topicName(k, lang)}</span>
                      <span className="ms-meta mono">
                        {x ? <>{x.status === 'new' ? `${x.n}/${MIN_ANSWERS}` : `${Math.round(100 * x.acc)}%`} · {ago(x.daysSince)}{x.stale && <Clock size={11} />}</> : t(L('not started', 'başlanmadı'))}
                      </span>
                    </button>
                    <button className="ms-info" aria-label={t(L('Why this colour?', 'Neden bu renk?'))} aria-expanded={info === k} onClick={() => setInfo(info === k ? null : k)}><Info size={13} /></button>
                  </div>
                );
              })}
            </div>
            {info && ks.includes(info) && (() => {
              const x = m.get(info);
              const n = x ? Math.min(x.n, RECENT) : 0;
              const k = x ? Math.round(x.acc * n) : 0;
              const why = !x ? t(L('No answers yet.', 'Henüz cevap yok.')) : x.status === 'new' ? t(Lf('Grey: {0} answers so far, colours start at {1}.', 'Gri: şu ana kadar {0} cevap, renkler {1} cevapta başlar.', x.n, MIN_ANSWERS)) : t(Lf('{0} correct of your last {1} answers = {2}% → {3}.', 'Son {1} cevabından {0} doğru = %{2} → {3}.', k, n, Math.round(100 * x.acc), st(info) === 'green' ? t(L('green (≥ 85%)', 'yeşil (≥ %85)')) : st(info) === 'amber' ? t(L('amber (60–84.99%)', 'sarı (%60–84.99)')) : t(L('red (< 60%)', 'kırmızı (< %60)'))));
              return (
                <div className="panel tight col" style={{ gap: 6 }}>
                  <strong className="small">{topicName(info, lang)}</strong>
                  <div className="small">{why}{x?.stale ? ' ' + t(Lf('Last practised {0} days ago.', 'En son {0} gün önce çalışıldı.', Math.round(x.daysSince ?? 0))) : ''}</div>
                  <div className="row wrap gap-s">
                    <button className="btn sm primary" onClick={() => setOpen(info)}>{t(L('Practise this topic', 'Bu konuyu çalış'))}</button>
                  </div>
                  <AIButton label={L('How should I study this topic?', 'Bu konuyu nasıl çalışayım?')} context={`Topic: ${topicName(info, 'en')}\nAnswers counted: ${x?.n ?? 0} (last ${RECENT} used). Accuracy: ${x ? Math.round(100 * x.acc) + '%' : 'n/a'}. Status: ${st(info)}. Days since last practice: ${x?.daysSince ?? 'n/a'}.`} suggestions={[t(L('Give me a short study plan for this topic', 'Bu konu için kısa bir çalışma planı ver'))]} />
                </div>
              );
            })()}
            {hidden > 0 && <div className="small faint">{t(Lf('+ {0} drills not started yet', '+ henüz başlanmamış {0} alıştırma', hidden))}</div>}
          </section>
        );
      })}
      <button className="btn primary" onClick={() => go('today')}>{t(L('Start today’s training', 'Bugünün antrenmanını başlat'))} →</button>
    </div>
  );
}
