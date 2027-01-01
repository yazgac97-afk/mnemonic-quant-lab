/**
 * Drills (Trader Math layout): hub of all gambling topics → topic page (settings left, statistics right,
 * "How to play" with a worked example below) → 3-2-1 → menu-free round → result page.
 * Rounds are ordinary gambling practice runs: answers save as you play, misses go to the Mistake Notebook.
 */
import { ModuleSummary } from '../components/ModuleSummary';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Play } from 'lucide-react';
import { L, Lf, useLang, useT } from '../../i18n';
import { useAppState, type SessionRecord } from '../../core/store';
import type { ScreenProps } from '../routes';
import { TOPICS, TOPIC_BY_ID, GROUP_NAME, genGQ, checkGQ, gAnswerText, variantCount, V3_SEED, type GGroup, type GTopic, type GQ } from '../../engines/gamble/questions';
import { TOPIC_GUIDE } from '../../engines/gamble/guides';
import { varietyMaker } from '../../engines/gamble/plan';
import { Runner } from '../screens/optlab/Runner';
import { ACCENT, rebuildGQ } from '../screens/gamble/rebuild';
import { Markdown } from '../components/Markdown';
import { requestResume, resumableSessions, progressText } from '../../core/resume';
import { registerSessionNames } from '../../core/sessionNames';
import { Head, Hub, MarkBtn, Segs, ScoreChart, type HubSection } from './kit';
import { topicStats } from '../../core/modprogress';

const GROUPS: GGroup[] = ['arith', 'prob', 'combi', 'betting', 'roulette', 'craps', 'baccarat', 'blackjack', 'holdem', 'omaha'];
const GROUP_DESC: Record<GGroup, L> = {
  arith: L('Addition, subtraction, multiplication (also 3 × 3 digits), negative numbers, decimals, division with remainder, square roots and the fraction table — each answer comes with the full written method.', 'Toplama, çıkarma, çarpma (3 × 3 basamak dahil), negatif sayılar, ondalıklar, kalanlı bölme, karekök ve kesir ezberi — her cevabın altında yazılı yöntemi adım adım.'),
  prob: L('Rules, counting, expected value and the binomial — the tools every other topic uses.', 'Kurallar, sayma, beklenen değer ve binom — diğer bütün konuların kullandığı araçlar.'),
  combi: L('Count, choose, lotteries and the binomial, as Bollman uses them.', 'Bollman’ın kullandığı haliyle sayma, seçme, loto ve binom.'),
  roulette: L('House edges, wheels with more zeros, betting systems.', 'Kasa avantajı, daha çok sıfırlı çarklar, bahis sistemleri.'),
  craps: L('Line bets, odds, proposition bets.', 'Line bahisleri, odds, prop bahisler.'),
  baccarat: L('The tableau, edges and side bets.', 'Tablo, avantajlar ve yan bahisler.'),
  blackjack: L('Basic strategy, counting and rule changes.', 'Temel strateji, kart sayma ve kural değişiklikleri.'),
  holdem: L('Outs, pot odds and flops — Dittmar’s poker maths.', 'Out’lar, pot oranı ve flop’lar — Dittmar’ın poker matematiği.'),
  omaha: L('Omaha Hi-Lo hands and draws.', 'Omaha Hi-Lo elleri ve çekişleri.'),
  betting: L('Odds formats and implied probability, the bookmaker’s margin, Kelly staking, variance of a bet and the gambler’s ruin.', 'Oran biçimleri ve zımni olasılık, bahisçinin marjı, Kelly ile bahis büyüklüğü, bir bahsin varyansı ve kumarbazın iflası.'),
};
const gName = (g: GGroup): L => L(GROUP_NAME[g][0], GROUP_NAME[g][1]);
const tName = (id: string): L => { const d = TOPIC_BY_ID[id as GTopic]; return d ? L(d.en, d.tr) : L(id, id); };
// Results and Continue cards show "Dice sums" instead of the internal key
registerSessionNames((g) => (g.startsWith('gamble:topic:') ? tName(g.slice(13)) : undefined));

