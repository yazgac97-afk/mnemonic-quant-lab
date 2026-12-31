/**
 * Gambling Math Lab: Bollman, Mathematics of the Big Four Casino Table Games, and Dittmar, Practical Poker Math.
 * Lessons (paraphrased, English), generated practice and tests with worked solutions, rationale and an AI tutor,
 * and exact calculators. Every number in questions and tools is computed by the engine in engines/gamble.
 */
import { ContinueCard } from '../components/ContinueCard';
import { TM_NAV } from '../tm/mode';
import { Head } from '../tm/kit';
const TM_TITLE: Record<'learn' | 'practice' | 'test' | 'tools' | 'sim', L> = {
  learn: L('Topic library', 'Konu kütüphanesi'), practice: L('Mixed practice', 'Karışık alıştırma'), test: L('Tests', 'Sınavlar'), tools: L('Calculators', 'Hesaplayıcılar'), sim: L('Simulators', 'Simülatörler'),
};
const TM_LEAD: Record<'learn' | 'practice' | 'test' | 'tools' | 'sim', L> = {
  learn: L('Bollman and Dittmar, lesson by lesson, each with its practice.', 'Bollman ve Dittmar, ders ders, her biri alıştırmasıyla.'),
  practice: L('Pick several topics and practise them together.', 'Birkaç konu seç ve birlikte çalış.'),
  test: L('Timed tests without hints or pauses; explanations only at the end.', 'İpucu ve duraklatma olmayan süreli sınavlar; açıklamalar yalnızca sonda.'),
  tools: L('Exact numbers for any bet, computed by the app’s engine.', 'Her bahis için kesin değerler, uygulamanın motoruyla hesaplanır.'),
  sim: L('Blackjack basic strategy, poker outs and a bankroll simulator.', 'Blackjack temel strateji, poker out’ları ve kasa simülatörü.'),
};
import { useMemo, useState, useCallback } from 'react';
import { L, useLang, useT } from '../../i18n';
import { QuickCheck } from '../components/QuickCheck';
import { LabHero, ChapterCard, SectionHead, GameTile, LessonReader, useRead, readMinutes, DoneTag } from '../components/LabHero';
import { doneWhere } from '../../core/doneMarks';
import { varietyMaker } from '../../engines/gamble/plan';
import { Calculator, Sigma, CircleDot, Dices, Crown, Spade, Club, Diamond, Shuffle, GraduationCap, ChevronRight, Grid3x3, Sun, Scale } from 'lucide-react';
import { COURSES } from '../../data/course';
import type { ReactNode } from 'react';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { type GLesson } from '../../data/books/gambling/bollman';
import { LIBRARY, LESSON_GAME, uniqueNumbers } from '../../data/books/gambling/library';
import { DITTMAR_TABLES } from '../../data/books/gambling/dittmar';
import { tableText } from '../../engines/gamble/questions';
import { localLesson } from '../../data/books/gambling/tr';
import { TOPICS, TOPIC_BY_ID, GROUP_NAME, genGQ, checkGQ, gAnswerText, type GTopic, type GGroup, type GQ } from '../../engines/gamble/questions';
import { baccarat, bacEV, dealerDist, pHit, oddsAgainst, ways2d6, passWin, passWithOddsHA, pNatural } from '../../engines/gamble/math';
import { Runner } from './optlab/Runner';
import { BlackjackTrainer, PokerTrainer, BankrollSim } from './gamble/Trainers';
import { ExamRunner, ExamReview, ExamHistory, startExam } from './gamble/Exam';
import { RouletteCalc, CrapsCalc } from './gamble/Calcs';
import type { ExamRecord } from '../../core/store';

