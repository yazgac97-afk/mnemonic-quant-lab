/**
 * Trading Math Tests: firm-format online-assessment simulations, speed sprints, digit-format tests,
 * difficulty modes and a custom builder. Every question is generated with an exact answer; results are
 * saved after each answer (durable) under game id "tm:<test id>".
 */
import { MathText } from '../mathText';
import { useEffect, useMemo, useRef, useState } from 'react';
import { appendItem, beginSession, endSession, getState, setState, useAppState, type ItemResult } from '../../core/store';
import { activeNow } from '../../core/clock';
import { L, Lf, useLang, useT } from '../../i18n';
import { ModuleHeader } from '../components/visual';
import { GameExplainer } from '../components/GameExplainer';
import { StrategyPanel } from '../components/StrategyPanel';
import { STRATEGY_GAME_NAME } from '../../engines/strategies/names';
import { INFO_TM } from '../gameInfos';
import { fmtPct, isTouch, NumPad, RichText, Seg, Stat } from '../components/kit';
import { useSettings } from '../components/useSettings';
import type { ScreenProps } from '../routes';
import { FIRMS, practiceTest } from '../../engines/arith/firms';
import { TM_TESTS, answerAt, bandOf, customTest, formatSprint, netScore, questionAt, testFromId, type RunQ, type TMTest } from '../../engines/arith/sims';
import { ALL_KINDS, KIND_NAME, checkTM, mcOptions, type Diff, type QKind } from '../../engines/arith/qtypes';
import { ARITH_TESTS, OP_NAME, specId, specLabel } from '../../engines/arith/tests';
import { Volume2, VolumeX, X as XIcon, SkipForward } from 'lucide-react';

type Tab = 'firms' | 'sprint' | 'formats' | 'modes' | 'custom' | 'history';
const DIFF_N: Record<Diff, number> = { easy: 1, medium: 2, hard: 3 };

/** Turkish decimal comma for display only. */
const loc = (s: string, _lang: string) => s; // decimals always shown with a point
const mins = (s: number) => (s % 60 === 0 ? `${s / 60}` : (s / 60).toFixed(1));

function scoringLabel(t: TMTest): string {
  return `+${t.right} / ${t.wrong === 0 ? '0' : t.wrong}`;
}

function spoken(text: string, lang: string): string {
  const tr = lang === 'tr';
  return text
    .replace(/(\d+(?:\.\d+)?)%/g, tr ? 'yüzde $1' : '$1 percent')
    .replace(/(\d)\.(\d)/g, tr ? '$1 virgül $2' : '$1 point $2')
    .replace(/(\d)\/(\d)/g, tr ? '$1 bölü $2' : '$1 over $2')
    .replace(/×/g, tr ? ' çarpı ' : ' times ')
    .replace(/÷/g, tr ? ' bölü ' : ' divided by ')
    .replace(/−/g, tr ? ' eksi ' : ' minus ')
    .replace(/\+/g, tr ? ' artı ' : ' plus ')
    .replace(/\?/g, tr ? ' kaç ' : ' what ')
    .replace(/=/g, tr ? ' eşittir ' : ' equals ');
}

interface Entry { q: RunQ; given: string; correct: boolean; skipped: boolean; unanswered?: boolean; ms: number }
interface Result { test: TMTest; entries: Entry[]; seconds: number; net: number; best: number | null }

export default function TradingMath({ sub }: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<Tab>('firms');
  const [run, setRun] = useState<TMTest | null>(() => (sub ? testFromId(sub) : null));
  const [result, setResult] = useState<Result | null>(null);
  const sessions = useAppState((s) => s.sessions.filter((x) => x.game.startsWith('tm:') && x.status !== 'active'));
  const records = useAppState((s) => s.records);
  const pb = (id: string) => records[`math:tm:${id}`];

  if (run) return <Runner key={run.id + ':' + (result ? 1 : 0)} test={run} onExit={() => setRun(null)} onDone={(r) => { setResult(r); setRun(null); }} />;
  if (result) return <Results r={result} onAgain={() => { const tt = result.test; setResult(null); setRun(tt); }} onDrill={(tt) => { setResult(null); setRun(tt); }} onBack={() => setResult(null)} />;

  const done = sessions.length;
  const nets = sessions.map((s) => s.score);
  return (
    <div className="col fade-in">
      <ModuleHeader id="tmtests" chips={[
        { k: t(L('Tests taken', 'Yapılan test')), v: done },
        { k: t(L('Questions answered', 'Cevaplanan soru')), v: sessions.reduce((a, s) => a + s.items.filter((i) => i.errorTag !== 'skipped').length, 0) },
        { k: t(L('Best net score', 'En iyi net puan')), v: nets.length ? Math.max(...nets) : '—' },
      ]} />
      <GameExplainer info={INFO_TM} open={done === 0} />
      <StrategyPanel gameKey="tm" gameName={STRATEGY_GAME_NAME.tm} open={false} />
      <Seg value={tab} onChange={setTab} options={[
        { v: 'firms', label: t(L('Firm tests', 'Firma testleri')) },
        { v: 'sprint', label: t(L('Speed sprint', 'Hız sprinti')) },
        { v: 'formats', label: t(L('Digit formats', 'Basamak formatları')) },
        { v: 'modes', label: t(L('Difficulty modes', 'Zorluk modları')) },
        { v: 'custom', label: t(L('Custom', 'Özel')) },
        { v: 'history', label: t(L('History', 'Geçmiş')) },
      ]} />
      {tab === 'firms' && <FirmsTab pb={pb} start={setRun} />}
      {tab === 'sprint' && <SprintTab pb={pb} start={setRun} />}
      {tab === 'formats' && <FormatsTab pb={pb} start={setRun} />}
      {tab === 'modes' && <ModesTab pb={pb} start={setRun} />}
      {tab === 'custom' && <CustomTab start={setRun} />}
      {tab === 'history' && <HistoryTab />}
    </div>
  );
}