/** first sentence of a real question of this topic, as plain text (card blurb) */
const plain = (s: string) => s.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\\(times|cdot)/g, '×').replace(/\\[a-zA-Z]+/g, '').replace(/[$*_{}]/g, '').replace(/\s+/g, ' ').trim();
const sampleLine = (id: GTopic) => { const p = plain(genGQ(id, 1234567).prompt); const m = /^(.{20,170}?[.?!])(\s|$)/.exec(p); return m ? m[1] : p.slice(0, 160); };

/** per-topic results from every gambling session (drills, practice, tests) */
function topicRuns(sessions: SessionRecord[], id: string) {
  return sessions.filter((s) => s.game.startsWith('gamble:')).map((s) => {
    const xs = s.items.filter((i) => i.category === id);
    return { t: s.startedAt, n: xs.length, ok: xs.filter((i) => i.correct).length, ms: xs.map((i) => i.ms).filter((m) => m > 0).sort((a, b) => a - b), mine: s.game === `gamble:topic:${id}` };
  }).filter((r) => r.n > 0).sort((a, b) => a.t - b.t);
}
/** a topic counts as finished once one of its own rounds was completed (27 Dec 2026) */
const topicDone = (sessions: SessionRecord[], id: string) => sessions.some((s) => s.game === `gamble:topic:${id}` && (s.status ?? 'completed') === 'completed' && s.items.length > 0);
const pct = (ok: number, n: number) => (n ? Math.round((100 * ok) / n) : 0);
const median = (xs: number[]) => (xs.length ? xs[Math.floor((xs.length - 1) / 2)] : NaN);
const dt = (t: number, lang: string) => new Date(t).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function GDrills({ go, sub }: ScreenProps) {
  const id = sub && TOPIC_BY_ID[sub as GTopic] ? (sub as GTopic) : null;
  return id ? <TopicPage id={id} go={go} key={id} /> : <DrillHub go={go} />;
}

function DrillHub({ go }: { go: ScreenProps['go'] }) {
  const t = useT();
  const lang = useLang();
  const sessions = useAppState((s) => s.sessions);
  const skipped = useAppState((s) => s.skipped);
  const sections: HubSection[] = useMemo(() => {
    const mix: HubSection = {
      id: 'mix', title: L('Mixed', 'Karışık'), desc: L('Several topics in one round.', 'Tek turda birden çok konu.'),
      cards: [
        { id: 'mix-practice', art: 'mixed', title: L('Mixed practice', 'Karışık alıştırma'), blurb: L('Pick any topics and practise them together, with a worked solution after each question.', 'İstediğin konuları seç ve birlikte çalış; her sorudan sonra çözümüyle.'), onOpen: () => go('gamble', 'practice'), cta: L('Open', 'Aç') },
        { id: 'mix-daily', art: 'daily', title: L('Today’s training', 'Bugünün antrenmanı'), blurb: L('Cards, mistakes due for a retry, your weakest topics and a game — in one plan.', 'Kartlar, tekrarı gelen hatalar, en zayıf konuların ve bir oyun — tek planda.'), onOpen: () => go('today'), cta: L('Open', 'Aç') },
      ],
    };
    return [mix, ...GROUPS.map((g) => ({
      id: g, title: gName(g), desc: GROUP_DESC[g],
      cards: TOPICS.filter((x) => x.group === g).map((x) => {
        const runs = topicRuns(sessions, x.id); const n = runs.reduce((a, r) => a + r.n, 0), ok = runs.reduce((a, r) => a + r.ok, 0);
        const line = sampleLine(x.id);
        const dn = topicDone(sessions, x.id);
        return { id: x.id, art: g, title: L(x.en, x.tr), blurb: L(line, line), search: `${g} ${GROUP_NAME[g].join(' ')}`, meta: n ? t(Lf('{0}% · {1} answers', '%{0} · {1} cevap', pct(ok, n), n)) : '', done: dn, status: skipped?.[`mod:g-${g}`] ? 'skipped' as const : dn ? 'done' as const : n ? 'started' as const : 'new' as const, onOpen: () => go('gdrills', x.id) };
      }),
    }))];
  }, [sessions, lang, skipped]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="tm-sw">
      <Head title={t(L('Drills', 'Alıştırmalar'))} lead={t(L('Every topic from Bollman and Dittmar as a short, repeatable round. Open one to choose the length, see your statistics and a worked example.', 'Bollman ve Dittmar’daki her konu kısa, tekrarlanabilir bir tur olarak. Birini aç: uzunluğu seç, istatistiklerini ve çözümlü bir örneği gör.'))} />
      <DrillShortcuts go={go} sessions={sessions} />
      <Hub hubKey="drills" sections={sections} placeholder={L('Search topics (e.g. outs, roulette, EV)', 'Konu ara (ör. out, rulet, beklenen değer)')} collapsible statusFilter />
    </div>
  );
}