type Tab = 'learn' | 'practice' | 'test' | 'tools' | 'sim';
/** Bollman's chapter overviews, each followed by its section-by-section variation lessons, then Dittmar. */
/** Bollman in section order (overview lessons and the point-by-point variations interleaved), then Dittmar. */
const LESSONS: GLesson[] = LIBRARY;
const GROUPS: GGroup[] = ['arith', 'prob', 'combi', 'roulette', 'craps', 'baccarat', 'blackjack', 'holdem', 'omaha'];
// “Everything” mixes the casino topics; arithmetic has its own drills
const ALL = TOPICS.filter((x) => x.group !== 'arith').map((x) => x.id);
const pc = (x: number, d = 2) => `${(100 * x).toFixed(d)}%`;
import { ACCENT, rebuildGQ } from './gamble/rebuild';
const GAME: Record<GGroup, { icon: ReactNode; color: string; sub: [string, string] }> = {
  arith: { icon: <Calculator size={18} />, color: '#b8c4d6', sub: ['+ − × ÷, integers, decimals', '+ − × ÷, tam sayılar, ondalıklar'] },
  prob: { icon: <Sigma size={18} />, color: '#9db4ff', sub: ['Rules, counting, EV, binomial', 'Kurallar, sayma, BD, binom'] },
  combi: { icon: <Grid3x3 size={18} />, color: '#7fd1b9', sub: ['Count, choose, lotto, binomial', 'Say, seç, loto, binom'] },
  roulette: { icon: <CircleDot size={18} />, color: '#e0676b', sub: ['Edges, zeros, systems', 'Avantaj, sıfırlar, sistemler'] },
  craps: { icon: <Dices size={18} />, color: '#f0a35e', sub: ['Line, odds, props', 'Line, odds, prop bahisler'] },
  baccarat: { icon: <Crown size={18} />, color: '#c79bff', sub: ['Tableau, edges, side bets', 'Tablo, avantaj, yan bahis'] },
  blackjack: { icon: <Spade size={18} />, color: '#5fbf8a', sub: ['Strategy, counting, rules', 'Strateji, sayım, kurallar'] },
  holdem: { icon: <Club size={18} />, color: '#4fc3d9', sub: ['Outs, pot odds, flops', 'Out, pot oranı, flop'] },
  omaha: { icon: <Diamond size={18} />, color: '#e8c46a', sub: ['Hi-Lo hands and draws', 'Hi-Lo eller ve çekişler'] },
  betting: { icon: <Scale size={18} />, color: '#f2c94c', sub: ['Odds, margin, Kelly, variance, ruin', 'Oran, marj, Kelly, varyans, iflas'] },
};

