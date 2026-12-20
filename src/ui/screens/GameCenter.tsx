/**
 * Game Center: every 20-level game, its introduction, worked examples, guided practice, level ladder,
 * personal progress and start panel. A game never starts on selection — the Start button starts it.
 */
import { MathText } from '../mathText';
import { useMemo, useState } from 'react';
import { setState, useAppState, type SessionRecord } from '../../core/store';
import { BANDS, bandOf, DIFF_MODES, LEVEL_NAMES, STATUS_INFO, clampLevel, defaultPrefs, levelLabel, type GamePrefs } from '../../core/difficulty';
import { benchmark, DAY, recommend, records, summarize } from '../../core/progress';
import { GAMES20, GAME20_BY_ID } from '../../engines/games20';
import type { Game20 } from '../../engines/games20/types';
import { buildQuestion } from '../../engines/registry';
import { L, Lf, useLang, useT } from '../../i18n';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { QuestionRunner } from '../components/QuestionRunner';
import { Exhibit } from '../components/Exhibit';
import { MultiStage } from './MultiStage';
import { GameTutorial } from '../components/Tutorial';
import { LineChart } from '../components/charts';
import { fmtPct } from '../components/kit';
import { StrategyPanel } from '../components/StrategyPanel';
import { Play, GraduationCap, ChevronRight, Shuffle, Zap } from 'lucide-react';
import { DoneTag } from '../components/LabHero';
import { doneWhere } from '../../core/doneMarks';

const CAT_CLASS: Record<string, string> = { math: 'cat-math', prob: 'cat-prob', trading: 'cat-trading', fin: 'cat-fin', memory: 'cat-memory' };
const moduleOf = (g: Game20) => (g.cat === 'prob' || g.cat === 'trading' ? 'arena' : 'math');
const RANGES: { id: string; name: L; days: number }[] = [
  { id: 'today', name: L('Today', 'Bugün'), days: 1 }, { id: '7', name: L('7 days', '7 gün'), days: 7 }, { id: '30', name: L('30 days', '30 gün'), days: 30 },
  { id: '90', name: L('90 days', '90 gün'), days: 90 }, { id: '180', name: L('6 months', '6 ay'), days: 182 }, { id: '365', name: L('1 year', '1 yıl'), days: 365 }, { id: 'all', name: L('All time', 'Tüm zamanlar'), days: 0 },
];

