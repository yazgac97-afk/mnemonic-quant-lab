/**
 * Today's training — one tap. Five steps chosen from the learner's own data (lesson recall added 31 Dec 2026):
 *  1. cards that are due (spaced repetition),
 *  2. mistakes whose retry date has come (1 day after a miss, 3 days after one correct retry),
 *  3. the two weakest topics from the mastery map (red, then amber, then not practised lately, then new),
 *  4. one game (gambling app: blackjack or poker trainer, alternating by day; main app: a game screen).
 * Steps with nothing to do are shown as such and skipped. Progress is kept for the day.
 */
import { excludedKey } from '../../core/modprogress';
import { ContinueCard } from '../components/ContinueCard';
import { resumableSessions } from '../../core/resume';
import { useMemo, useState, type ReactNode } from 'react';
import { dueRecalls } from '../../core/recall';
import { RecallRunner } from './Recall';
import { L, Lf, useLang, useT } from '../../i18n';
import { getState, setState, useAppState, type MistakeRecord } from '../../core/store';
import { dayKey, dueMistakes, mastery, pickWeak, reviewSeed, streakDays, type WeakReason } from '../../core/daily';
import { ModuleHeader } from '../components/visual';
import type { Route, ScreenProps } from '../routes';
import { IS_GAMBLE_APP } from '../../appKind';
import { allAnswers, GAMBLE_CANDIDATES, isGambleKey, topicName } from './daily/topics';
import { buildQueue, MemoryCards, userDeck } from './Basics';
import { CASINO_CARDS, ARITH_CARDS } from '../../data/course/gambleCards';
import { CARDS, type MemCard } from '../../data/course/memory';
import { ALL_BOOK_CARDS, chapterTitle } from '../../data/books';
import { COURSES } from '../../data/course';
import { cachedMaker } from '../../engines/gamble/plan';
import { Runner } from './optlab/Runner';
import { genGQ, checkGQ, gAnswerText, TOPIC_BY_ID, type GQ, type GTopic } from '../../engines/gamble/questions';
import { QuestionRunner } from '../components/QuestionRunner';
import { ANY_GEN } from '../../engines/registry';
import { BlackjackTrainer, PokerTrainer } from './gamble/Trainers';
import { Layers, RotateCcw, Target, Gamepad2, Check, ChevronRight, Flame, Map as MapIcon, NotebookPen, Play, CalendarClock } from 'lucide-react';
import './daily/daily.css';

type StepId = 'cards' | 'retry' | 'recall' | 'weak' | 'game';
interface Step {
  id: StepId;
  title: L;
  detail: L;
  minutes: number;
  /** nothing to do today */
  empty?: boolean;
  /** opens another screen instead of running here */
  route?: { r: Route; sub?: string };
}

const isG = (m: MistakeRecord) => !!m.gen?.startsWith('gamble:') && m.seed != null && m.difficulty != null && !!TOPIC_BY_ID[m.gen.slice(7) as GTopic];
const isDrill = (m: MistakeRecord) => !!m.gen && m.seed != null && m.difficulty != null && !!ANY_GEN[m.gen];
const gName = (x: string): [string, string] => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; };
const WHY: Record<WeakReason, L> = { red: L('red', 'kırmızı'), amber: L('amber', 'sarı'), stale: L('not practised lately', 'uzun süredir çalışılmadı'), fresh: L('new topic', 'yeni konu') };
const STARTER_DRILLS = ['mul', 'pctOf', 'fracToDec', 'add'];
const GAME_ROUTES: { r: Route; name: L }[] = [
  { r: 'memory', name: L('Memory Gym', 'Hafıza Spor Salonu') },
  { r: 'floor', name: L('Trading Floor', 'Trading Masası') },
  { r: 'arena', name: L('Market-making simulator', 'Piyasa yapıcılık simülatörü') },
];