export default function Gamble({ go, sub }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const tab: Tab = sub === 'practice' || sub === 'test' || sub === 'tools' || sub === 'sim' ? sub : 'learn';
  const setTab = (v: Tab) => go('gamble', v === 'learn' ? undefined : v);
  const course = useAppState((s) => s.course);
  // the first course with an unfinished lesson (probability first, then combinatorics)
  const nextC = COURSES.map((c) => ({ c, i: c.lessons.findIndex((l) => !course?.[l.id]?.done) })).find((x) => x.i >= 0);
  const [lesson, setLesson0] = useState<GLesson | null>(() => (sub?.startsWith('lesson:') ? LESSONS.find((l) => l.id === sub.slice(7)) ?? null : null));
  // opened from a module page: Back returns there
  const fromModule = sub?.startsWith('lesson:');
  const setLesson = (l: GLesson | null) => { if (!l && fromModule) { go('gmodule', LESSON_GAME(lesson ?? LESSONS[0])); return; } setLesson0(l); };
  const [topics, setTopics] = useState<GTopic[]>([...ALL]);
  const [run, setRun] = useState<null | { kind: 'practice' | 'test'; topics: GTopic[]; title: string }>(null);
  const activeExam = useAppState((s) => s.gexam?.active);
  const [inExam, setInExam] = useState(false);
  const [review, setReview] = useState<ExamRecord | null>(null);
  const [testView, setTestView] = useState<'final' | 'topics' | 'history'>('final');
  const exitExam = useCallback(() => setInExam(false), []);
  const begin = (title: string, topics: GTopic[]) => { startExam('gamble', title, topics); setInExam(true); };
  const sessions = useAppState((s) => s.sessions.filter((x) => x.game.startsWith('gamble:')));
  const answered = sessions.reduce((a, s) => a + s.items.length, 0);
  const correct = sessions.reduce((a, s) => a + s.items.filter((i) => i.correct).length, 0);
  const [read, markRead] = useRead();
  const accBy = useMemo(() => {
    const m = new Map<GGroup, { n: number; k: number }>();
    for (const se of sessions) for (const it of se.items) { const g = TOPIC_BY_ID[it.category as GTopic]?.group; if (!g) continue; const x = m.get(g) ?? { n: 0, k: 0 }; x.n++; if (it.correct) x.k++; m.set(g, x); }
    return m;
  }, [sessions]);
  // ✓ done marks: practice sessions that answered a topic of the group (any session that saved answers)
  const doneBy = useMemo(() => {
    const m = new Map<GGroup, { times: number; last: number }>();
    for (const se of sessions) {
      if (!se.items.length) continue;
      const gs = new Set(se.items.map((it) => TOPIC_BY_ID[it.category as GTopic]?.group).filter(Boolean) as GGroup[]);
      for (const g of gs) { const x = m.get(g) ?? { times: 0, last: 0 }; x.times++; x.last = Math.max(x.last, se.startedAt + se.durationMs); m.set(g, x); }
    }
    return m;
  }, [sessions]);
  const doneAll = useMemo(() => { const xs = sessions.filter((s) => s.items.length && s.game === 'gamble:practice'); return xs.length ? { times: xs.length, last: Math.max(...xs.map((s) => s.startedAt + s.durationMs)) } : null; }, [sessions]);

  const make = useMemo(() => {
    if (!run) return (_i: number) => genGQ('dice-sum', 1);
    // shuffled topic rounds, rotating question types, no recently seen wording (see engines/gamble/plan.ts)
    return varietyMaker(run.topics.length ? run.topics : ALL, 3);
  }, [run]);
  const name = (x: string): [string, string] => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; };

  if (review) return <ExamReview rec={review} onExit={() => setReview(null)} />;
  if (inExam) return <ExamRunner onExit={exitExam} />;
  if (run) return <Runner<GQ> title={run.title} make={make} count={run.kind === 'test' ? 20 : undefined} timed={run.kind === 'test'} game={run.kind} prefix="gamble" accent={ACCENT} check={checkGQ} answerOf={gAnswerText} topicName={name} resumeProps={{ kind: run.kind, topics: run.topics, title: run.title }} rebuild={rebuildGQ} onExit={() => setRun(null)} />;
  if (lesson) {
    const j = LESSONS.findIndex((x) => x.id === lesson.id);
    const pv = LESSONS[j - 1], nx = LESSONS[j + 1];
    const lo = localLesson(lesson, lang);
    return (
      <div style={{ ['--lab-accent' as string]: GAME[LESSON_GAME(lesson)].color }}>
        <LessonReader group={lo.group} title={lo.title} md={lo.md} onBack={() => setLesson(null)} onRead={() => markRead(lesson.id)}
          prev={pv ? { title: localLesson(pv, lang).title, go: () => setLesson(pv) } : undefined} next={nx ? { title: localLesson(nx, lang).title, go: () => setLesson(nx) } : undefined}
          practice={lesson.practice?.length ? () => setRun({ kind: 'practice', topics: lesson.practice as GTopic[], title: lo.title }) : undefined}
          check={lesson.practice?.length ? <QuickCheck key={lesson.id} recallKey={`lib:${lesson.id}`} kind="lib" title={L(localLesson(lesson, 'en').title, localLesson(lesson, 'tr').title)} route="gamble" sub={`lesson:${lesson.id}`} topics={lesson.practice} /> : undefined} />
      </div>
    );
  }

  const tabs: { v: Tab; label: string }[] = [
    { v: 'learn', label: t(L('Topic library', 'Konu kütüphanesi')) }, { v: 'practice', label: t(L('Practice', 'Alıştırma')) },
    { v: 'test', label: t(L('Test', 'Test')) }, { v: 'tools', label: t(L('Calculators', 'Hesaplayıcılar')) },
    { v: 'sim', label: t(L('Trainers', 'Simülatörler')) },
  ];
  return (
    <div className="col fade-in">
      {TM_NAV ? (
        <Head title={t(TM_TITLE[tab])} lead={t(TM_LEAD[tab])} />
      ) : (<>
      <LabHero id="gamble" theme="felt" compact={tab !== 'learn'} sub="Bollman · Dittmar" accuracy={answered ? correct / answered : null} stats={[
        { k: t(L('Read', 'Okunan')), v: `${LESSONS.filter((l) => read.has(l.id)).length}/${LESSONS.length}` },
        { k: t(L('Answered', 'Cevap')), v: answered },
        { k: t(L('Question types', 'Soru türü')), v: TOPICS.length },
      ]} about={t(L('Built from Bollman, Mathematics of the Big Four Casino Table Games (2021) and Dittmar, Practical Poker Math (2008). Lessons are paraphrased in English (the books’ language), with an app-made Turkish version. Every answer, solution step and calculator value is computed by exact engines (dice and card enumeration, an 8-deck baccarat enumeration, a recursive dealer model); Dittmar’s table drill uses the book’s printed odds.', 'Bollman, Mathematics of the Big Four Casino Table Games (2021) ve Dittmar, Practical Poker Math (2008) kitaplarından. Dersler kitapların İngilizce metninden özetlenmiş, uygulama tarafından Türkçeye aktarılmıştır (yayımlanmış bir çeviri değildir); sayılar ve formüller İngilizce derslerle aynıdır. Her cevap, çözüm adımı ve hesaplayıcı değeri kesin motorlarla hesaplanır; Dittmar tablo alıştırması kitabın basılı oranlarını kullanır.'))} />
      <ContinueCard />
      <div className="tabbar sticky">{tabs.map((x) => <button key={x.v} className={tab === x.v ? 'on' : ''} onClick={() => setTab(x.v)}>{x.label}</button>)}</div>
      </>)}

      {!TM_NAV && (tab === 'learn' || tab === 'practice') && (
        <button className="bx-home" onClick={() => go('today')}>
          <Sun size={26} color="var(--accent-primary)" />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <span className="bx-home-t">{t(L('Today’s training', 'Bugünün antrenmanı'))}</span>
            <span className="bx-home-s">{t(L('Cards → mistakes to retry → weakest topics → one game', 'Kartlar → tekrar edilecek hatalar → zayıf konular → bir oyun'))}</span>
          </span>
          <span className="bx-home-cta">{t(L('Start', 'Başla'))}<ChevronRight size={16} /></span>
        </button>
      )}
      {tab === 'learn' && nextC && (
        <button className="bx-home" onClick={() => go('basics', nextC.c.id === 'prob' ? undefined : nextC.c.id)}>
          <GraduationCap size={26} color="var(--accent-primary)" />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <span className="bx-home-t">{nextC.c.id === 'prob' ? t(L('New to probability? Start here', 'Olasılıkta yeni misin? Buradan başla')) : t(L('Next: the counting toolkit', 'Sıradaki: sayma araçları'))} · {nextC.i + 1}/{nextC.c.lessons.length}</span>
            <span className="bx-home-s">{t(nextC.c.title)}: {t(nextC.c.lessons[nextC.i].title)}</span>
          </span>
          <span className="bx-home-cta">{nextC.i > 0 || course?.[nextC.c.lessons[0].id]?.step ? t(L('Continue', 'Devam et')) : t(L('Start', 'Başla'))}<ChevronRight size={16} /></span>
        </button>
      )}
      {tab === 'learn' && GROUPS.map((g) => {
        const ls = LESSONS.filter((l) => LESSON_GAME(l) === g);
        if (!ls.length) return null;
        return (
          <div key={g} className="col" style={{ gap: 7, ['--lab-accent' as string]: GAME[g].color }}>
            <SectionHead icon={GAME[g].icon} color={GAME[g].color} title={GROUP_NAME[g][lang === 'tr' ? 1 : 0]} right={<span className="small muted">{ls.filter((l) => read.has(l.id)).length}/{ls.length}</span>} />
            <div className="chaps">
              {ls.map((l0, li) => {
                const l = localLesson(l0, lang);
                const num = uniqueNumbers(ls.map((x) => x.title))[li];
                return <ChapterCard key={l.id} n={num} title={l.title.replace(/^([\d.–]+\s|\d+ · )/, '')} meta={`${l.group.split(' — ')[0]} · ${readMinutes(l.md)} ${t(L('min', 'dk'))}${l.practice?.length ? ` · ${l.practice.length} ${t(L('drills', 'alıştırma'))}` : ''}`} done={read.has(l.id)} onClick={() => setLesson(l0)} />;
              })}
            </div>
          </div>
        );
      })}

      {tab === 'practice' && (
        <div className="col" style={{ gap: 10 }}>
          <div className="tiles">
            {GROUPS.map((g) => {
              const xs = TOPICS.filter((x) => x.group === g), a = accBy.get(g);
              return <GameTile key={g} icon={GAME[g].icon} color={GAME[g].color} name={GROUP_NAME[g][lang === 'tr' ? 1 : 0]} sub={GAME[g].sub[lang === 'tr' ? 1 : 0]} acc={a ? a.k / a.n : null} n={xs.length} done={doneBy.get(g) ?? null}
                onClick={() => setRun({ kind: 'practice', topics: xs.map((x) => x.id), title: GROUP_NAME[g][lang === 'tr' ? 1 : 0] })} />;
            })}
            <GameTile icon={<Shuffle size={18} />} color={ACCENT} name={t(L('Everything', 'Hepsi'))} sub={t(L('Random mix of all topics', 'Tüm konulardan karışık'))} acc={answered ? correct / answered : null} n={TOPICS.length} done={doneAll} onClick={() => setRun({ kind: 'practice', topics: ALL, title: t(L('Practice — everything', 'Alıştırma — hepsi')) })} />
          </div>
          <details className="panel tight custom-mix">
            <summary><strong>{t(L('Custom mix', 'Özel karışım'))}</strong> <span className="small muted">· {topics.length} {t(L('topics selected', 'konu seçili'))}</span></summary>
            <div className="col" style={{ gap: 10, marginTop: 10 }}>
              {GROUPS.map((g) => {
                const xs = TOPICS.filter((x) => x.group === g);
                const allOn = xs.every((x) => topics.includes(x.id));
                return (
                  <div key={g} className="col" style={{ gap: 6 }}>
                    <div className="row between"><span className="small" style={{ color: GAME[g].color, fontWeight: 700 }}>{GROUP_NAME[g][lang === 'tr' ? 1 : 0]}</span>
                      <button className="btn sm ghost" onClick={() => setTopics(allOn ? topics.filter((y) => !xs.some((x) => x.id === y)) : [...new Set([...topics, ...xs.map((x) => x.id)])])}>{allOn ? t(L('none', 'hiçbiri')) : t(L('all', 'hepsi'))}</button></div>
                    <div className="reveal" style={{ marginTop: 0 }}>
                      {xs.map((x) => { const on = topics.includes(x.id); return <button key={x.id} className={on ? 'on' : ''} onClick={() => setTopics(on ? topics.filter((y) => y !== x.id) : [...topics, x.id])}>{lang === 'tr' ? x.tr : x.en}</button>; })}
                    </div>
                  </div>
                );
              })}
              <button className="btn primary next-btn" disabled={!topics.length} onClick={() => setRun({ kind: 'practice', topics, title: t(L('Practice — custom mix', 'Alıştırma — özel karışım')) })}>{t(L('Start custom mix', 'Özel karışımı başlat'))} ({topics.length}) →</button>
            </div>
          </details>
          <div className="small muted">{t(L('Endless generated questions. After each answer open the worked solution, the rationale, or ask the AI tutor about that exact question.', 'Sonsuz üretilmiş soru. Her cevaptan sonra çözümü, gerekçeyi açın ya da YZ eğitmene o soruyu sorun.'))}</div>
        </div>
      )}

      {tab === 'test' && (
        <div className="col" style={{ gap: 10 }}>
          {activeExam && (
            <button className="btn primary bx-continue" onClick={() => setInExam(true)}>
              <span>{t(L('Continue your test', 'Teste devam et'))}</span>
              <span className="bx-continue-sub">{activeExam.title} · {activeExam.answers.filter((a) => a !== null && a !== '').length}/{activeExam.items.length}</span>
              <ChevronRight size={20} />
            </button>
          )}
          <div className="seg" role="tablist">
            {([['final', L('Final exam', 'Final sınavı')], ['topics', L('Topic tests', 'Konu testleri')], ['history', L('History', 'Geçmiş')]] as const).map(([k, lb]) => (
              <button key={k} role="tab" aria-selected={testView === k} className={testView === k ? 'on' : ''} onClick={() => setTestView(k)}>{t(lb)}</button>
            ))}
          </div>
          <div className="small muted" style={{ padding: '0 2px' }}>{t(L('20 questions fixed at the start. Move back and forward, flag questions to check later; answers and solutions open after you submit. Your test is saved if you leave.', 'Başta sabitlenen 20 soru. İleri geri gidebilir, sonra bakmak için işaretleyebilirsin; cevaplar ve çözümler teslimden sonra açılır. Çıkarsan testin kaydedilir.'))}</div>
          {activeExam && testView !== 'history' && <div className="small" style={{ color: 'var(--status-warning)' }}>{t(L('Starting a new test replaces the unfinished one.', 'Yeni test başlatmak bitmemiş testin yerini alır.'))}</div>}
          {testView === 'final' && (
            <div className="tiles">
              <GameTile icon={<Shuffle size={18} />} color={ACCENT} name={t(L('Final exam', 'Final sınavı'))} sub={t(L('All games, 20 questions', 'Tüm oyunlar, 20 soru'))} acc={answered ? correct / answered : null} n={20} onClick={() => begin(t(L('Final exam', 'Final sınavı')), ALL)} />
            </div>
          )}
          {testView === 'topics' && (
            <div className="tiles">
              {GROUPS.map((g) => { const a = accBy.get(g); return <GameTile key={g} icon={GAME[g].icon} color={GAME[g].color} name={GROUP_NAME[g][lang === 'tr' ? 1 : 0]} sub={t(L('20-question test', '20 soruluk test'))} acc={a ? a.k / a.n : null} n={20} onClick={() => begin(`${t(L('Test', 'Test'))} — ${GROUP_NAME[g][lang === 'tr' ? 1 : 0]}`, TOPICS.filter((x) => x.group === g).map((x) => x.id))} />; })}
            </div>
          )}
          {testView === 'history' && <ExamHistory onOpen={setReview} />}
        </div>
      )}

      {tab === 'tools' && <Tools />}
      {tab === 'sim' && <Sims />}
    </div>
  );
}