export default function GameCenter({ sub, go }: ScreenProps) {
  const t = useT();
  const sessions = useAppState((s) => s.sessions);
  const [stageLv, setStageLv] = useState(5);
  const [stageOn, setStageOn] = useState<null | 'futures' | 'dice' | 'fx'>(null);
  const g = sub ? GAME20_BY_ID[sub] : undefined;
  if (g) return <GameIntro key={g.id} g={g} />;
  if (stageOn) return <MultiStage kind={stageOn} level={stageLv} onExit={() => setStageOn(null)} />;
  return (
    <div className="col fade-in">
      <ModuleHeader id="games" chips={[{ k: t(L('20-level games', '20 seviyeli oyunlar')), v: GAMES20.length }]} />
      <div className="grid gauto">
        {GAMES20.map((x) => {
          const ss = sessions.filter((s) => s.game === x.id);
          const items = ss.flatMap((s) => s.items);
          return (
            <button key={x.id} className={`panel list-item cat-accent ${CAT_CLASS[x.cat]}`} style={{ textAlign: 'left' }} onClick={() => go('games', x.id)}>
              <div className="row between"><strong>{t(x.name)}</strong><ChevronRight size={16} /></div>
              <div className="small muted mt">{t(x.desc)}</div>
              <div className="small faint mt mono">{items.length ? `${items.length} · ${fmtPct(items.filter((i) => i.correct).length / items.length)}` : t(L('not played yet', 'henüz oynanmadı'))}</div>
              <DoneTag info={doneWhere(ss, () => true)} />
            </button>
          );
        })}
      </div>
      <div className="panel cat-accent cat-fin">
        <div className="row between wrap gap-s"><strong>{t(L('Multi-stage challenge — futures transaction', 'Çok aşamalı görev — vadeli işlem'))}</strong>
          <span className="row gap-s"><select value={stageLv} onChange={(e) => setStageLv(+e.target.value)} aria-label="level">{Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>{t(levelLabel(i + 1))}</option>)}</select>
            <button className="btn primary sm" onClick={() => setStageOn('futures')}><Play size={14} /> {t(L('Futures', 'Vadeli'))}</button>
            <button className="btn sm" onClick={() => setStageOn('dice')}><Play size={14} /> {t(L('Interview: dice + follow-ups', 'Mülakat: zar + takip'))}</button>
            <button className="btn sm" onClick={() => setStageOn('fx')}><Play size={14} /> {t(L('Interview: FX + follow-ups', 'Mülakat: döviz + takip'))}</button></span></div>
        <div className="small muted mt">{t(L('Five connected stages: basis, holding-period return, annualised return, costs, net result. An earlier mistake carried into later stages is recognised, not penalised again.', 'Beş bağlantılı aşama: baz, elde tutma getirisi, yıllık getiri, maliyetler, net sonuç. Sonraki aşamalara taşınan önceki bir hata tanınır, yeniden cezalandırılmaz.'))}</div>
        <div className="tiny faint">{t(L('Levels 1–5: whole numbers; 6–10: decimals; 11–20: exchange fees in bp and larger positions.', 'Seviye 1–5: tam sayılar; 6–10: ondalıklar; 11–20: bp borsa ücreti ve daha büyük pozisyonlar.'))}</div>
      </div>
      <div className="panel small muted">{t(L('Memory games and the market-making simulator have their own screens (Memory Gym, Trading Arena).', 'Hafıza oyunları ve piyasa yapıcılık simülatörünün kendi ekranları vardır (Hafıza Salonu, Trading Arenası).'))}</div>
    </div>
  );
}

function usePrefs(id: string): [GamePrefs, (p: Partial<GamePrefs>) => void] {
  const stored = useAppState((s) => s.gamePrefs[id]);
  const prefs = { ...defaultPrefs(1), ...(stored ?? {}) };
  const set = (p: Partial<GamePrefs>) => setState((s) => {
    const cur = { ...defaultPrefs(1), ...(s.gamePrefs[id] ?? {}) };
    const next = { ...cur, ...p };
    if (p.level != null && p.level !== cur.level) next.levelSince = Date.now();
    s.gamePrefs[id] = next;
  }, { durable: true });
  return [prefs, set];
}