function TestFacts({ test }: { test: TMTest }) {
  const t = useT();
  const answers = test.sections ? [...new Set(test.sections.map((s) => s.answer ?? test.answer))] : [test.answer];
  return (
    <div className="row wrap gap-s">
      <span className="tag">{test.questions ? t(Lf('{0} questions', '{0} soru', test.questions)) : t(L('as many as you can', 'olabildiğince çok'))}</span>
      <span className="tag">{test.perClock ? t(Lf('{0} per {1} s', '{1} sn’de {0}', test.perClock.questions, test.perClock.seconds)) : t(Lf('{0} min', '{0} dk', mins(test.seconds)))}</span>
      <span className="tag">{answers.map((a) => (a === 'mc' ? t(L('multiple choice', 'çoktan seçmeli')) : t(L('typed', 'yazılı')))).join(' + ')}</span>
      <span className="tag">{scoringLabel(test)}</span>
      {!test.canSkip && <span className="tag">{t(L('no skipping', 'atlama yok'))}</span>}
      {test.speak && <span className="tag">{t(L('read aloud', 'sesli'))}</span>}
      {test.calculator && <span className="tag">{t(L('calculator allowed', 'hesap makinesi serbest'))}</span>}
    </div>
  );
}

function PB({ v }: { v?: number }) {
  return v == null ? null : <span className="tag amber">PB {v}</span>;
}

function FirmsTab({ pb, start }: { pb: (id: string) => number | undefined; start: (t: TMTest) => void }) {
  const t = useT();
  const [pracSec, setPracSec] = useState(120);
  return (
    <div className="col">
      <div className="panel tight">
        <div className="small muted">{t(L('Formats below are as reported by preparation sites (Tradermath, TradingInterview, EverythingQuant, QuantVault) and candidate reports. Firms do not publish these tests; this is practice material, not the official test.', 'Aşağıdaki formatlar hazırlık sitelerinin (Tradermath, TradingInterview, EverythingQuant, QuantVault) ve aday raporlarının bildirdiği şekildedir. Firmalar bu testleri yayımlamaz; bu resmî test değil, pratik materyalidir.'))}</div>
        <div className="row wrap mt">
          <span className="small">{t(L('Targeted practice length', 'Hedefli pratik süresi'))}</span>
          <Seg value={pracSec} onChange={setPracSec} options={[60, 120, 300].map((s) => ({ v: s, label: t(Lf('{0} min', '{0} dk', mins(s))) }))} />
        </div>
      </div>
      {FIRMS.map((f) => (
        <div key={f.id} className="panel">
          <div className="panel-head"><h2>{f.name}</h2></div>
          <div className="small muted">{t(f.about)}</div>
          <div className="col gap-s mt">
            {f.tests.map((test) => (
              <button key={test.id} className="list-item" onClick={() => start(test)}>
                <div className="col gap-s" style={{ alignItems: 'stretch', width: '100%' }}>
                  <div className="row between"><strong>{t(test.name)}</strong><PB v={pb(test.id)} /></div>
                  <div className="small muted" style={{ textAlign: 'left' }}>{t(test.desc)}</div>
                  <TestFacts test={test} />
                  {test.goal && <div className="tiny faint" style={{ textAlign: 'left' }}>{t(L('Goal', 'Hedef'))}: {test.goal.score} — {t(test.goal.note)}</div>}
                </div>
              </button>
            ))}
          </div>
          <div className="row wrap gap-s mt">
            <span className="small faint">{t(L('Targeted practice:', 'Hedefli pratik:'))}</span>
            {f.practice.map((p) => {
              const pt = practiceTest(f, p, pracSec);
              return <button key={p.id} className="btn sm ghost" onClick={() => start(pt)}>{t(p.name)} {pb(pt.id) != null && <span className="mono faint">· PB {pb(pt.id)}</span>}</button>;
            })}
          </div>
          <div className="tiny faint mt">{t(L('Sources', 'Kaynaklar'))}: {f.sources.join(' · ')}</div>
        </div>
      ))}
    </div>
  );
}