function Sims() {
  const t = useT();
  const [w, setW] = useState<'bj' | 'poker' | 'bank'>('bj');
  const ss = useAppState((s) => s.sessions);
  const dn = (game: string) => doneWhere(ss, (s) => s.game === game);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
        {dn('gamble:bj-trainer') && <span className="small">{t(L('Blackjack', 'Blackjack'))}: <DoneTag info={dn('gamble:bj-trainer')} /></span>}
        {dn('gamble:poker-trainer') && <span className="small">{t(L('Poker', 'Poker'))}: <DoneTag info={dn('gamble:poker-trainer')} /></span>}
      </div>
      <div className="tabbar">
        <button className={w === 'bj' ? 'on' : ''} onClick={() => setW('bj')}>{t(L('Blackjack strategy', 'Blackjack strateji'))}</button>
        <button className={w === 'poker' ? 'on' : ''} onClick={() => setW('poker')}>{t(L('Poker odds', 'Poker oranları'))}</button>
        <button className={w === 'bank' ? 'on' : ''} onClick={() => setW('bank')}>{t(L('Bankroll & Kelly', 'Kasa ve Kelly'))}</button>
      </div>
      {w === 'bj' && <BlackjackTrainer />}
      {w === 'poker' && <PokerTrainer />}
      {w === 'bank' && <BankrollSim />}
    </div>
  );
}