/** Everything the plan needs, computed once when the screen opens so the list does not move while you work. */
function makePlan(now: number) {
  const s = getState();
  const m = mastery(allAnswers(s.sessions), now);
  const dayN = Math.floor(now / 86_400_000);
  // built-in deck + the learner's own cards (+ book-academy cards already started, so the academies decide when new ones begin)
  const deck: MemCard[] = [...CARDS, ...(IS_GAMBLE_APP ? [...CASINO_CARDS, ...ARITH_CARDS] : []), ...userDeck(s.userCards), ...(IS_GAMBLE_APP ? [] : ALL_BOOK_CARDS.filter((c) => s.memCards?.[c.id]))];
  const memAll = buildQueue(s.memCards, s.course, false, deck);
  const memQueue = memAll.slice(0, 15);
  const srsDue = s.cards.filter((c) => !c.suspended && c.mem.due <= now).length;
  // 28 Dec 2026: skipped modules and hidden areas stay out of the plan
  const out = (k: string) => excludedKey(s, k);
  const gDue = dueMistakes(s.mistakes, now, (m) => isG(m) && !out(m.gen!)).slice(0, 10);
  const dDue = IS_GAMBLE_APP ? [] : dueMistakes(s.mistakes, now, (m) => isDrill(m) && !out(m.gen!)).slice(0, 10);

  let weak: { key: string; why: WeakReason }[];
  if (IS_GAMBLE_APP) weak = pickWeak(m, GAMBLE_CANDIDATES.filter((k) => !out(k)), 2);
  else {
    const practised = [...m.keys()].filter((k) => ANY_GEN[k] && !out(k));
    weak = pickWeak(m, practised.length >= 2 ? practised : [...practised, ...STARTER_DRILLS.filter((x) => ANY_GEN[x] && !practised.includes(x))], 2);
  }
  const games = GAME_ROUTES.filter((g) => !out(g.r));
  const gamb = (['bj', 'poker'] as const).filter((g) => !out(g === 'bj' ? 'trainer:bj-hard' : 'trainer:poker-outs'));
  const game = IS_GAMBLE_APP ? (gamb.length ? gamb[dayN % gamb.length] : (dayN % 2 === 0 ? 'bj' : 'poker')) : (games.length ? games[dayN % games.length] : GAME_ROUTES[dayN % GAME_ROUTES.length]).r;

  const steps: Step[] = [];
  if (!IS_GAMBLE_APP && srsDue > 0) steps.push({ id: 'cards', title: L('Due reviews', 'Vadesi gelen tekrarlar'), detail: Lf('{0} cards are due in Spaced Repetition.', 'Aralıklı Tekrar’da {0} kartın vadesi geldi.', srsDue), minutes: Math.max(2, Math.round(srsDue * 0.15)), route: { r: 'srs', sub: 'review' } });
  else steps.push({ id: 'cards', title: L('Memory cards', 'Hafıza kartları'), detail: memQueue.length ? Lf('{0} cards (due ones first, then new).', '{0} kart (önce vadesi gelenler, sonra yeniler).', memQueue.length) : L('No card is due right now.', 'Şu an vadesi gelen kart yok.'), minutes: Math.max(1, Math.round(memQueue.length * 0.25)), empty: !memQueue.length });
  const nRetry = gDue.length + dDue.length;
  steps.push({ id: 'retry', title: L('Mistakes due for retry', 'Tekrar zamanı gelen hatalar'), detail: nRetry ? Lf('{0} questions you missed earlier: the same question until you get it right once, then new numbers of the same kind.', 'Daha önce yanlış yaptığın {0} soru: bir kez doğru yapana kadar aynısı, sonra aynı türden yeni sayılar.', nRetry) : L('No mistake is due today.', 'Bugün tekrar zamanı gelen hata yok.'), minutes: Math.max(1, Math.round(nRetry * 0.6)), empty: !nRetry });
  // 31 Dec 2026: lessons due for a short recall check (1, 3, 7, 21, 60 days)
  const nRecall = dueRecalls(s, now).length;
  steps.push({ id: 'recall', title: L('Lesson recall', 'Ders tekrarı'), detail: nRecall ? Lf('{0} lessons you finished come back for a short check.', 'Bitirdiğin {0} ders kısa bir kontrol için geri geldi.', nRecall) : L('No lesson is due for recall today.', 'Bugün tekrarı gelen ders yok.'), minutes: Math.max(1, nRecall * 2), empty: !nRecall });
  steps.push({ id: 'weak', title: L('Your weakest topics', 'En zayıf konuların'), detail: weak.length ? L(weak.map((w) => `${topicName(w.key, 'en')} (${WHY[w.why].en})`).join(' · '), weak.map((w) => `${topicName(w.key, 'tr')} (${WHY[w.why].tr})`).join(' · ')) : L('Nothing to choose from yet.', 'Henüz seçilecek konu yok.'), minutes: 5, empty: !weak.length });
  if (IS_GAMBLE_APP) steps.push({ id: 'game', title: game === 'bj' ? L('Game: blackjack strategy', 'Oyun: blackjack strateji') : L('Game: poker odds', 'Oyun: poker oranları'), detail: game === 'bj' ? L('10 hands against Bollman’s basic-strategy table.', 'Bollman’ın temel strateji tablosuna karşı 10 el.') : L('4 hands: outs, chance by the river, call or fold.', '4 el: out, river’a kadar şans, call ya da fold.'), minutes: 4 });
  else { const g = GAME_ROUTES.find((x) => x.r === game)!; steps.push({ id: 'game', title: Lf('Game: {0}', 'Oyun: {0}', g.name), detail: L('One round of your choice, then come back here.', 'Seçtiğin bir tur, sonra buraya dön.'), minutes: 5, route: { r: g.r } }); }
  return { steps, memLimit: memQueue.length, gDue, dDue, weak, game, deck, nDueCards: deck.filter((c) => s.memCards?.[c.id] && s.memCards[c.id].due <= now).length, nWaiting: memAll.length, nRetry };
}