const SPRINT_SECS = [30, 60, 120, 180, 300, 600];

function SprintTab({ pb, start }: { pb: (id: string) => number | undefined; start: (t: TMTest) => void }) {
  const t = useT();
  const [sec, setSec] = useState(120);
  const base = TM_TESTS.find((x) => x.id === 'sprint-classic')!;
  const id = sec === 120 ? base.id : `${base.id}@${sec}`;
  return (
    <div className="panel">
      <div className="panel-head"><h2>{t(base.name)}</h2><PB v={pb(id)} /></div>
      <div className="small muted">{t(base.desc)}</div>
      {base.source && <div className="tiny faint mt">{t(base.source)}</div>}
      <div className="row wrap mt">
        <Seg value={sec} onChange={setSec} options={SPRINT_SECS.map((s) => ({ v: s, label: s < 60 ? `${s}s` : t(Lf('{0} min', '{0} dk', mins(s))) }))} />
        <button className="btn primary" onClick={() => start(testFromId(id)!)}>{t(L('Start', 'Başla'))}</button>
      </div>
    </div>
  );
}

function FormatsTab({ pb, start }: { pb: (id: string) => number | undefined; start: (t: TMTest) => void }) {
  const t = useT();
  const [sec, setSec] = useState(120);
  const groups: ('add' | 'sub' | 'mul' | 'div' | 'mixed')[] = ['add', 'sub', 'mul', 'div', 'mixed'];
  const make = (id: string): TMTest => {
    const a = ARITH_TESTS.find((x) => x.id === id)!;
    if (a.classic) return testFromId(sec === 120 ? 'sprint-classic' : `sprint-classic@${sec}`)!;
    return formatSprint(a.specs.map(specId), sec);
  };
  return (
    <div className="col">
      <div className="panel tight">
        <div className="small muted">{t(L('Sprints on one digit format: 2×1 means a 2-digit number times a 1-digit number. The answer is accepted the moment it is right. Division always comes out exact.', 'Tek bir basamak formatında sprint: 2×1, 2 basamaklı sayı çarpı 1 basamaklı sayı demektir. Cevap doğru olduğu anda kabul edilir. Bölmeler her zaman tam çıkar.'))}</div>
        <div className="row wrap mt"><Seg value={sec} onChange={setSec} options={SPRINT_SECS.map((s) => ({ v: s, label: s < 60 ? `${s}s` : t(Lf('{0} min', '{0} dk', mins(s))) }))} /></div>
      </div>
      {groups.map((g) => (
        <div key={g} className="panel">
          <div className="panel-head"><h2>{g === 'mixed' ? t(L('Mixed', 'Karışık')) : t(OP_NAME[g])}</h2></div>
          <div className="grid gauto">
            {ARITH_TESTS.filter((a) => a.group === g).map((a) => {
              const tt = make(a.id);
              return (
                <button key={a.id} className="list-item" onClick={() => start(tt)}>
                  <div className="col gap-s" style={{ width: '100%', alignItems: 'stretch' }}>
                    <div className="row between"><strong>{t(a.name)}</strong><PB v={pb(tt.id)} /></div>
                    {a.specs.length === 1 && <span className="small muted" style={{ textAlign: 'left' }}>{t(specLabel(a.specs[0]))}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function ModesTab({ pb, start }: { pb: (id: string) => number | undefined; start: (t: TMTest) => void }) {
  const t = useT();
  const [sec, setSec] = useState(300);
  return (
    <div className="col">
      <div className="row wrap"><Seg value={sec} onChange={setSec} options={[120, 300, 600, 900].map((s) => ({ v: s, label: t(Lf('{0} min', '{0} dk', mins(s))) }))} /></div>
      {TM_TESTS.filter((x) => x.id.startsWith('mode-')).map((m) => {
        const id = sec === m.seconds ? m.id : `${m.id}@${sec}`;
        return (
          <button key={m.id} className="list-item" onClick={() => start(testFromId(id)!)}>
            <div className="col gap-s" style={{ width: '100%', alignItems: 'stretch' }}>
              <div className="row between"><strong>{t(m.name)}</strong><PB v={pb(id)} /></div>
              <div className="small muted" style={{ textAlign: 'left' }}>{t(m.desc)}</div>
              <div className="row wrap gap-s">{(m.kinds ?? []).map((k) => <span key={k} className="tag">{t(KIND_NAME[k])}</span>)}</div>
              {m.source && <div className="tiny faint" style={{ textAlign: 'left' }}>{t(m.source)}</div>}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function CustomTab({ start }: { start: (t: TMTest) => void }) {
  const t = useT();
  const [kinds, setKinds] = useState<QKind[]>(['int-mul', 'dec-mul', 'frac-of', 'pct-of']);
  const [diff, setDiff] = useState<Diff>('medium');
  const [answer, setAnswer] = useState<'typed' | 'mc'>('typed');
  const [minutes, setMinutes] = useState(5);
  const [qn, setQn] = useState(0);
  const [negative, setNegative] = useState(false);
  const [auto, setAuto] = useState(false);
  const typedOk = (k: QKind) => k !== 'estimate' && k !== 'compare';
  const usable = kinds.filter((k) => answer === 'mc' || typedOk(k));
  return (
    <div className="panel">
      <div className="panel-head"><h2>{t(L('Build your own test', 'Kendi testinizi kurun'))}</h2></div>
      <div className="grid gauto">
        {ALL_KINDS.map((k) => (
          <label key={k} className="row small" style={{ cursor: 'pointer', opacity: answer === 'typed' && !typedOk(k) ? 0.5 : 1 }}>
            <input type="checkbox" checked={kinds.includes(k)} onChange={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])} />
            {t(KIND_NAME[k])}{answer === 'typed' && !typedOk(k) && <span className="tiny faint"> ({t(L('multiple choice only', 'yalnız çoktan seçmeli'))})</span>}
          </label>
        ))}
      </div>
      <div className="row wrap mt">
        <Seg value={diff} onChange={setDiff} options={[{ v: 'easy', label: t(L('Easy', 'Kolay')) }, { v: 'medium', label: t(L('Medium', 'Orta')) }, { v: 'hard', label: t(L('Hard', 'Zor')) }]} />
        <Seg value={answer} onChange={setAnswer} options={[{ v: 'typed', label: t(L('Typed', 'Yazılı')) }, { v: 'mc', label: t(L('Multiple choice', 'Çoktan seçmeli')) }]} />
      </div>
      <div className="row wrap mt">
        <label className="col gap-s small">{t(L('Minutes', 'Dakika'))}
          <input className="input mono" type="number" min={1} max={60} value={minutes} onChange={(e) => setMinutes(Math.max(1, Math.min(60, Math.round(+e.target.value || 1))))} />
        </label>
        <label className="col gap-s small">{t(L('Questions (0 = as many as you can)', 'Soru sayısı (0 = olabildiğince çok)'))}
          <input className="input mono" type="number" min={0} max={300} value={qn} onChange={(e) => setQn(Math.max(0, Math.min(300, Math.round(+e.target.value || 0))))} />
        </label>
        <label className="row small"><input type="checkbox" checked={negative} onChange={() => setNegative(!negative)} />{t(L('−1 for a wrong answer', 'Yanlış cevaba −1'))}</label>
        {answer === 'typed' && <label className="row small"><input type="checkbox" checked={auto} onChange={() => setAuto(!auto)} />{t(L('Accept the moment it is right', 'Doğru olduğu anda kabul et'))}</label>}
      </div>
      <div className="row mt">
        <button className="btn primary" disabled={!usable.length} onClick={() => start(customTest({ kinds: usable, diff, answer, seconds: minutes * 60, questions: qn || null, negative, auto }))}>{t(L('Start', 'Başla'))}</button>
        <span className="small faint">{usable.length} {t(L('question types', 'soru türü'))}</span>
      </div>
    </div>
  );
}

function HistoryTab() {
  const t = useT();
  const lang = useLang();
  const sessions = useAppState((s) => s.sessions.filter((x) => x.game.startsWith('tm:') && x.status !== 'active')).slice(-40).reverse();
  if (!sessions.length) return <div className="panel small muted">{t(L('No tests yet. Results appear here after your first test.', 'Henüz test yok. Sonuçlar ilk testinizden sonra burada görünür.'))}</div>;
  return (
    <div className="panel">
      <table className="t data">
        <thead><tr><th>{t(L('Date', 'Tarih'))}</th><th>{t(L('Test', 'Test'))}</th><th>{t(L('Net', 'Net'))}</th><th>{t(L('Right / wrong / skipped', 'Doğru / yanlış / atlanan'))}</th><th>{t(L('Accuracy', 'Doğruluk'))}</th></tr></thead>
        <tbody>
          {sessions.map((s) => {
            const test = testFromId(s.game.slice(3));
            const right = s.items.filter((i) => i.correct).length, skipped = s.items.filter((i) => i.errorTag === 'skipped').length, wrong = s.items.length - right - skipped;
            return (
              <tr key={s.id}>
                <td className="mono">{new Date(s.startedAt).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td>{test ? t(test.name) : s.game}{s.status === 'incomplete' && <span className="tag"> {t(L('incomplete', 'yarım'))}</span>}</td>
                <td className="mono">{s.score}</td>
                <td className="mono">{right} / {wrong} / {skipped}</td>
                <td className="mono">{fmtPct(right + wrong ? right / (right + wrong) : NaN)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ runner */

function Runner({ test, onExit, onDone }: { test: TMTest; onExit: () => void; onDone: (r: Result) => void }) {
  const t = useT();
  const lang = useLang();
  const settings = useSettings();
  const touch = isTouch();
  const seed = useMemo(() => (Math.random() * 2 ** 31) >>> 0, []);
  const sid = useRef<string | null>(null);
  const t0 = useRef(activeNow());
  const qStart = useRef(activeNow());
  const [i, setI] = useState(0);
  const [entries, setEntries] = useState<Entry[]>([]);
  const entriesRef = useRef<Entry[]>([]);
  const [input, setInput] = useState('');
  const [now, setNow] = useState(activeNow());
  const [speakOn, setSpeakOn] = useState(!!test.speak);
  const [hideText, setHideText] = useState(false);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const finished = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const startedAt = useRef(Date.now());
  const q = useMemo(() => questionAt(test, seed, i), [test, seed, i]);
  const mode = answerAt(test, i);
  const options = useMemo(() => (mode === 'mc' ? mcOptions(q, seed + i) : []), [q, mode, seed, i]);

  const elapsed = now - t0.current;
  const clockMs = test.perClock ? test.perClock.seconds * 1000 : test.seconds * 1000;
  const clock = test.perClock ? Math.floor(i / test.perClock.questions) : 0;
  const clockStart = useRef(t0.current);
  const left = Math.max(0, test.perClock ? clockMs - (now - clockStart.current) : clockMs - elapsed);

  const record = (e: Entry) => {
    if (!sid.current) sid.current = beginSession({ module: 'math', game: `tm:${test.id}`, startedAt: startedAt.current });
    const idx = entriesRef.current.length;
    entriesRef.current = [...entriesRef.current, e];
    setEntries(entriesRef.current);
    const right = entriesRef.current.filter((x) => x.correct).length;
    const wrong = entriesRef.current.filter((x) => !x.correct && !x.skipped).length;
    const skipped = entriesRef.current.filter((x) => x.skipped).length;
    const item: ItemResult = {
      prompt: e.q.mq ? e.q.mq.prompt[lang] : e.q.text, answer: e.q.mq ? e.q.mq.answerText[lang] : e.q.display, given: e.given, correct: e.correct, ms: Math.round(e.ms),
      category: e.q.kind, difficulty: DIFF_N[e.q.diff], t: Date.now(), ...(e.skipped ? { errorTag: 'skipped' } : {}),
      ...(e.q.gen ? { gen: e.q.gen, seed: e.q.gseed, difficulty: e.q.glevel! } : {}),
    };
    appendItem(sid.current!, item, idx, { score: netScore(test, right, wrong, skipped) });
    if (!e.correct && !e.skipped) {
      setState((s) => {
        s.mistakes.unshift({ id: `${Date.now().toString(36)}-tm${idx}`, t: Date.now(), module: 'tm', gen: e.q.gen, seed: e.q.gseed, difficulty: e.q.glevel, prompt: item.prompt, given: e.given, answer: item.answer, ms: item.ms, tags: [`tm:${e.q.kind}`], attempts: [] });
        if (s.mistakes.length > 2000) s.mistakes.length = 2000;
      });
    }
  };

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    window.speechSynthesis?.cancel();
    const es = entriesRef.current;
    if (!es.length || !sid.current) { onExit(); return; }
    const right = es.filter((x) => x.correct).length, wrong = es.filter((x) => !x.correct && !x.skipped).length, skipped = es.filter((x) => x.skipped).length;
    const net = netScore(test, right, wrong, skipped);
    const unanswered = test.questions ? Math.max(0, test.questions - es.length) : 0;
    const seconds = Math.min(test.seconds, (activeNow() - t0.current) / 1000);
    const priorBest = (getRecord(test.id));
    endSession(sid.current!, { score: net, extra: { right, wrong, skipped, unanswered, seconds: Math.round(seconds) } });
    onDone({ test, entries: es, seconds, net, best: priorBest });
  };

  const advance = (e: Entry) => {
    record(e);
    setInput('');
    qStart.current = activeNow();
    const next = i + 1;
    if (test.questions && next >= test.questions) { finish(); return; }
    if (test.perClock && next % test.perClock.questions === 0) clockStart.current = activeNow();
    setI(next);
  };

  const submit = (given: string) => {
    if (finished.current) return;
    const ms = activeNow() - qStart.current;
    const correct = mode === 'mc' ? given === q.display : checkTM(q, given);
    if (!given.trim()) return;
    setFlash(correct ? 'ok' : 'bad');
    advance({ q, given, correct, skipped: false, ms });
  };
  const skip = () => { if (!finished.current && test.canSkip) advance({ q, given: '', correct: false, skipped: true, ms: activeNow() - qStart.current }); };

  // clock
  useEffect(() => {
    const h = setInterval(() => setNow(activeNow()), 150);
    return () => clearInterval(h);
  }, []);
  useEffect(() => {
    if (finished.current) return;
    if (!test.perClock && elapsed >= test.seconds * 1000) { finish(); return; }
    if (test.perClock && now - clockStart.current >= clockMs) {
      // the clock ran out: its remaining questions are lost (unanswered, 0 points)
      const nextStart = (clock + 1) * test.perClock.questions;
      setInput('');
      qStart.current = activeNow();
      clockStart.current = activeNow();
      if (test.questions && nextStart >= test.questions) finish(); else setI(nextStart);
    }
  });
  useEffect(() => { if (flash) { const h = setTimeout(() => setFlash(null), 220); return () => clearTimeout(h); } }, [flash]);
  const topRef = useRef<HTMLDivElement>(null);
  useEffect(() => { topRef.current?.scrollIntoView({ block: 'start' }); }, []);
  useEffect(() => { if (!(settings.keypad === 'always' || (settings.keypad === 'auto' && isTouch()))) inputRef.current?.focus({ preventScroll: true }); }, [i, settings.keypad]);
  // speech
  useEffect(() => {
    if (!speakOn || typeof window === 'undefined' || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(spoken(q.mq ? q.mq.prompt[lang] : q.text, lang));
    u.lang = lang === 'tr' ? 'tr-TR' : 'en-US';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }, [q, speakOn, lang]);
  useEffect(() => () => { window.speechSynthesis?.cancel(); if (!finished.current && sid.current) endSession(sid.current, { status: 'incomplete' }); }, []);
  // keys: 1–4 pick options, Escape ends
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { finish(); return; }
      if (mode === 'mc' && /^[1-9]$/.test(e.key) && options[+e.key - 1] != null) { e.preventDefault(); submit(options[+e.key - 1]); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const right = entries.filter((x) => x.correct).length;
  const answered = entries.filter((x) => !x.skipped).length;
  const showText = !(test.speak && speakOn && hideText);
  const keypad = settings.keypad === 'always' || (settings.keypad === 'auto' && touch);

  return (
    <div className="col fade-in" ref={topRef} style={{ scrollMarginTop: 72 }}>
      <div className="row between">
        <div className="col gap-s">
          <strong>{t(test.name)}</strong>
          <span className="tiny faint">{scoringLabel(test)}{test.calculator ? ' · ' + t(L('calculator, pen and paper allowed — use your own', 'hesap makinesi, kalem ve kâğıt serbest — kendinizinkini kullanın')) : ''}</span>
        </div>
        <button className="btn sm ghost" onClick={finish} aria-label={t(L('End test', 'Testi bitir'))}><XIcon size={16} /> {t(L('End', 'Bitir'))}</button>
      </div>
      <div className="stage">
        <div className="hud-bar">
          <Stat k={t(test.perClock ? L('Clock', 'Süre') : L('Time left', 'Kalan süre'))} v={<span className="mono" style={{ color: left < 10_000 ? 'var(--amber)' : undefined }}>{Math.floor(left / 60000)}:{String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}</span>} d={test.perClock ? `${clock + 1}/${Math.ceil((test.questions ?? 0) / test.perClock.questions)}` : undefined} />
          <Stat k={t(L('Question', 'Soru'))} v={<span className="mono">{test.questions ? `${i + 1}/${test.questions}` : i + 1}</span>} />
          {test.autoSubmit && <Stat k={t(L('Score', 'Puan'))} v={<span className="mono">{right}</span>} />}
          {!test.autoSubmit && <Stat k={t(L('Answered', 'Cevaplanan'))} v={<span className="mono">{answered}</span>} />}
          {test.speak && (
            <button className="btn sm ghost" onClick={() => setSpeakOn(!speakOn)} aria-label={t(L('Read aloud', 'Sesli oku'))}>{speakOn ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
          )}
          {test.speak && speakOn && <label className="row tiny"><input type="checkbox" checked={hideText} onChange={() => setHideText(!hideText)} />{t(L('Listen only', 'Yalnız dinle'))}</label>}
        </div>
        <div className="timerbar" style={{ maxWidth: 760 }}><div style={{ width: `${(left / clockMs) * 100}%` }} /></div>
        <div className="stage-screen">
          {q.prompt && !q.mq && <div className="small muted" style={{ textAlign: 'center', marginBottom: 6 }}><MathText text={t(q.prompt)} /></div>}
          {showText
            ? (q.mq ? <div className="prompt text" style={{ margin: '0 auto' }}><RichText text={q.mq.prompt[lang]} /></div>
              : <div className={`prompt ${q.text.length > 34 ? 'text' : ''}`} style={{ margin: '0 auto' }}>{loc(q.text, lang)}</div>)
            : <div className="prompt text faint" style={{ margin: '0 auto' }}>{t(L('Listening…', 'Dinleniyor…'))}</div>}
          {q.mq?.inputHint && <div className="small faint" style={{ marginTop: 8, textAlign: 'center' }}>{t(q.mq.inputHint)}</div>}
        </div>
        {mode === 'mc' ? (
          <div className="grid g2" style={{ width: '100%', maxWidth: 560 }}>
            {options.map((o, k) => (
              <button key={o + k} className="btn" style={{ justifyContent: 'flex-start', fontSize: '1.05em', padding: '10px 14px' }} onClick={() => submit(o)}>
                <span className="kbd" style={{ marginRight: 10 }}>{k + 1}</span><span className="mono">{loc(o, lang)}</span>
              </button>
            ))}
          </div>
        ) : (
          <form style={{ width: '100%', maxWidth: 420 }} onSubmit={(e) => { e.preventDefault(); submit(input); }}>
            <input
              ref={inputRef}
              className="input big"
              value={input}
              onChange={(e) => {
                const v = e.target.value;
                setInput(v);
                if (test.autoSubmit && v.trim() && checkTM(q, v)) submit(v);
              }}
              inputMode={keypad ? 'none' : 'decimal'}
              autoComplete="off"
              aria-label={t(L('Your answer', 'Cevabınız'))}
            />
          </form>
        )}
        {mode === 'typed' && keypad && <NumPad value={input} onChange={(v) => { setInput(v); if (test.autoSubmit && v.trim() && checkTM(q, v)) submit(v); }} onEnter={() => submit(input)} extra={['.', '-', '/']} />}
        <div className="row gap-s">
          {test.canSkip && <button className="btn sm ghost" onClick={skip}><SkipForward size={15} /> {t(L('Skip', 'Atla'))}</button>}
          <span className="tiny faint">{mode === 'mc' ? t(L('Keys 1–4 choose · Esc ends', '1–4 tuşları seçer · Esc bitirir')) : test.autoSubmit ? t(L('Accepted the moment it is right · Esc ends', 'Doğru olduğu anda kabul edilir · Esc bitirir')) : t(L('Enter submits · Esc ends', 'Enter gönderir · Esc bitirir'))}</span>
        </div>
      </div>
    </div>
  );
}

function getRecord(id: string): number | null {
  const v = getState().records[`math:tm:${id}`];
  return v == null ? null : v;
}

/* ----------------------------------------------------------------------------------------- results */

function Results({ r, onAgain, onDrill, onBack }: { r: Result; onAgain: () => void; onDrill: (t: TMTest) => void; onBack: () => void }) {
  const t = useT();
  const lang = useLang();
  const { test, entries } = r;
  const right = entries.filter((x) => x.correct).length;
  const skipped = entries.filter((x) => x.skipped).length;
  const wrong = entries.length - right - skipped;
  const unanswered = test.questions ? Math.max(0, test.questions - entries.length) : 0;
  const answered = right + wrong;
  const band = bandOf(test, r.net);
  const perKind = Object.entries(entries.reduce<Record<string, { n: number; ok: number; ms: number }>>((a, e) => {
    const k = e.q.kind; a[k] ??= { n: 0, ok: 0, ms: 0 }; if (!e.skipped) { a[k].n++; a[k].ms += e.ms; if (e.correct) a[k].ok++; } return a;
  }, {})).filter(([, v]) => v.n > 0).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n || b[1].ms / b[1].n - a[1].ms / a[1].n);
  const weakest = perKind.filter(([k, v]) => v.ok < v.n && (!k.startsWith('prob') || test.gens == null)).slice(0, 2).map(([k]) => k as QKind);
  const isNewBest = r.best == null || r.net > r.best;
  const [showAll, setShowAll] = useState(false);
  const review = showAll ? entries : entries.filter((e) => !e.correct);
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="panel-head"><h2>{t(test.name)}</h2><span className="small faint">{scoringLabel(test)}</span></div>
        <div className="row wrap">
          <Stat k={t(L('Net score', 'Net puan'))} v={<span className="mono">{r.net}</span>} d={band ? t(band) : undefined} tone={isNewBest ? 'amber' : undefined} />
          <Stat k={t(L('Right', 'Doğru'))} v={right} tone="green" />
          <Stat k={t(L('Wrong', 'Yanlış'))} v={wrong} tone={wrong ? 'red' : undefined} />
          <Stat k={t(L('Skipped', 'Atlanan'))} v={skipped} />
          {test.questions != null && <Stat k={t(L('Not reached', 'Ulaşılamayan'))} v={unanswered} />}
          <Stat k={t(L('Accuracy', 'Doğruluk'))} v={fmtPct(answered ? right / answered : NaN)} />
          <Stat k={t(L('Per minute', 'Dakikada'))} v={r.seconds > 0 ? (answered / (r.seconds / 60)).toFixed(1) : '—'} d={t(L('answered', 'cevaplanan'))} />
          <Stat k={t(L('Personal best', 'Kişisel rekor'))} v={isNewBest ? r.net : r.best ?? '—'} d={isNewBest && r.best != null ? t(Lf('previous {0}', 'önceki {0}', r.best)) : isNewBest ? t(L('first result', 'ilk sonuç')) : undefined} />
        </div>
        {test.goal && <div className="small mt">{t(L('Goal', 'Hedef'))}: {test.goal.score} — {r.net >= test.goal.score ? t(L('reached', 'ulaşıldı')) : t(Lf('{0} to go', '{0} puan kaldı', test.goal.score - r.net))}. <span className="faint">{t(test.goal.note)}</span></div>}
        {test.bands && <div className="tiny faint mt">{t(L('Bands are practice guides from prep sites, not firm cut-offs.', 'Bantlar hazırlık sitelerinin pratik rehberleridir, firma baraj puanı değildir.'))}</div>}
        <div className="row wrap mt">
          <button className="btn primary" onClick={onAgain}>{t(L('Again (new questions)', 'Tekrar (yeni sorular)'))}</button>
          {weakest.length > 0 && <button className="btn" onClick={() => onDrill(customTest({ kinds: weakest, diff: test.diff ?? 'medium', answer: weakest.every((k) => k !== 'estimate' && k !== 'compare') ? 'typed' : 'mc', seconds: 120, questions: null, negative: false, auto: true }))}>{t(L('Drill weakest types', 'En zayıf türleri çalış'))}: {weakest.map((k) => t(KIND_NAME[k])).join(', ')}</button>}
          <button className="btn ghost" onClick={onBack}>{t(L('Back to tests', 'Testlere dön'))}</button>
        </div>
      </div>
      {perKind.length > 0 && (
        <div className="panel">
          <div className="panel-head"><h2>{t(L('By question type', 'Soru türüne göre'))}</h2></div>
          <table className="t data">
            <thead><tr><th>{t(L('Type', 'Tür'))}</th><th>{t(L('Answered', 'Cevaplanan'))}</th><th>{t(L('Accuracy', 'Doğruluk'))}</th><th>{t(L('Avg. seconds', 'Ort. saniye'))}</th></tr></thead>
            <tbody>{perKind.map(([k, v]) => <tr key={k}><td>{t(KIND_NAME[k as QKind] ?? L(k, k))}</td><td className="mono">{v.n}</td><td className="mono">{fmtPct(v.ok / v.n)}</td><td className="mono">{(v.ms / v.n / 1000).toFixed(1)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="panel">
        <div className="panel-head">
          <h2>{t(L('Review', 'İnceleme'))}</h2>
          <label className="row small"><input type="checkbox" checked={showAll} onChange={() => setShowAll(!showAll)} />{t(L('Show all questions', 'Tüm soruları göster'))}</label>
        </div>
        {review.length === 0 ? <div className="small muted">{t(L('No wrong or skipped answers.', 'Yanlış veya atlanan cevap yok.'))}</div> : (
          <table className="t data">
            <thead><tr><th>#</th><th>{t(L('Question', 'Soru'))}</th><th>{t(L('Your answer', 'Cevabınız'))}</th><th>{t(L('Correct answer', 'Doğru cevap'))}</th></tr></thead>
            <tbody>{review.map((e) => (
              <tr key={entries.indexOf(e)}>
                <td className="mono">{entries.indexOf(e) + 1}</td>
                <td>{e.q.mq ? <RichText text={e.q.mq.prompt[lang]} /> : <span className="mono">{e.q.prompt ? `${t(e.q.prompt)} ` : ''}{loc(e.q.text, lang)}</span>}</td>
                <td className={`mono ${e.correct ? 'green' : e.skipped ? 'faint' : 'red'}`}>{e.skipped ? t(L('skipped', 'atlandı')) : loc(e.given, lang)}</td>
                <td className="mono">{e.q.mq ? e.q.mq.answerText[lang] : loc(e.q.display, lang)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}