function Tools() {
  const t = useT();
  const [outs, setOuts] = useState(9);
  const [pot, setPot] = useState(100);
  const [bet, setBet] = useState(50);
  const [decks, setDecks] = useState(8);
  const [h17, setH17] = useState(false);
  const bac = baccarat(decks), ev = bacEV(decks);
  const turn = outs / 47, both = pHit(outs, 47, 2), river = outs / 46;
  const need = bet / (pot + 2 * bet);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="panel col" style={{ gap: 8 }}>
        <strong>{t(L('Hold’em outs & pot odds', 'Hold’em out ve pot oranı'))}</strong>
        <div className="sliders">
          <label><span>{t(L('Outs', 'Out'))} <b className="mono">{outs}</b></span><input type="range" min={1} max={20} value={outs} onChange={(e) => setOuts(+e.target.value)} /></label>
          <label><span>{t(L('Pot before bet', 'Bahis öncesi pot'))} <b className="mono">{pot}</b></span><input type="range" min={10} max={500} step={10} value={pot} onChange={(e) => setPot(+e.target.value)} /></label>
          <label><span>{t(L('Bet to call', 'Call tutarı'))} <b className="mono">{bet}</b></span><input type="range" min={5} max={300} step={5} value={bet} onChange={(e) => setBet(+e.target.value)} /></label>
        </div>
        <div className="facts">
          <div className="fact"><div className="k">{t(L('Turn (47 unseen)', 'Turn (47 görünmeyen)'))}</div><div className="v">{pc(turn, 1)}</div><div className="f">{oddsAgainst(turn).toFixed(2)} : 1</div></div>
          <div className="fact"><div className="k">{t(L('Turn or river', 'Turn ya da river'))}</div><div className="v">{pc(both, 1)}</div><div className="f">{oddsAgainst(both).toFixed(2)} : 1 · {t(L('rule of 4', '4 kuralı'))} {Math.min(100, 4 * outs)}%</div></div>
          <div className="fact"><div className="k">{t(L('River (46 unseen)', 'River (46 görünmeyen)'))}</div><div className="v">{pc(river, 1)}</div><div className="f">{oddsAgainst(river).toFixed(2)} : 1</div></div>
          <div className={`fact ${river >= need ? 'good' : 'bad'}`}><div className="k">{t(L('Needed to call (river)', 'Call için gereken (river)'))}</div><div className="v">{pc(need, 1)}</div><div className="f">{t(L('pot odds', 'pot oranı'))} {((pot + bet) / bet).toFixed(2)} : 1 → {river >= need ? t(L('call', 'call')) : t(L('fold', 'fold'))}</div></div>
        </div>
      </div>

      <div className="small muted">{t(L('Assumptions: outs are “clean” (each one makes the winning hand) and stay the same across both cards; the pot shown is the amount before your call; call/fold is a simplified training scenario (no future bets, no implied odds). The “rule of 4” is an approximation shown beside the exact value.', 'Varsayımlar: out’lar “temiz” (her biri kazanan eli yapar) ve iki kart boyunca aynı kalır; gösterilen pot senin call’undan önceki tutardır; call/fold basitleştirilmiş bir eğitim senaryosudur (gelecek bahis yok, implied odds yok). “4 kuralı”, kesin değerin yanında gösterilen bir yaklaşımdır.'))}</div>
      <RouletteCalc />
      <CrapsCalc />
      <div className="panel col" style={{ gap: 8 }}>
        <div className="row between"><strong>{t(L('Baccarat (exact enumeration)', 'Bakara (kesin sayım)'))}</strong>
          <div className="tabbar">{[1, 6, 8].map((d) => <button key={d} className={decks === d ? 'on' : ''} onClick={() => setDecks(d)}>{d} {t(L('deck', 'deste'))}</button>)}</div></div>
        <div className="facts">
          <div className="fact"><div className="k">P(Banker)</div><div className="v">{bac.banker.toFixed(4)}</div><div className="f">HA {pc(-ev.banker)}</div></div>
          <div className="fact"><div className="k">P(Player)</div><div className="v">{bac.player.toFixed(4)}</div><div className="f">HA {pc(-ev.player)}</div></div>
          <div className="fact"><div className="k">P(Tie)</div><div className="v">{bac.tie.toFixed(4)}</div><div className="f">8–1 HA {pc(-ev.tie)}</div></div>
          <div className="fact"><div className="k">EZ / Dragon 7</div><div className="v">{pc(-ev.ezBanker)}</div><div className="f">Dragon 7 HA {pc(-ev.dragon7)}</div></div>
        </div>
      </div>

      <div className="panel col" style={{ gap: 8 }}>
        <div className="row between"><strong>{t(L('Blackjack dealer outcomes (infinite deck)', 'Blackjack krupiye sonuçları (sonsuz deste)'))}</strong>
          <div className="tabbar"><button className={!h17 ? 'on' : ''} onClick={() => setH17(false)}>S17</button><button className={h17 ? 'on' : ''} onClick={() => setH17(true)}>H17</button></div></div>
        <div style={{ overflowX: 'auto' }}>
          <table className="legs mono" style={{ fontSize: '0.8em' }}>
            <thead><tr><td>{t(L('Up', 'Açık'))}</td><td className="n">17</td><td className="n">18</td><td className="n">19</td><td className="n">20</td><td className="n">21</td><td className="n">BJ</td><td className="n">{t(L('Bust', 'Patlama'))}</td></tr></thead>
            <tbody>{[2, 3, 4, 5, 6, 7, 8, 9, 10, 1].map((u) => { const d = dealerDist(u, h17); return <tr key={u}><td>{u === 1 ? 'A' : u}</td>{([17, 18, 19, 20, 21] as const).map((k) => <td key={k} className="n">{pc(d[k], 1)}</td>)}<td className="n">{pc(d.bj, 1)}</td><td className="n" style={{ color: d.bust > 0.35 ? 'var(--green)' : undefined }}>{pc(d.bust, 1)}</td></tr>; })}</tbody>
          </table>
        </div>
        <div className="small muted">{t(L('P(natural) from the top of 1 / 6 / 8 decks:', 'İlk kartlardan P(natural), 1 / 6 / 8 deste:'))} <span className="mono">{[1, 6, 8].map((n) => pNatural(n).toFixed(4)).join(' / ')}</span></div>
      </div>

      <div className="panel col" style={{ gap: 8 }}>
        <strong>{t(L('Craps at a glance', 'Bir bakışta craps'))}</strong>
        <div style={{ overflowX: 'auto' }}>
          <table className="legs mono" style={{ fontSize: '0.8em' }}>
            <thead><tr><td>{t(L('Total', 'Toplam'))}</td>{Array.from({ length: 11 }, (_, i) => <td key={i} className="n">{i + 2}</td>)}</tr></thead>
            <tbody><tr><td>{t(L('Ways', 'Yol'))}</td>{Array.from({ length: 11 }, (_, i) => <td key={i} className="n">{ways2d6(i + 2)}</td>)}</tr></tbody>
          </table>
        </div>
        <div className="facts">
          <div className="fact"><div className="k">P(Pass wins)</div><div className="v">{passWin().toFixed(4)}</div><div className="f">244/495 · HA 1.41%</div></div>
          {[1, 3, 5, 10].map((m) => <div key={m} className="fact"><div className="k">Pass + {m}× odds</div><div className="v">{pc(passWithOddsHA(m), 3)}</div><div className="f">{t(L('per total wagered', 'toplam bahis başına'))}</div></div>)}
        </div>
      </div>

      <div className="panel col" style={{ gap: 6 }}>
        <strong>{t(L('Dittmar’s reference odds (book tables)', 'Dittmar’ın referans oranları (kitap tabloları)'))}</strong>
        <div style={{ overflowX: 'auto', maxHeight: 360 }}>
          <table className="legs" style={{ fontSize: '0.8em' }}>
            <tbody>{DITTMAR_TABLES.map((r, i) => <tr key={i}><td className="muted">{r.game === 'omaha' ? 'O8' : 'NLH'} · {tableText(r.round)}</td><td>{tableText(r.hand)}</td><td>{tableText(r.target)}</td><td className="n">{r.odds}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