function GameIntro({ g }: { g: Game20 }) {
  const t = useT();
  const lang = useLang();
  const all = useAppState((s) => s.sessions);
  const sessions = useMemo(() => all.filter((s) => s.game === g.id), [all, g.id]);
  const [prefs, setPrefs] = usePrefs(g.id);
  const [view, setView] = useState<number>(prefs.level);
  const [run, setRun] = useState<null | 'real' | 'tutorial'>(null);
  const [count, setCount] = useState(20);
  const [tutOpen, setTutOpen] = useState(!prefs.tutorialDoneAt && sessions.length === 0);
  const sum = useMemo(() => summarize(sessions), [sessions]);
  const last = sessions.at(-1);
  const advice = last && last.status !== 'active' ? recommend(last) : null;
  const introKey = `${prefs.mode}:${bandOf(prefs.level).lo}`;
  const compact = prefs.intro !== 'always' && sessions.length > 0 && (prefs.intro === 'first' || prefs.lastIntroKey === introKey);

  const help = (
    <div className="col gap-s small">
      <strong>{t(g.guide.objective)}</strong>
      <ul style={{ margin: 0, paddingLeft: 18 }}>{g.guide.rules.map((x, i) => <li key={i}>{t(x)}</li>)}</ul>
      <ol style={{ margin: 0, paddingLeft: 18 }}>{g.guide.steps.map((x, i) => <li key={i}>{t(x)}</li>)}</ol>
      <div className="faint">{t(levelLabel(prefs.level))}: {g.levels[prefs.level - 1].changes.map((c) => t(c)).join(' · ')}</div>
    </div>
  );
  if (run) {
    const p: GamePrefs = run === 'tutorial' ? { ...prefs, mode: 'manual', timed: false, feedback: 'full' } : prefs;
    return <QuestionRunner module={moduleOf(g)} game={g.id} mode="custom" gens={[g.id]} questionCount={run === 'tutorial' ? 3 : count || undefined} title={g.name} game20={{ id: g.id, prefs: p, version: g.version, policy: g.policy }} help={help} tutorial={run === 'tutorial'}
      onExit={() => { if (run === 'tutorial') setPrefs({ tutorialDoneAt: Date.now() }); else setPrefs({ lastIntroKey: introKey }); setRun(null); }} />;
  }

  return (
    <div className={`col fade-in ${CAT_CLASS[g.cat]}`}>
      <div className="panel cat-accent">
        <div className="row between wrap gap-s">
          <div><h1 style={{ margin: 0 }}>{t(g.name)}</h1><div className="muted small">{t(g.desc)}</div></div>
          <span className="tag">{t(levelLabel(prefs.level))}</span>
        </div>
        <p className="mt">{t(g.guide.overview)}</p>
      </div>

      <details open className="panel">
        <summary><strong>{t(L('What is this game and how is it played?', 'Bu oyun nedir, nasıl oynanır?'))}</strong></summary>
        <div className="grid g2 mt">
          <Block title={L('What does it train?', 'Neyi çalıştırır?')} items={g.guide.trains} />
          <Block title={L('Rules', 'Kurallar')} items={g.guide.rules} />
          <Block title={L('Step by step', 'Adım adım')} items={g.guide.steps} ordered />
          <Block title={L('Scoring', 'Puanlama')} items={[...g.guide.scoring, L('Answers are saved one by one as you go; closing the app never loses them.', 'Cevaplar siz ilerledikçe tek tek kaydedilir; uygulamayı kapatmak onları kaybettirmez.')]} />
          <Block title={L('Common mistakes', 'Yaygın hatalar')} items={g.guide.mistakes} />
          <Block title={L('Recommended techniques', 'Önerilen teknikler')} items={g.guide.techniques} />
          <Block title={L('What changes with the level', 'Seviyeyle ne değişir')} items={g.dimensions} />
        </div>
      </details>

      <StrategyPanel gameKey={g.id} gameName={g.name} open={!compact} />
      {tutOpen ? <GameTutorial g={g} onPractice={() => setRun('tutorial')} onStart={() => { setTutOpen(false); setRun('real'); }} onClose={() => setTutOpen(false)} />
        : <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setTutOpen(true)}><GraduationCap size={14} /> {t(L('Interactive tutorial', 'Etkileşimli öğretici'))}</button>}

      {advice && prefs.mode === 'manual' && (
        <div className="panel tight level-note"><span>{t(L('After your last session', 'Son oturumunuzdan sonra'))}: {t(advice.text)}</span>
          {advice.id === 'up' && <button className="btn sm" onClick={() => { setPrefs({ level: clampLevel(prefs.level + 1) }); setView(clampLevel(prefs.level + 1)); }}>{t(L('Go up', 'Yükselt'))}</button>}
          {advice.id === 'down' && <button className="btn sm" onClick={() => { setPrefs({ level: clampLevel(prefs.level - 1) }); setView(clampLevel(prefs.level - 1)); }}>{t(L('Go down', 'İndir'))}</button>}
          {advice.id === 'untimed' && <button className="btn sm" onClick={() => setPrefs({ timed: false })}>{t(L('Turn the timer off', 'Zamanlayıcıyı kapat'))}</button>}
        </div>
      )}

      <div className="grid g2">
        <div className="panel">
          <div className="panel-head"><h2>{t(L('Difficulty levels', 'Zorluk seviyeleri'))}</h2><span className="small faint">{t(L('All levels are open — pick any.', 'Tüm seviyeler açık — istediğinizi seçin.'))}</span></div>
          <div className="ladder20">
            {sum.matrix.map((row) => (
              <button key={row.level} className={`st-${row.status} ${row.level === view ? 'sel' : ''}`} onClick={() => setView(row.level)} aria-label={`${t(LEVEL_NAMES[row.level - 1])} ${t(STATUS_INFO[row.status].name)}`} title={t(STATUS_INFO[row.status].name)}>
                <strong>{row.level}</strong>
                <span className="tiny faint">{row.attempts ? fmtPct(row.acc) : '·'}</span>
              </button>
            ))}
          </div>
          <div className="row wrap gap-s tiny faint mt">{(Object.keys(STATUS_INFO) as (keyof typeof STATUS_INFO)[]).map((k) => <span key={k} title={t(STATUS_INFO[k].rule)}>■ {t(STATUS_INFO[k].name)}</span>)}</div>
          <LevelDetail g={g} level={view} row={sum.matrix[view - 1]} onPick={() => setPrefs({ level: view })} picked={prefs.level === view} />
        </div>
        <StartPanel g={g} prefs={prefs} setPrefs={setPrefs} count={count} setCount={setCount} onStart={() => setRun('real')} onTutorial={() => setRun('tutorial')} />
      </div>


      <details className="panel" open={!compact}>
        <summary><strong>{t(L('Worked examples', 'Çözümlü örnekler'))}</strong> <span className="small faint">{t(L('beginner · intermediate · advanced', 'başlangıç · orta · ileri'))}</span></summary>
        <Examples g={g} />
      </details>

      <details className="panel" open>
        <summary><strong>{t(L('My progress', 'İlerlemem'))}</strong></summary>
        <ProgressPanel sessions={sessions} lang={lang} />
      </details>
    </div>
  );
}