export default function Today({ go }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const now = useMemo(() => Date.now(), []);
  const today = dayKey(now);
  const daily = useAppState((s) => s.daily);
  const sessions = useAppState((s) => s.sessions);
  const [plan] = useState(() => makePlan(now));
  const [running, setRunning] = useState<StepId | null>(null);
  const [phase, setPhase] = useState(0);
  const done = new Set(daily?.day === today ? daily.done : []);
  // time budget (5 / 15 / 30 / custom minutes): steps that do not fit wait for a longer day
  const budget = useAppState((s) => s.settings.sessionMinutes) || 30;
  const [whyOpen, setWhyOpen] = useState(false);
  const inBudget = useMemo(() => {
    const ok = new Set<StepId>(); let used = 0;
    for (const st of plan.steps) { if (st.empty) continue; if (!ok.size || used + st.minutes <= budget) { ok.add(st.id); used += st.minutes; } }
    return ok;
  }, [plan, budget]);
  const isDone = (s: Step) => done.has(s.id) || !!s.empty || !inBudget.has(s.id);
  const next = plan.steps.find((s) => !isDone(s));
  const markDone = (id: StepId) => setState((s) => { const d = s.daily?.day === today ? s.daily : { day: today, done: [] }; s.daily = { day: today, done: [...new Set([...d.done, id])] }; });
  const finishStep = (id: StepId) => { markDone(id); setRunning(null); setPhase(0); };

  const start = (st: Step) => {
    if (st.route) {
      setState((s) => { const d = s.daily?.day === today ? s.daily : { day: today, done: [] }; s.daily = { ...d, active: st.id }; });
      go(st.route.r, st.route.sub);
      return;
    }
    setRunning(st.id);
  };

  // ── a step running inside this screen
  if (running === 'recall') return <div className="col fade-in basics"><StepBar n={plan.steps.findIndex((x) => x.id === 'recall') + 1} title={t(L('Lesson recall', 'Ders tekrarı'))} onQuit={() => setRunning(null)} /><RecallRunner onDone={() => finishStep('recall')} /></div>;
  if (running === 'cards') return <div className="col fade-in basics"><StepBar n={1} title={t(L('Memory cards', 'Hafıza kartları'))} onQuit={() => setRunning(null)} /><MemoryCards limit={plan.memLimit} deck={plan.deck} titleOf={(id) => (id.startsWith('hor-') || id.startsWith('oak-') || id.startsWith('mis-') || id.startsWith('smi-') ? chapterTitle(id) : id.startsWith('gamble:') && TOPIC_BY_ID[id.slice(7) as GTopic] ? L(TOPIC_BY_ID[id.slice(7) as GTopic].en, TOPIC_BY_ID[id.slice(7) as GTopic].tr) : L(id, id))} onDone={() => finishStep('cards')} /></div>;
  if (running === 'retry') {
    if (phase === 0 && plan.dDue.length) return <QuestionRunner module="math" game="today:retry" mode="learn" gens={[...new Set(plan.dDue.map((m) => m.gen!))]} replay={plan.dDue.map((m) => ({ gen: m.gen!, seed: reviewSeed(m), level: m.difficulty! }))} title={L('Mistake retry', 'Hata tekrarı')} onExit={() => (plan.gDue.length ? setPhase(1) : finishStep('retry'))} />;
    const items = plan.gDue;
    return <Runner<GQ> title={t(L('Mistake retry', 'Hata tekrarı'))} make={(i) => genGQ(items[i].gen!.slice(7) as GTopic, reviewSeed(items[i]), items[i].difficulty!)} count={items.length} game="retry" prefix="gamble" accent="#e8c46a" check={checkGQ} answerOf={gAnswerText} topicName={gName} onExit={() => finishStep('retry')} />;
  }
  if (running === 'weak') {
    const ks = plan.weak.map((w) => w.key);
    if (ks.every(isGambleKey)) {
      const base = now % 1e7;
      return <Runner<GQ> title={t(L('Weakest topics', 'Zayıf konular'))} make={cachedMaker(`weak:${base}:${ks.join(',')}`, ks.map((k) => k.slice(7) as GTopic))} count={8} game="weak" prefix="gamble" accent="#e8c46a" check={checkGQ} answerOf={gAnswerText} topicName={gName} onExit={() => finishStep('weak')} />;
    }
    return <QuestionRunner module="math" game="today:weak" mode="fixed" questionCount={8} gens={ks.filter((k) => ANY_GEN[k])} title={L('Weakest topics', 'Zayıf konular')} onExit={() => finishStep('weak')} />;
  }
  if (running === 'game') return (
    <div className="col fade-in">
      <StepBar n={plan.steps.findIndex((x) => x.id === 'game') + 1} title={t(plan.steps.find((x) => x.id === 'game')!.title)} onQuit={() => setRunning(null)} />
      {plan.game === 'bj' ? <BlackjackTrainer rounds={10} onDone={() => finishStep('game')} /> : <PokerTrainer rounds={4} onDone={() => finishStep('game')} />}
    </div>
  );

  // ── the plan
  const todays = sessions.filter((s) => dayKey(s.startedAt) === today);
  const its = todays.flatMap((s) => s.items);
  const acc = its.length ? its.filter((i) => i.correct).length / its.length : null;
  const streak = streakDays(sessions, now);
  const nDone = plan.steps.filter(isDone).length;
  const allDone = !next;
  const course = getState().course;
  const isNewUser = sessions.length === 0 && !Object.keys(course ?? {}).length;
  const lessonOpen = COURSES.flatMap((c) => c.lessons.map((l) => ({ course: c.id, id: l.id, title: l.title }))).find((l) => course?.[l.id]?.step && !course?.[l.id]?.done);
  const nextLesson = lessonOpen ?? COURSES.flatMap((c) => c.lessons.map((l) => ({ course: c.id, id: l.id, title: l.title }))).find((l) => !course?.[l.id]?.done);
  const hasResume = resumableSessions(sessions).length > 0;
  const icon: Record<StepId, ReactNode> = { cards: <Layers size={18} />, retry: <RotateCcw size={18} />, recall: <CalendarClock size={18} />, weak: <Target size={18} />, game: <Gamepad2 size={18} /> };

  return (
    <div className="col fade-in today">
      <ModuleHeader id="today" chips={[
        { k: t(L('Steps', 'Adım')), v: `${nDone}/${plan.steps.length}` },
        { k: <Flame size={13} />, v: streak },
        { k: t(L('Answered today', 'Bugün cevap')), v: its.length },
        { k: t(L('Accuracy', 'Doğruluk')), v: acc == null ? '—' : `${Math.round(acc * 100)}%` },
      ]} />
      <div className="progress"><div style={{ width: `${(100 * nDone) / plan.steps.length}%` }} /></div>
      <ContinueCard />
      <div className="td-budget row wrap gap-s" role="group" aria-label={t(L('Time for today', 'Bugün için süre'))}>
        <span className="small muted">{t(L('Time today', 'Bugün süre'))}</span>
        {[5, 15, 30].map((m) => <button key={m} className={`btn sm ${budget === m ? 'primary' : ''}`} aria-pressed={budget === m} onClick={() => setState((s) => { s.settings.sessionMinutes = m; })}>{m} {t(L('min', 'dk'))}</button>)}
        <label className="row gap-s small">{t(L('Custom', 'Özel'))}<input className="input mono" type="number" min={5} max={240} style={{ width: 70 }} value={[5, 15, 30].includes(budget) ? '' : budget} placeholder="45" onChange={(e) => { const v = Math.round(Number(e.target.value)); if (v >= 5 && v <= 240) setState((s) => { s.settings.sessionMinutes = v; }); }} /></label>
        <button className="btn sm ghost" aria-expanded={whyOpen} onClick={() => setWhyOpen((x) => !x)}>{t(L('Why?', 'Neden?'))}</button>
      </div>
      {whyOpen && (
        <div className="panel small td-why">
          <ol>
            <li>{t(L('Cards that are due come first: memory fades fastest right after the due time.', 'Vadesi gelen kartlar önce: hafıza en hızlı vade anından sonra silinir.'))}</li>
            <li>{t(L('Then mistakes due today — the same question until you get it right once, then new numbers of the same kind.', 'Sonra bugün zamanı gelen hatalar — bir kez doğru yapana kadar aynı soru, sonra aynı türden yeni sayılar.'))}</li>
            <li>{t(L('Then lessons due for a quick review — a few questions on a lesson you read days ago, so it stays.', 'Sonra tekrarı gelen dersler — günler önce okuduğun bir derse birkaç soru, kalıcı olsun diye.'))}</li>
            <li>{t(L('Then your two weakest topics, picked from your own answers (accuracy and how long since you practised).', 'Sonra kendi cevaplarından seçilen en zayıf iki konu (doğruluk ve en son ne zaman çalıştığın).'))}</li>
            <li>{t(L('A game last, if time allows.', 'Süre kalırsa en sonda bir oyun.'))}</li>
          </ol>
          <div className="faint">{t(Lf('With {0} min today: {1}.', 'Bugün {0} dk ile: {1}.', budget, plan.steps.filter((st) => inBudget.has(st.id)).map((st) => t(st.title)).join(' → ') || '—'))}</div>
        </div>
      )}
      <div className="td-counters">
        <button className="btn sm" onClick={() => go('basics', 'cards')}><Layers size={14} />{t(Lf('This round {0} cards · {1} waiting in total', 'Bu tur {0} kart · Toplam {1} kart bekliyor', plan.memLimit, plan.nWaiting))}</button>
        <button className="btn sm" onClick={() => go('mistakes', 'due')}><RotateCcw size={14} />{t(Lf('{0} mistakes to retry', '{0} hata tekrarı', plan.nRetry))}</button>
        {nextLesson && <button className="btn sm" onClick={() => go('basics', nextLesson.course === 'prob' ? undefined : nextLesson.course)}><ChevronRight size={14} />{t(L('Next study', 'Sıradaki çalışma'))}: {t(nextLesson.title)}</button>}
        <WeekStrip sessions={sessions} now={now} streak={streak} />
      </div>
      {isNewUser && nextLesson && (
        <button className="btn primary td-go" onClick={() => go('basics', nextLesson.course === 'prob' ? undefined : nextLesson.course)}>
          <Play size={18} />
          <span className="td-go-t">{t(L('Start the first lesson', 'İlk derse başla'))}</span>
          <span className="td-go-s">{t(nextLesson.title)}</span>
          <ChevronRight size={18} />
        </button>
      )}
      {!isNewUser && lessonOpen && done.size === 0 && (
        <button className="btn td-go" onClick={() => go('basics', lessonOpen.course === 'prob' ? undefined : lessonOpen.course)}>
          <Play size={18} />
          <span className="td-go-t">{t(L('Continue the lesson', 'Derse devam et'))}</span>
          <span className="td-go-s">{t(lessonOpen.title)}</span>
          <ChevronRight size={18} />
        </button>
      )}
      {allDone && (
        <button className="btn primary td-go" onClick={() => document.querySelector('.td-end')?.scrollIntoView({ behavior: 'smooth' })}>
          <Check size={18} />
          <span className="td-go-t">{t(L('See today’s summary', 'Bugünkü özeti gör'))}</span>
          <ChevronRight size={18} />
        </button>
      )}
      {next && !isNewUser && (
        <button className={`btn ${hasResume ? '' : 'primary'} td-go`} onClick={() => start(next)}>
          <Play size={18} />
          <span className="td-go-t">{done.size === 0 ? t(L('Start training', 'Antrenmana başla')) : t(L('Continue training', 'Antrenmana devam et'))}</span>
          <span className="td-go-s">{t(next.title)} · ~{plan.steps.reduce((a, s) => a + (isDone(s) ? 0 : s.minutes), 0)} {t(L('min', 'dk'))}</span>
          <ChevronRight size={18} />
        </button>
      )}
      <ol className="td-steps">
        {plan.steps.map((s, i) => {
          const later = !s.empty && !inBudget.has(s.id) && !done.has(s.id);
          const d = isDone(s) && !later;
          const active = daily?.day === today && daily.active === s.id;
          return (
            <li key={s.id} className={`td-step ${d ? 'done' : ''} ${later ? 'later' : ''} ${next?.id === s.id ? 'next' : ''}`}>
              <span className="td-n">{d ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
              <span className="td-ico">{icon[s.id]}</span>
              <span className="td-body">
                <span className="td-t">{t(s.title)}</span>
                <span className="td-d">{t(s.detail)}{later ? ` · ${t(L("if time allows", "süre kalırsa"))}` : ""}</span>
              </span>
              <span className="td-act">
                {s.empty ? <span className="small faint">—</span>
                  : active && !done.has(s.id) ? <button className="btn sm primary" onClick={() => { markDone(s.id); setState((st) => { if (st.daily) st.daily.active = undefined; }); }}>{t(L('Done', 'Bitti'))} ✓</button>
                    : <button className={`btn sm ${d ? 'ghost' : ''}`} onClick={() => start(s)}>{d ? t(L('Again', 'Tekrar')) : `~${s.minutes} ${t(L('min', 'dk'))}`}</button>}
              </span>
            </li>
          );
        })}
      </ol>
      {allDone && (
        <div className="panel td-end">
          <Check size={32} strokeWidth={3} className="bx-ok-icon" />
          <h2>{t(L('Today’s training is done', 'Bugünün antrenmanı tamam'))}</h2>
          <p className="small muted">{its.length ? t(Lf('{0} answers today, {1}% correct. Streak: {2} days.', 'Bugün {0} cevap, %{1} doğru. Seri: {2} gün.', its.length, Math.round(100 * (acc ?? 0)), streak)) : t(Lf('Streak: {0} days.', 'Seri: {0} gün.', streak))}</p>
          <div className="row wrap gap-s" style={{ justifyContent: 'center' }}>
            <button className="btn" onClick={() => go('mastery')}><MapIcon size={15} />{t(L('Mastery map', 'Ustalık haritası'))}</button>
            <button className="btn" onClick={() => go('mistakes')}><NotebookPen size={15} />{t(L('Mistake notebook', 'Hata defteri'))}</button>
          </div>
        </div>
      )}
      <div className="row wrap gap-s">
        <button className="btn ghost" onClick={() => go('mastery')}><MapIcon size={15} />{t(L('Mastery map', 'Ustalık haritası'))}</button>
        <button className="btn ghost" onClick={() => go('mistakes')}><NotebookPen size={15} />{t(L('Mistake notebook', 'Hata defteri'))}</button>
      </div>
      <div className="small faint">{lang === 'tr' ? 'Plan kendi verinden seçilir: vadesi gelen kartlar, tekrar zamanı gelen hatalar (yanlıştan 1 gün, bir doğru tekrardan 3 gün sonra), ustalık haritasındaki en zayıf iki konu ve bir oyun.' : 'The plan is chosen from your own data: due cards, mistakes whose retry date has come (1 day after a miss, 3 days after one correct retry), the two weakest topics on the mastery map, and one game.'}</div>
    </div>
  );
}

function StepBar({ n, title, onQuit }: { n: number; title: string; onQuit: () => void }) {
  const t = useT();
  return (
    <div className="q-top">
      <button className="btn sm ghost" data-back onClick={onQuit}>← {t(L('Today', 'Bugün'))}</button>
      <span className="grow" />
      <span className="pill">{t(L('Step', 'Adım'))} {n}/4 · {title}</span>
    </div>
  );
}

/** the last seven days at a glance (31 Dec 2026): a dot for each day with at least one answer, plus the streak */
function WeekStrip({ sessions, now, streak }: { sessions: { startedAt: number; items: unknown[] }[]; now: number; streak: number }) {
  const t = useT();
  const lang = useLang();
  const active = new Set(sessions.filter((x) => x.items.length).map((x) => dayKey(x.startedAt)));
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d; });
  const fmt = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'narrow' });
  return (
    <span className="td-week" aria-label={t(Lf('{0}-day streak', '{0} günlük seri', streak))} title={t(Lf('{0}-day streak', '{0} günlük seri', streak))}>
      <Flame size={14} className={streak ? 'on' : ''} />
      {days.map((d, i) => { const on = active.has(dayKey(d.getTime())); return <span key={i} className={`td-day${on ? ' on' : ''}${i === 6 ? ' today' : ''}`}><i />{fmt.format(d)}</span>; })}
      <b className="mono">{streak}</b>
    </span>
  );
}