/** 28 Dec 2026: three short rows on top — continue, suggested (weakest), new */
function DrillShortcuts({ go, sessions }: { go: ScreenProps['go']; sessions: SessionRecord[] }) {
  const t = useT();
  const skipped = useAppState((s) => s.skipped);
  const stats = useMemo(() => topicStats(sessions), [sessions]);
  const live = TOPICS.filter((x) => !skipped?.[`mod:g-${x.group}`]);
  const last = [...stats.entries()].filter(([id]) => TOPIC_BY_ID[id as GTopic]).sort((a, b) => b[1].last - a[1].last).slice(0, 3);
  const weak = [...stats.entries()].filter(([id, x]) => TOPIC_BY_ID[id as GTopic] && x.n >= 3 && live.some((y) => y.id === id)).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 3);
  const fresh = live.filter((x) => !stats.get(x.id)?.n).slice(0, 3);
  const row = (label: L, ids: string[], extra?: (id: string) => string) => ids.length ? (
    <div className="dsc-row"><span className="dsc-l">{t(label)}</span>{ids.map((id) => <button key={id} className="chip" onClick={() => go('gdrills', id)}>{t(tName(id))}{extra ? <span className="tiny muted"> · {extra(id)}</span> : null}</button>)}</div>
  ) : null;
  if (!last.length && !fresh.length) return null;
  return (
    <div className="dsc">
      {row(L('Continue', 'Devam et'), last.map(([id]) => id))}
      {row(L('Suggested (weakest)', 'Önerilen (en zayıf)'), weak.map(([id]) => id), (id) => { const x = stats.get(id)!; return `${pct(x.ok, x.n)}%`; })}
      {row(L('New', 'Yeni'), fresh.map((x) => x.id))}
    </div>
  );
}

// ---------- topic page ----------
type Len = 'short' | 'medium' | 'long' | 'custom';
const LEN_N: Record<Exclude<Len, 'custom'>, number> = { short: 8, medium: 15, long: 25 };
interface Cfg { len: Len; n: number; mode: 'practice' | 'test' }
const cfgKey = (id: string) => `mql.tm.cfg.${id}`;
const loadCfg = (id: string): Cfg => { try { const c = JSON.parse(localStorage.getItem(cfgKey(id)) ?? 'null'); if (c && c.len && c.mode) return { len: c.len, n: Math.max(5, Math.min(50, +c.n || 15)), mode: c.mode }; } catch { /* */ } return { len: 'medium', n: 15, mode: 'practice' }; };
const CD_KEY = 'mql.tm.countdown';
const countdownOn = () => { try { return localStorage.getItem(CD_KEY) !== '0'; } catch { return true; } };