function Block({ title, items, ordered }: { title: L; items: L[]; ordered?: boolean }) {
  const t = useT();
  const Tag = ordered ? 'ol' : 'ul';
  return <div><div className="small" style={{ fontWeight: 600 }}>{t(title)}</div><Tag className="small" style={{ margin: '4px 0 0', paddingLeft: 18 }}>{items.map((x, i) => <li key={i}>{t(x)}</li>)}</Tag></div>;
}

function LevelDetail({ g, level, row, onPick, picked }: { g: Game20; level: number; row: ReturnType<typeof summarize>['matrix'][number]; onPick: () => void; picked: boolean }) {
  const t = useT();
  const band = bandOf(level);
  return (
    <div className="mt col gap-s">
      <div className="row between wrap gap-s"><strong>{t(levelLabel(level))}</strong><span className="tag">{t(band.name)} · {band.lo}–{band.hi}</span></div>
      <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{g.levels[level - 1].changes.map((c, i) => <li key={i}>{t(c)}</li>)}</ul>
      <div className="small muted">{row.attempts
        ? t(Lf('Your record here: {0} attempts in {1} sessions, {2} correct, median {3} s — {4}.', 'Buradaki kaydınız: {1} oturumda {0} deneme, %{2} doğru, medyan {3} sn — {4}.', row.attempts, row.sessions, Math.round(row.acc * 100), +(row.medianMs / 1000).toFixed(1), STATUS_INFO[row.status].name))
        : t(L('You have not played this level yet.', 'Bu seviyeyi henüz oynamadınız.'))}</div>
      {!picked && <button className="btn sm" onClick={onPick}>{t(Lf('Set level {0}', 'Seviye {0}’i seç', level))}</button>}
    </div>
  );
}