function TopicPage({ id, go }: { id: GTopic; go: ScreenProps['go'] }) {
  const t = useT();
  const lang = useLang();
  const def = TOPIC_BY_ID[id];
  const sessions = useAppState((s) => s.sessions);
  const openMistakes = useAppState((s) => s.mistakes.filter((m) => !m.resolved && m.gen === `gamble:${id}`).length);
  const [cfg, setCfg] = useState<Cfg>(() => loadCfg(id));
  const [cd, setCd] = useState(countdownOn);
  const [phase, setPhase] = useState<'page' | 'count' | 'play'>('page');
  const [runKey, setRunKey] = useState(0);
  const [chartMode, setChartMode] = useState<'sess' | 'day'>('sess');
  useEffect(() => { try { localStorage.setItem(cfgKey(id), JSON.stringify(cfg)); } catch { /* */ } }, [cfg, id]);
  useEffect(() => {
    const on = phase !== 'page';
    document.documentElement.classList.toggle('tm-play', on);
    document.querySelector('.main')?.scrollTo?.(0, 0);
    return () => document.documentElement.classList.remove('tm-play');
  }, [phase]);
  const n = cfg.len === 'custom' ? cfg.n : LEN_N[cfg.len];
  const runs = topicRuns(sessions, id);
  const scored = runs.filter((r) => r.n >= 3);
  const accs = scored.map((r) => pct(r.ok, r.n));
  const best = accs.length ? Math.max(...accs) : null;
  const avg = accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : null;
  const last = runs.length ? runs[runs.length - 1] : null;
  const resumeS = resumableSessions(sessions).find((s) => s.game === `gamble:topic:${id}`);
  const title = t(L(def.en, def.tr));
  // your average and best before this round (the round itself is saved as you play)
  const [snap, setSnap] = useState<{ avg: number | null; best: number | null }>({ avg: null, best: null });
  const start = () => { setSnap({ avg, best }); setRunKey((k) => k + 1); setPhase(cd ? 'count' : 'play'); };
  const make = useMemo(() => varietyMaker([id], 3), [id, runKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const example = useMemo(() => genGQ(id, 7_771_001), [id, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  // more worked examples: one of each question type, then fresh ones on request
  const [exN, setExN] = useState(0);
  const examples = useMemo(() => {
    const vc = variantCount(id), out: GQ[] = [], seen = new Set<string>([example.prompt]);
    for (let k = 0; out.length < 3 + exN && k < 60; k++) {
      const v = (k + 1) % vc, j = 1009 + 37 * k + 101 * Math.floor(k / vc);
      const q = genGQ(id, V3_SEED + 7 * (vc * j + v) + (k % 7));
      if (!seen.has(q.prompt)) { seen.add(q.prompt); out.push(q); }
    }
    return out;
  }, [id, lang, exN, example]); // eslint-disable-line react-hooks/exhaustive-deps
  const guide = TOPIC_GUIDE[id];

  if (phase === 'count') return <Countdown name={title} onDone={() => setPhase('play')} />;
  if (phase === 'play') {
    const tn = (x: string): [string, string] => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; };
    return (
      <div className="tm-playwrap">
        <Runner<GQ> key={runKey} title={title} make={make} count={n} timed={cfg.mode === 'test'} game={`topic:${id}`} prefix="gamble" accent={ACCENT}
          check={checkGQ} answerOf={gAnswerText} topicName={tn} resumeProps={{ kind: cfg.mode, topics: [id], title, count: n, game: `topic:${id}` }} rebuild={rebuildGQ}
          onExit={() => setPhase('page')}
          renderResult={({ items, review }) => (
            <Result items={items} avg={snap.avg} best={snap.best} practice={false} test={cfg.mode === 'test'} openMistakes={openMistakes}
              onAgain={start} onSettings={() => setPhase('page')} onAll={() => { setPhase('page'); go('gdrills'); }} onMistakes={() => { setPhase('page'); go('mistakes'); }} review={review} />
          )} />
      </div>
    );
  }

  const lenOpts: [Len, L][] = [['short', L('Short', 'Kısa')], ['medium', L('Medium', 'Orta')], ['long', L('Long', 'Uzun')], ['custom', L('Custom', 'Özel')]];
  const pts = (chartMode === 'sess' ? scored.map((r) => ({ v: pct(r.ok, r.n), t: r.t })) : Object.values(scored.reduce<Record<string, { v: number[]; t: number }>>((a, r) => { const k = new Date(r.t).toDateString(); (a[k] ??= { v: [], t: r.t }).v.push(pct(r.ok, r.n)); return a; }, {})).map((d) => ({ v: d.v.reduce((x, y) => x + y, 0) / d.v.length, t: d.t }))).slice(-20);
  const top = scored.map((r) => ({ ...r, a: pct(r.ok, r.n) })).sort((a, b) => b.a - a.a || b.t - a.t).slice(0, 6);
  const fmtP = (v: number) => `${Math.round(v)}%`;
  return (
    <div className="tm-sw tm-game">
      <Head crumb={{ label: L('Drills', 'Alıştırmalar'), onClick: () => go('gdrills') }} title={title}
        lead={<><b>{t(gName(def.group))}.</b> {t(GROUP_DESC[def.group])}</>}
        right={<button className="tm-pill" onClick={() => { const el = document.getElementById('tm-how') as HTMLDetailsElement | null; if (el) { el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }}>{t(L('How to play', 'Nasıl oynanır'))} ↓</button>} />
      <div className="msum-strip">
        {topicDone(sessions, id) && <span className="msum-done">✓ {t(L('Finished', 'Tamamlandı'))}{last ? ` · ${dt(last.t, lang)}` : ''}</span>}
        <ModuleSummary moduleKey={`topic:${id}`} title={title} scope="drill" />
      </div>
      <div className="tm-two">
        <section className="tm-pc">
          <div className="tm-pct"><h2>{t(L('Settings', 'Ayarlar'))}</h2><MarkBtn id={id} /></div>
          {resumeS && (
            <div className="tm-rsm">
              <div><b>{t(L('Unfinished session', 'Yarım kalan oturum'))}</b><span>{t(L('Question', 'Soru'))} {progressText(resumeS)} · {dt(resumeS.startedAt + resumeS.durationMs, lang)}</span></div>
              <button className="tm-pbtn pri" onClick={() => requestResume(resumeS.id)}>{t(L('Continue', 'Devam et'))}</button>
            </div>
          )}
          <div className="tm-fld">
            <div className="tm-fl2">{t(L('Length', 'Uzunluk'))}<b>{n} {t(L('questions', 'soru'))}</b></div>
            <Segs opts={lenOpts} value={cfg.len} onChange={(v) => setCfg({ ...cfg, len: v, n: v === 'custom' ? cfg.n : LEN_N[v] })} />
          </div>
          {cfg.len === 'custom' && (
            <div className="tm-fld">
              <div className="tm-fl2"><span>{t(L('Number of questions', 'Soru sayısı'))}</span><b>{cfg.n}</b></div>
              <input className="tm-rng" type="range" min={5} max={50} step={1} value={cfg.n} aria-label={t(L('Number of questions', 'Soru sayısı'))}
                style={{ ['--p' as string]: `${(100 * (cfg.n - 5)) / 45}%` }} onChange={(e) => setCfg({ ...cfg, n: +e.target.value })} />
              <div className="tm-mm2"><span>5</span><span>50</span></div>
            </div>
          )}
          <div className="tm-fld">
            <div className="tm-fl2">{t(L('Mode', 'Mod'))}</div>
            <Segs soft opts={[['practice', L('Practice', 'Alıştırma')], ['test', L('Test', 'Test')]]} value={cfg.mode} onChange={(v) => setCfg({ ...cfg, mode: v })} />
            <p className="tm-sm3">{cfg.mode === 'practice' ? t(L('A worked solution after every question; hints and the AI tutor are available.', 'Her sorudan sonra çözüm; ipucu ve YZ öğretmen açık.')) : t(L('No hints, no AI and no solutions until the end — then every question is reviewed.', 'Sonuna kadar ipucu, YZ ve çözüm yok — sonra her soru tek tek incelenir.'))}</p>
          </div>
          <label className="tm-ckb"><input type="checkbox" checked={cd} onChange={(e) => { setCd(e.target.checked); try { localStorage.setItem(CD_KEY, e.target.checked ? '1' : '0'); } catch { /* */ } }} />{t(L('3-2-1 countdown before the round', 'Turdan önce 3-2-1 geri sayım'))}</label>
          <button className="tm-start" onClick={start}><Play size={17} />{resumeS ? t(L('Start a new session', 'Yeni oturum başlat')) : t(L('Start session', 'Oturumu başlat'))}</button>
          <p className="tm-sm3">{t(L('Answers are saved as you play; missed questions go to the Mistake Notebook.', 'Cevaplar oynarken kaydedilir; yanlışlar Hata Defteri’ne gider.'))}</p>
        </section>
        <div className="tm-rcol">
          {last && (
            <section className="tm-pc">
              <div className="tm-pct"><h2>{t(L('Last session', 'Son oturum'))}</h2>{openMistakes > 0 && <button className="tm-pill" onClick={() => go('mistakes')}>{t(Lf('View mistakes ({0})', 'Hataları gör ({0})', openMistakes))}</button>}</div>
              <div className="tm-cells tm-l4">
                <div><span>{t(L('Accuracy', 'İsabet'))}</span><b>{pct(last.ok, last.n)}%</b></div>
                <div><span>{t(L('Correct', 'Doğru'))}</span><b>{last.ok}/{last.n}</b></div>
                <div><span>{t(L('Median time', 'Medyan süre'))}</span><b>{Number.isFinite(median(last.ms)) ? `${(median(last.ms) / 1000).toFixed(1)} ${t(L('s', 'sn'))}` : '—'}</b></div>
                <div><span>{t(L('When', 'Ne zaman'))}</span><b>{dt(last.t, lang)}</b></div>
              </div>
            </section>
          )}
          <section className="tm-pc">
            <h2>{t(L('Statistics', 'İstatistik'))}</h2>
            <div className="tm-st1">
              <div className="tm-bst"><span>{t(L('Your best result', 'En iyi sonucun'))}</span><b>{best == null ? '—' : `${best}%`}</b><i>{t(L('accuracy', 'isabet'))}</i></div>
              <div className="tm-cells">
                <div><span>{t(L('Latest', 'Son'))}</span><b>{scored.length ? `${accs[accs.length - 1]}%` : '—'}</b></div>
                <div><span>{t(L('Average', 'Ortalama'))}</span><b>{avg == null ? '—' : `${Math.round(avg)}%`}</b></div>
                <div><span>{t(L('Sessions', 'Oturum'))}</span><b>{runs.length}</b></div>
              </div>
            </div>
            {pts.length ? (
              <>
                <div className="tm-ctop"><span className="tm-avk">{t(L('dashed line: average · sessions with 3+ answers on this topic', 'kesikli çizgi: ortalama · bu konuda 3+ cevaplı oturumlar'))}</span>
                  <Segs soft opts={[['sess', L('Last sessions', 'Son oturumlar')], ['day', L('By day', 'Günlük')]]} value={chartMode} onChange={setChartMode} /></div>
                <ScoreChart pts={pts} fmt={fmtP} label={t(Lf('Accuracy chart, {0} points', 'İsabet grafiği, {0} nokta', pts.length))} />
              </>
            ) : (
              <div className="tm-empt"><b>{t(L('No sessions yet', 'Henüz oturum yok'))}</b><p>{t(L('Your first session starts the chart.', 'İlk oturumun grafiği başlatır.'))}</p></div>
            )}
          </section>
          {top.length >= 2 && (
            <section className="tm-pc">
              <h2>{t(L('Your best sessions', 'En iyi oturumların'))}</h2>
              <div className="tm-lb tm-rows">{top.map((r, i) => <div className="tm-rw" key={i}><span><i className={`tm-rk ${i < 3 ? 'hi' : ''}`}>{i + 1}</i>{dt(r.t, lang)}</span><b>{r.a}% · {r.ok}/{r.n}</b></div>)}</div>
              <p className="tm-sm3">{t(L('Stored only on this device (and in your own backups).', 'Yalnızca bu cihazda (ve kendi yedeklerinde) saklanır.'))}</p>
            </section>
          )}
        </div>
      </div>
      {guide && (
        <details className="tm-how" open>
          <summary>{t(L('Method', 'Yöntem'))}</summary>
          <div className="tm-guide"><Markdown text={lang === 'tr' ? guide.tr : guide.en} /></div>
        </details>
      )}
      <details className="tm-how" id="tm-how" open>
        <summary>{t(L('How to play', 'Nasıl oynanır'))}</summary>
        <div>
          <ol className="tm-ex-steps">
            <li>{t(L('Choose a length and a mode on the left, then press Start session.', 'Soldan uzunluğu ve modu seç, sonra Oturumu başlat’a bas.'))}</li>
            <li>{t(L('Answer each question: tap an option, or type a number, a percentage or a fraction (a/b). Decimals use a point.', 'Her soruyu cevapla: bir seçeneğe dokun ya da sayı, yüzde veya kesir (a/b) yaz. Ondalık için nokta kullan.'))}</li>
            <li>{cfg.mode === 'practice' ? t(L('After each answer the worked solution opens; press Next to go on.', 'Her cevaptan sonra çözüm açılır; devam etmek için Sonraki’ye bas.')) : t(L('In Test mode nothing is shown until the end; then you get the score and a review of every question.', 'Test modunda sona kadar hiçbir şey gösterilmez; sonunda puanı ve her sorunun incelemesini görürsün.'))}</li>
            <li>{t(L('Your score is the share of correct answers. Missed questions come back later in the Mistake Notebook — with new numbers once you get them right.', 'Puanın doğru cevapların oranıdır. Yanlışlar daha sonra Hata Defteri’nde geri gelir — bir kez doğru yapınca yeni sayılarla.'))}</li>
          </ol>
          <h3 style={{ marginTop: 18 }}>{t(L('A worked example', 'Çözümlü bir örnek'))}</h3>
          <div className="tm-ex-q"><Markdown text={example.prompt} /></div>
          <div><b>{t(L('Answer', 'Cevap'))}:</b> <Markdown text={gAnswerText(example)} /></div>
          <ol className="tm-ex-steps">{example.solution.map((s, i) => <li key={i}><Markdown text={s} /></li>)}</ol>
          {example.rationale && <div className="small muted" style={{ marginTop: 10 }}><Markdown text={example.rationale} /></div>}
        </div>
      </details>
      <details className="tm-how" open>
        <summary>{t(L('More worked examples', 'Daha fazla çözümlü örnek'))} · {examples.length}</summary>
        <div className="tm-exs">
          {examples.map((q, k) => <WorkedExample key={q.id} n={k + 2} q={q} />)}
          <button className="tm-pill" onClick={() => setExN((x) => x + 3)}>{t(L('Show 3 more examples', '3 örnek daha göster'))}</button>
        </div>
      </details>
      <p className="tm-more"><button onClick={() => go('gamble')}>{t(L('Read the lessons in the topic library →', 'Dersleri konu kütüphanesinde oku →'))}</button></p>
    </div>
  );
}

/** a worked example: the question, then (on tap) the answer and every step */
function WorkedExample({ n, q }: { n: number; q: GQ }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div className="tm-ex">
      <div className="tm-ex-q"><b>{t(L('Example', 'Örnek'))} {n}.</b> <Markdown text={q.prompt} /></div>
      {open ? (
        <>
          <div><b>{t(L('Answer', 'Cevap'))}:</b> <Markdown text={gAnswerText(q)} /></div>
          <ol className="tm-ex-steps">{q.solution.map((s, i) => <li key={i}><Markdown text={s} /></li>)}</ol>
          {q.rationale && <div className="small muted"><Markdown text={q.rationale} /></div>}
        </>
      ) : <button className="tm-pill" onClick={() => setOpen(true)}>{t(L('Try it, then show the solution', 'Önce dene, sonra çözümü göster'))}</button>}
    </div>
  );
}

/** 3-2-1 before a round; a tap or any key skips it. */
function Countdown({ name, onDone }: { name: string; onDone: () => void }) {
  const t = useT();
  const [k, setK] = useState(3);
  useEffect(() => {
    const iv = setInterval(() => setK((x) => x - 1), 800);
    const key = (e: KeyboardEvent) => { if (e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); onDone(); };
    window.addEventListener('keydown', key, true);
    return () => { clearInterval(iv); window.removeEventListener('keydown', key, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (k <= 0) onDone(); }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="tm-cdn" role="status" onClick={onDone}>
      <span>{name}</span>
      <b key={k}>{Math.max(1, k)}</b>
      <small>{t(L('tap to skip', 'atlamak için dokun'))}</small>
    </div>
  );
}

/** "Session complete" page: one sentence against your own average, four numbers, Play again / Change settings, then the review. */
function Result({ items, avg, best, test, openMistakes, onAgain, onSettings, onAll, onMistakes, review }: {
  items: { ok: boolean; ms: number }[]; avg: number | null; best: number | null; practice: boolean; test: boolean; openMistakes: number;
  onAgain: () => void; onSettings: () => void; onAll: () => void; onMistakes: () => void; review: ReactNode;
}) {
  const t = useT();
  const n = items.length, ok = items.filter((x) => x.ok).length, acc = pct(ok, n);
  const med = median(items.map((x) => x.ms).filter((m) => m > 0).sort((a, b) => a - b));
  let head: L, sub: L | null = null;
  const cmp = avg != null ? Lf(' Your average on this topic is {0}%.', ' Bu konudaki ortalaman %{0}.', Math.round(avg)) : L('', '');
  if (!n) head = L('Done.', 'Tamamlandı.');
  else if (best != null && acc > best && n >= 3) { head = L('A new personal best.', 'Yeni kişisel rekor.'); sub = L('Your highest accuracy on this topic so far.' + cmp.en, 'Bu konudaki en yüksek isabetin.' + cmp.tr); }
  else if (avg != null && acc > avg) { head = L('Above your average.', 'Ortalamanın üstünde.'); sub = L('Keep this pace.' + cmp.en, 'Bu tempoyu koru.' + cmp.tr); }
  else if (avg != null && acc < avg) { head = L('Below your average.', 'Ortalamanın altında.'); sub = L('Look at the misses below, then go again.' + cmp.en, 'Aşağıdaki hatalara bak, sonra tekrar dene.' + cmp.tr); }
  else { head = acc >= 85 ? L('Accurate round.', 'İsabetli tur.') : acc >= 60 ? L('A solid start.', 'Sağlam bir başlangıç.') : L('A hard round.', 'Zor bir tur.'); sub = acc >= 85 ? L('Try a longer round or Test mode next.', 'Sırada daha uzun bir tur ya da Test modunu dene.') : L('Slow down a little and read each worked solution.', 'Biraz yavaşla ve her çözümü oku.'); }
  return (
    <>
      <div className="tm-rs" role="status">
        <div className="tm-rs-k">{test ? t(L('Test complete', 'Test tamamlandı')) : t(L('Session complete', 'Oturum tamamlandı'))}</div>
        <h1 className="tm-rs-t">{t(head)}</h1>
        {sub && <p className="tm-rs-d">{t(sub)}</p>}
        <div className="tm-rs-c">
          <div><b className="big">{acc}%</b><span>{t(L('Accuracy', 'İsabet'))}</span></div>
          <div><b>{ok}/{n}</b><span>{t(L('Correct', 'Doğru'))}</span></div>
          <div><b>{Number.isFinite(med) ? `${(med / 1000).toFixed(1)} ${t(L('s', 'sn'))}` : '—'}</b><span>{t(L('Median time', 'Medyan süre'))}</span></div>
          <div><b>{best == null ? '—' : `${Math.max(best, n >= 3 ? acc : 0)}%`}</b><span>{t(L('Your best', 'En iyin'))}</span></div>
        </div>
        <div className="tm-rs-a">
          <button className="tm-txtb" onClick={onSettings}>{t(L('Change settings', 'Ayarları değiştir'))}</button>
          <button className="tm-pbtn pri" onClick={onAgain} autoFocus>{t(L('Play again', 'Tekrar oyna'))}</button>
        </div>
        <p className="tm-sm3">{t(L('Result saved on this device.', 'Sonuç bu cihaza kaydedildi.'))}</p>
        <div className="tm-rs-l">
          <button onClick={onAll}>{t(L('All drills', 'Tüm alıştırmalar'))}</button>
          {openMistakes > 0 && <button onClick={onMistakes}>{t(Lf('My mistakes here ({0})', 'Buradaki hatalarım ({0})', openMistakes))}</button>}
          <button onClick={() => window.dispatchEvent(new Event('mql:copilot'))}>{t(L('Ask the AI to analyse', 'YZ analiz etsin'))}</button>
        </div>
      </div>
      <h2 style={{ margin: '8px 0 10px' }}>{t(L('Question by question', 'Soru soru'))}</h2>
      {review}
    </>
  );
}