function StartPanel({ g, prefs, setPrefs, count, setCount, onStart, onTutorial }: { g: Game20; prefs: GamePrefs; setPrefs: (p: Partial<GamePrefs>) => void; count: number; setCount: (n: number) => void; onStart: () => void; onTutorial: () => void }) {
  const t = useT();
  return (
    <div className="panel">
      <div className="panel-head"><h2>{t(L('Start', 'Başlat'))}</h2></div>
      <div className="col gap-s">
        <div className="seg">{DIFF_MODES.map((m) => <button key={m.id} className={prefs.mode === m.id ? 'on' : ''} onClick={() => setPrefs({ mode: m.id })}>{t(m.name)}</button>)}</div>
        <div className="small muted">{t(DIFF_MODES.find((m) => m.id === prefs.mode)!.desc)}</div>
        {prefs.mode === 'mixed' ? (
          <div className="row gap-s wrap small">{t(L('Range', 'Aralık'))}
            <select value={prefs.range[0]} onChange={(e) => setPrefs({ range: [+e.target.value, Math.max(+e.target.value, prefs.range[1])] })} aria-label="from">{Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>–
            <select value={prefs.range[1]} onChange={(e) => setPrefs({ range: [Math.min(prefs.range[0], +e.target.value), +e.target.value] })} aria-label="to">{Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
          </div>
        ) : (
          <label className="row gap-s small">{t(prefs.mode === 'adaptive' ? L('Current level', 'Mevcut seviye') : L('Level', 'Seviye'))}
            <input type="range" min={1} max={20} value={prefs.level} onChange={(e) => setPrefs({ level: +e.target.value })} aria-label="level" />
            <span className="mono">{prefs.level}</span>
          </label>
        )}
        <label className="row gap-s small"><input type="checkbox" checked={prefs.timed} onChange={(e) => setPrefs({ timed: e.target.checked })} /> {t(L('Time pressure (each question gets twice its target time)', 'Süre baskısı (her soruya hedef süresinin iki katı)'))}</label>
        <label className="row gap-s small">{t(L('Feedback', 'Geri bildirim'))}
          <select value={prefs.feedback} onChange={(e) => setPrefs({ feedback: e.target.value as GamePrefs['feedback'] })}>
            <option value="immediate">{t(L('Explanation after each answer', 'Her cevaptan sonra açıklama'))}</option>
            <option value="full">{t(L('Full explanation', 'Tam açıklama'))}</option>
            <option value="brief">{t(L('Brief (✓/✗ and the answer)', 'Kısa (✓/✗ ve cevap)'))}</option>
            <option value="after">{t(L('Review after the session', 'Oturum sonunda gözden geçir'))}</option>
          </select>
        </label>
        <label className="row gap-s small">{t(L('Questions per session', 'Oturum başına soru'))}
          <select value={count} onChange={(e) => setCount(+e.target.value)}>{[5, 10, 20, 30, 50, 0].map((n) => <option key={n} value={n}>{n || t(L('until I stop', 'ben durana kadar'))}</option>)}</select>
        </label>
        <label className="row gap-s small">{t(L('Show the introduction', 'Tanıtımı göster'))}
          <select value={prefs.intro} onChange={(e) => setPrefs({ intro: e.target.value as GamePrefs['intro'] })}>
            <option value="always">{t(L('always', 'her zaman'))}</option>
            <option value="first">{t(L('first time only', 'yalnızca ilk kez'))}</option>
            <option value="changes">{t(L('when mode or level band changes', 'mod veya seviye bandı değişince'))}</option>
          </select>
        </label>
        <div className="row gap-s wrap mt">
          <button className="btn primary" onClick={onStart}><Play size={15} /> {t(L('Start game', 'Oyunu başlat'))}</button>
          <button className="btn" onClick={onTutorial}><GraduationCap size={15} /> {t(L('Guided practice (3 questions, not recorded)', 'Rehberli alıştırma (3 soru, kaydedilmez)'))}</button>
        </div>
        {prefs.tutorialDoneAt && <div className="tiny faint">{t(L('Guided practice completed', 'Rehberli alıştırma tamamlandı'))}: {new Date(prefs.tutorialDoneAt).toLocaleDateString()}</div>}
        <div className="tiny faint">{t(Lf('{0} · version {1}', '{0} · sürüm {1}', g.id, g.version))}</div>
      </div>
    </div>
  );
}

function Examples({ g }: { g: Game20 }) {
  const t = useT();
  const [seed, setSeed] = useState(1);
  const qs = useMemo(() => [1, 10, 20].map((lv) => ({ lv, q: buildQuestion(g.id, seed * 104729 + lv, lv) })), [g.id, seed]);
  return (
    <div className="col gap-s mt">
      <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setSeed((s) => s + 1)}><Shuffle size={14} /> {t(L('Other examples', 'Başka örnekler'))}</button>
      <div className="grid g3">
        {qs.map(({ lv, q }) => (
          <div key={lv} className="col gap-s" style={{ minWidth: 0 }}>
            <span className="tag" style={{ alignSelf: 'flex-start' }}>{t(levelLabel(lv))}</span>
            <div><MathText text={t(q.prompt)} /></div>
            {q.exhibit && <Exhibit ex={q.exhibit} />}
            <details><summary className="small">{t(L('Show the solution', 'Çözümü göster'))}</summary>
              <div className="small mt"><span className="mono" style={{ color: 'var(--correct)' }}><MathText text={t(q.answerText)} /></span></div>
              <div className="small" style={{ fontWeight: 600 }}><Zap size={12} /> {t(L('How to calculate mentally', 'Zihinden nasıl hesaplanır'))}: {t(q.fastest.title)}</div>
              <ol className="small" style={{ margin: 0, paddingLeft: 18 }}>{q.fastest.steps.map((s, i) => <li key={i}>{t(s)}</li>)}</ol>
              {q.alternatives.map((m, i) => <div key={i} className="small faint">{t(m.title)}: {m.steps.map((s) => t(s)).join(' · ')}</div>)}
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgressPanel({ sessions, lang }: { sessions: SessionRecord[]; lang: 'en' | 'tr' }) {
  const t = useT();
  const [range, setRange] = useState('all');
  const days = RANGES.find((r) => r.id === range)!.days;
  const from = days ? Date.now() - days * DAY : 0;
  const ss = sessions.filter((s) => s.startedAt >= from && s.items.length);
  const sum = summarize(ss);
  const recs = records(sessions);
  const bm = benchmark(sessions);
  const date = (x: number) => (Number.isFinite(x) ? new Date(x).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB') : '—');
  if (!sessions.some((s) => s.items.length)) return <div className="empty mt">{t(L('No sessions yet. Your history will appear here automatically.', 'Henüz oturum yok. Geçmişiniz burada otomatik görünecek.'))}</div>;
  const pts = ss.map((s, i) => ({ x: i + 1, acc: (100 * s.items.filter((k) => k.correct).length) / s.items.length, med: [...s.items.map((k) => k.ms)].sort((a, b) => a - b)[Math.floor(s.items.length / 2)] / 1000, lv: s.levels?.at(-1) ?? s.items.at(-1)!.difficulty }));
  return (
    <div className="col gap-s mt">
      <div className="seg">{RANGES.map((r) => <button key={r.id} className={range === r.id ? 'on' : ''} onClick={() => setRange(r.id)}>{t(r.name)}</button>)}</div>
      <div className="grid g4 small">
        <div>{t(L('Sessions', 'Oturum'))}: <strong className="mono">{sum.sessions}</strong></div>
        <div>{t(L('Attempts', 'Deneme'))}: <strong className="mono">{sum.attempts}</strong></div>
        <div>{t(L('Correct / wrong', 'Doğru / yanlış'))}: <strong className="mono">{sum.correct} / {sum.attempts - sum.correct}</strong></div>
        <div>{t(L('Accuracy', 'Doğruluk'))}: <strong className="mono">{fmtPct(sum.acc)}</strong></div>
        <div>{t(Lf('Recent ({0})', 'Son ({0})', sum.recentN))}: <strong className="mono">{fmtPct(sum.recentAcc)}</strong></div>
        <div>{t(L('Median / mean time', 'Medyan / ortalama süre'))}: <strong className="mono">{(sum.medianMs / 1000).toFixed(1)} / {(sum.meanMs / 1000).toFixed(1)} s</strong></div>
        <div>{t(L('Training time', 'Antrenman süresi'))}: <strong className="mono">{Math.round(sum.durationMs / 60000)} {t(L('min', 'dk'))}</strong></div>
        <div>{t(L('Highest level ≥ 80% (≥ 10 att.)', 'En yüksek seviye ≥ %80 (≥ 10 den.)'))}: <strong className="mono">{sum.highestLevel ?? '—'}</strong></div>
        <div>{t(L('First / last session', 'İlk / son oturum'))}: <strong className="mono">{date(sum.first)} / {date(sum.last)}</strong></div>
        <div>{t(L('Active days (30 d)', 'Aktif gün (30 g)'))}: <strong className="mono">{sum.activeDays30}</strong></div>
      </div>
      {pts.length >= 2 && (
        <div className="grid g3">
          <div><div className="tiny faint">{t(L('Accuracy per session, %', 'Oturum başına doğruluk, %'))}</div><LineChart series={[{ name: '%', color: 'var(--correct)', points: pts.map((p) => ({ x: p.x, y: p.acc })) }]} yMin={0} yMax={100} height={140} /></div>
          <div><div className="tiny faint">{t(L('Median time per session, s', 'Oturum başına medyan süre, sn'))}</div><LineChart series={[{ name: 's', color: 'var(--info)', points: pts.map((p) => ({ x: p.x, y: p.med })) }]} height={140} /></div>
          <div><div className="tiny faint">{t(L('Level per session', 'Oturum başına seviye'))}</div><LineChart series={[{ name: 'L', color: 'var(--math)', points: pts.map((p) => ({ x: p.x, y: p.lv })) }]} yMin={1} yMax={20} height={140} /></div>
        </div>
      )}
      {bm && (
        <div className="small">{t(Lf('Benchmark at level {0} (same level, {1} attempts each): accuracy {2}% → {3}%, median {4} s → {5} s.', 'Seviye {0} kıyası (aynı seviye, her biri {1} deneme): doğruluk %{2} → %{3}, medyan {4} sn → {5} sn.', bm.level, bm.first.n, Math.round(bm.first.acc * 100), Math.round(bm.now.acc * 100), +(bm.first.med / 1000).toFixed(1), +(bm.now.med / 1000).toFixed(1)))}</div>
      )}
      {recs.length > 0 && (
        <table className="table small"><thead><tr><th>{t(L('Personal record', 'Kişisel rekor'))}</th><th>{t(L('Value', 'Değer'))}</th><th>{t(L('Level', 'Seviye'))}</th><th>{t(L('Date', 'Tarih'))}</th></tr></thead>
          <tbody>{recs.map((r, i) => <tr key={i}><td>{t(r.name)}</td><td className="mono">{r.value}</td><td className="mono">{r.level}</td><td className="mono">{date(r.t)}</td></tr>)}</tbody></table>
      )}
      <details><summary className="small">{t(L('Per-level table (1–20)', 'Seviye tablosu (1–20)'))}</summary>
        <div style={{ overflowX: 'auto' }}><table className="table small mono"><thead><tr><th>L</th><th>{t(L('Attempts', 'Deneme'))}</th><th>{t(L('Sessions', 'Oturum'))}</th><th>%</th><th>{t(L('Median s', 'Medyan sn'))}</th><th>{t(L('Best s', 'En iyi sn'))}</th><th>{t(L('Last', 'Son'))}</th><th>{t(L('Status', 'Durum'))}</th></tr></thead>
          <tbody>{summarize(sessions).matrix.map((r) => <tr key={r.level}><td>{r.level}</td><td>{r.attempts}</td><td>{r.sessions}</td><td>{r.attempts ? Math.round(r.acc * 100) : '—'}</td><td>{r.attempts ? (r.medianMs / 1000).toFixed(1) : '—'}</td><td>{Number.isFinite(r.bestMs) ? (r.bestMs / 1000).toFixed(1) : '—'}</td><td>{date(r.last)}</td><td>{t(STATUS_INFO[r.status].name)}</td></tr>)}</tbody></table></div>
      </details>
      <div className="tiny faint">{t(L('Statuses use fixed, stated thresholds on your own attempts; they are not rankings against other people.', 'Durumlar kendi denemeleriniz üzerinde sabit, belirtilmiş eşikler kullanır; başkalarıyla karşılaştırma değildir.'))} {BANDS.length ? '' : ''}</div>
    </div>
  );
}
