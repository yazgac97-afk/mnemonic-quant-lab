import { useEffect, useMemo, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { recordSession, setState } from '../../core/store';
import { coachNotes, createMM, markToMarket, mmLevel, MM_PRESETS, posterior, quoteRound, settle, validateQuote, type MMState } from '../../engines/mm/simulator';
import { levelLabel } from '../../core/difficulty';
import { makeCiItem, scoreCi, type CiItem } from '../../engines/arena/generators';
import { L, Lf, UI, useT } from '../../i18n';
import { fmtMs, SimBanner, Stat, useCountdown } from '../components/kit';
import { LineChart } from '../components/charts';
import { MODE_INFO, QuestionRunner } from '../components/QuestionRunner';
import { askAI, aiConfigured } from '../../ai/client';
import type { ScreenProps } from '../App';
import { ModuleHeader, Ring } from '../components/visual';
import { useAppState } from '../../core/store';
import { MultiMaker } from './MultiMaker';
import { AutoNext, GameExplainer } from '../components/GameExplainer';
import { INFO_CI, INFO_MM, INFO_MOCK } from '../gameInfos';
import { FocusChip, StrategyPanel } from '../components/StrategyPanel';
import { STRATEGY_GAME_NAME } from '../../engines/strategies/names';
import { CandlestickChart, Timer, Dices, Target, GraduationCap, LineChart as LineIco, Globe2, FlaskRound, ClipboardList, Check, type LucideIcon } from 'lucide-react';
import { getState } from '../../core/store';
import { formatAiText } from '../../ai/format';
import { Markdown } from '../components/Markdown';
import type { ChatMsg } from '../../ai/client';

const TRACK_ICONS: Record<string, LucideIcon> = { junior: GraduationCap, quant: Dices, mm: CandlestickChart, deriv: LineIco, macro: Globe2, research: FlaskRound };

type View = 'home' | 'mm' | 'multi' | 'drill' | 'ci' | 'mock' | 'full';

export const INTERVIEW_MODES: { id: string; name: L; desc: L; gens: string[]; mm: keyof typeof MM_PRESETS; level: number }[] = [
  { id: 'junior', name: L('Junior Trader', 'Junior Trader'), desc: L('Mental math, percentages, basic probability.', 'Zihinsel matematik, yüzdeler, temel olasılık.'), gens: ['add', 'mul', 'pctOf', 'fracToDec', 'dice', 'coins', 'sequences'], mm: 'junior', level: 3 },
  { id: 'quant', name: L('Quantitative Trader', 'Kantitatif Trader'), desc: L('Probability, EV, Bayes, combinatorics.', 'Olasılık, beklenen değer, Bayes, kombinatorik.'), gens: ['cards', 'dice', 'coins', 'bayes', 'urn', 'combinatorics', 'evGames', 'expectedValue'], mm: 'quant', level: 5 },
  { id: 'mm', name: L('Market Maker', 'Piyasa Yapıcı'), desc: L('Fast arithmetic, EV, quoting under adverse selection.', 'Hızlı aritmetik, beklenen değer, ters seçilim altında kotasyon.'), gens: ['mul', 'base100', 'weightedAvg', 'expectedValue', 'evGames', 'dice', 'bps'], mm: 'marketMaker', level: 6 },
  { id: 'deriv', name: L('Derivatives Trader', 'Türev Trader'), desc: L('Discounting, forwards, basis, options intuition.', 'İskonto, forward, baz, opsiyon sezgisi.'), gens: ['discountFactor', 'forwardPoints', 'futuresBasis', 'expApprox', 'compoundInt', 'notional'], mm: 'derivatives', level: 6 },
  { id: 'macro', name: L('Macro Trader', 'Makro Trader'), desc: L('FX crosses, carry, compounding, bp arithmetic.', 'Çapraz kurlar, taşıma, bileşiklik, bp aritmetiği.'), gens: ['fxConv', 'forwardPoints', 'compoundPct', 'pctPoints', 'bps', 'cagr', 'logs'], mm: 'quant', level: 6 },
  { id: 'research', name: L('Advanced Quant Research', 'İleri Kantitatif Araştırma'), desc: L('Optimal stopping, Bayes, logs, sequences.', 'Optimal durma, Bayes, logaritma, diziler.'), gens: ['evGames', 'bayes', 'logs', 'sequences', 'roots', 'combinatorics', 'cards'], mm: 'marketMaker', level: 8 },
];

export default function Arena({ go, sub }: ScreenProps) {
  const t = useT();
  const [view, setView] = useState<View>(sub === 'full' ? 'full' : 'home');
  const [im, setIm] = useState(INTERVIEW_MODES[1]);

  if (view === 'mm') return <MarketMaker preset={im.mm} onExit={() => setView('home')} />;
  if (view === 'multi') return <MultiMaker onExit={() => setView('home')} />;
  if (view === 'drill') return <QuestionRunner module="arena" game={`drill:${im.id}`} mode="unlimited" gens={im.gens} onExit={() => setView('home')} title={im.name} />;
  if (view === 'ci') return <CiGame onExit={() => setView('home')} />;
  if (view === 'mock') return <MockInterview mode={im} onExit={() => setView('home')} />;
  if (view === 'full') return <FullInterview mode={im} setMode={setIm} onExit={() => setView('home')} />;

  return (
    <div className="col fade-in">
      <ArenaHeader />
      {/* 29 Dec 2026: one recommended order through the page's many starts */}
      <div className="panel arena-path">
        <h2>{t(L('Recommended path', 'Önerilen yol'))}</h2>
        <ol className="arena-steps">
          <li><span>{t(L('Pick a track below', 'Aşağıdan bir rol seç'))} — <b>{t(im.name)}</b></span></li>
          <li><button className="btn sm primary" onClick={() => setView('drill')}>{t(L('Problem drills', 'Problem alıştırmaları'))}</button><span className="small muted">{t(L('warm up on this track’s question types', 'bu rolün soru tipleriyle ısın'))}</span></li>
          <li><button className="btn sm" onClick={() => setView('mm')}>{t(L('Market-making simulator', 'Piyasa yapıcılık simülatörü'))}</button><span className="small muted">{t(L('quote under pressure', 'baskı altında kote et'))}</span></li>
          <li><button className="btn sm" onClick={() => setView('full')}>{t(L('Full mock interview', 'Tam deneme mülakatı'))}</button><span className="small muted">{t(L('all four stages and a report card', 'dört aşama ve karne'))}</span></li>
        </ol>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>{t(L('Interview track', 'Mülakat yolu'))}</h2>
          <span className="small faint">{t(L('Original, procedurally generated problems', 'Özgün, prosedürel üretilmiş problemler'))}</span>
        </div>
        <div className="grid g3">
          {INTERVIEW_MODES.map((m) => (
            <button key={m.id} className="list-item" style={im.id === m.id ? { borderColor: 'var(--accent)', background: 'var(--accent-dim)' } : {}} onClick={() => setIm(m)}>
              <div className="tile">
                <div className="tile-ico">{(() => { const Ic = TRACK_ICONS[m.id]; return <Ic size={18} />; })()}</div>
                <div className="body"><strong>{t(m.name)}</strong><div className="small muted">{t(m.desc)}</div></div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="grid g2">
        <div className="panel">
          <h2 className="row"><span className="tile-ico" style={{ width: 30, height: 30 }}><CandlestickChart size={16} /></span>{t(L('Market-making simulator', 'Piyasa yapıcılık simülatörü'))}</h2>
          <p className="muted small">{t(L('Hidden fundamental value, noisy signals, informed and noise flow, inventory limits, fees, realised/unrealised P&L and a Bayesian coach.', 'Gizli temel değer, gürültülü sinyaller, bilgili ve gürültü akışı, envanter limitleri, komisyonlar, gerçekleşen/gerçekleşmemiş K/Z ve Bayesçi koç.'))}</p>
          <button className="btn primary mt" onClick={() => setView('mm')}>{t(UI.start)} · {t(im.name)}</button>
        </div>
        <div className="panel">
          <h2 className="row"><span className="tile-ico" style={{ width: 30, height: 30 }}><CandlestickChart size={16} /></span>{t(L('Correlated instruments (2–3)', 'Korelasyonlu enstrümanlar (2–3)'))}</h2>
          <p className="muted small">{t(L('Quote 2–3 instruments driven by one hidden factor: same asset on two venues, a hedge-ratio pair, then an inverse instrument. Missing signals, factor-risk limit, joint Kalman coach. 20 levels.', 'Tek bir gizli faktörün sürdüğü 2–3 enstrümanı kote edin: iki piyasada aynı varlık, hedge oranlı bir çift, sonra ters bir enstrüman. Eksik sinyaller, faktör risk limiti, ortak Kalman koçu. 20 seviye.'))}</p>
          <button className="btn primary mt" onClick={() => setView('multi')}>{t(UI.start)}</button>
        </div>
        <div className="panel" style={{ borderColor: 'var(--accent)' }}>
          <h2 className="row"><span className="tile-ico" style={{ width: 30, height: 30 }}><ClipboardList size={16} /></span>{t(L('Full mock interview (4 stages)', 'Tam deneme mülakatı (4 aşama)'))}</h2>
          <p className="muted small">{t(L('Like a real first round: a timed math test, a market-making round, follow-up questions from the AI interviewer, then a report card with what to drill next.', 'Gerçek bir ilk tur gibi: süreli matematik testi, bir piyasa yapıcılık turu, YZ mülakatçının takip soruları, sonra neye çalışman gerektiğini söyleyen bir karne.'))}</p>
          <button className="btn primary mt" onClick={() => setView('full')}>{t(UI.start)} · {t(im.name)}</button>
        </div>
        <div className="panel">
          <h2 className="row"><span className="tile-ico" style={{ width: 30, height: 30 }}><Timer size={16} /></span>{t(L('Timed mock interview', 'Süreli deneme mülakatı'))}</h2>
          <p className="muted small">{t(L('10 questions, 10 minutes, mixed by track. The AI interviewer adds follow-ups when configured; scoring is always deterministic.', '10 soru, 10 dakika, yola göre karışık. Yapılandırıldığında YZ mülakatçı takip soruları ekler; puanlama her zaman deterministiktir.'))}</p>
          <button className="btn primary mt" onClick={() => setView('mock')}>{t(UI.start)}</button>
        </div>
        <div className="panel">
          <h2 className="row"><span className="tile-ico" style={{ width: 30, height: 30 }}><Dices size={16} /></span>{t(L('Problem drills', 'Problem alıştırmaları'))}</h2>
          <p className="muted small">{t(L('Probability, Bayes, cards, dice, coins, combinatorics, optimal stopping, sequences — exact answers with full solutions.', 'Olasılık, Bayes, kartlar, zarlar, paralar, kombinatorik, optimal durma, diziler — tam çözümlü kesin cevaplar.'))}</p>
          <button className="btn mt" onClick={() => setView('drill')}>{t(MODE_INFO.unlimited.name)}</button>
        </div>
        <div className="panel">
          <h2 className="row"><span className="tile-ico" style={{ width: 30, height: 30 }}><Dices size={16} /></span>{t(L('Trading Floor — 8 deeper games', 'Trading Masası — 8 derin oyun'))}</h2>
          <p className="muted small">{t(L('Hidden cards and dice markets, card table vs bots, live total, Kelly and next-card betting, ETF arbitrage, likelihood ranking, number sequences.', 'Gizli kart ve zar piyasaları, botlara karşı kart masası, canlı toplam, Kelly ve sonraki kart bahisleri, ETF arbitrajı, olasılık sıralama, sayı dizileri.'))}</p>
          <button className="btn primary mt" onClick={() => go('floor')}>{t(UI.start)}</button>
        </div>
        <div className="panel">
          <h2 className="row"><span className="tile-ico" style={{ width: 30, height: 30 }}><Target size={16} /></span>{t(L('Make me a market (estimation)', 'Bana piyasa yap (tahmin)'))}</h2>
          <p className="muted small">{t(L('Quote a bid/ask around computable quantities. Score rewards tight markets that contain the truth — calibration training.', 'Hesaplanabilir büyüklükler etrafında alış/satış kote edin. Puan, gerçeği içeren dar piyasaları ödüllendirir — kalibrasyon eğitimi.'))}</p>
          <button className="btn mt" onClick={() => setView('ci')}>{t(UI.start)}</button>
        </div>
      </div>
    </div>
  );
}

function ArenaHeader() {
  const t = useT();
  const mm = useAppState((s) => s.sessions.filter((x) => x.game === 'mm-sim'));
  const pnl = mm.map((x) => Number(x.extra?.pnl ?? 0));
  const drills = useAppState((s) => s.sessions.filter((x) => x.module === 'arena' && x.game.startsWith('drill:')).flatMap((x) => x.items));
  return (
    <ModuleHeader id="arena" chips={[
      { k: t(L('MM games', 'PY oyunu')), v: mm.length },
      { k: t(L('Best P&L', 'En iyi K/Z')), v: pnl.length ? Math.max(...pnl).toFixed(1) : '—' },
      { k: t(L('Drill accuracy', 'Alıştırma doğruluğu')), v: drills.length ? `${Math.round((100 * drills.filter((i) => i.correct).length) / drills.length)}%` : '—' },
    ]} />
  );
}

/** Price ladder: signals (dots), posterior ±1σ band, your bid/ask per round, and V at settlement. */
function MMLadder({ s, reveal = false, pendingBid, pendingAsk }: { s: MMState; reveal?: boolean; pendingBid?: number; pendingAsk?: number }) {
  const t = useT();
  const W = 1000;
  const H = 300;
  const pad = { l: 46, r: 14, t: 12, b: 24 };
  const rounds = s.config.rounds;
  const vals = [...s.signals, ...s.logs.flatMap((l) => [l.bid, l.ask, l.posteriorMean + l.posteriorSd, l.posteriorMean - l.posteriorSd])];
  if (Number.isFinite(pendingBid)) vals.push(pendingBid!, pendingAsk!);
  if (reveal) vals.push(s.V);
  const lo = Math.min(...vals) - 1;
  const hi = Math.max(...vals) + 1;
  const x = (r: number) => pad.l + ((r + 0.5) / rounds) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const post = s.signals.map((_, i) => posterior(s.config, s.signals.slice(0, i + 1)));
  const band = post.map((p, i) => `${x(i)},${y(p.mean + p.sd)}`).join(' ') + ' ' + post.map((p, i) => `${x(i)},${y(p.mean - p.sd)}`).reverse().join(' ');
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  return (
    <div className="ladder">
      <svg viewBox={`0 0 ${W} ${H}`}>
        {ticks.map((v) => <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--line)" /><text x={pad.l - 6} y={y(v) + 4} fontSize="10" textAnchor="end" fill="var(--text-3)" fontFamily="var(--mono)">{v.toFixed(1)}</text></g>)}
        {post.length > 1 && <polygon points={band} fill="color-mix(in srgb, var(--accent) 12%, transparent)" />}
        {s.logs.map((l) => (
          <g key={l.round}>
            <rect x={x(l.round) - 9} y={y(l.ask)} width={18} height={Math.max(2, y(l.bid) - y(l.ask))} rx="3" fill="color-mix(in srgb, var(--amber) 22%, transparent)" stroke="var(--amber)" />
            {l.fills.filter((f) => !f.blocked).map((f, j) => <circle key={j} cx={x(l.round) + (f.side === 'buy' ? -13 : 13)} cy={y(f.price)} r="3" fill={f.side === 'buy' ? 'var(--green)' : 'var(--red)'} stroke={reveal && f.informed ? 'var(--text)' : 'none'} />)}
          </g>
        ))}
        {Number.isFinite(pendingBid) && Number.isFinite(pendingAsk) && !s.done && (
          <rect x={x(s.round) - 9} y={y(pendingAsk!)} width={18} height={Math.max(2, y(pendingBid!) - y(pendingAsk!))} rx="3" fill="none" stroke="var(--amber)" strokeDasharray="3 3" />
        )}
        {s.signals.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="var(--accent)" style={{ filter: 'drop-shadow(0 0 4px var(--accent))' }} />)}
        {reveal && <><line x1={pad.l} x2={W - pad.r} y1={y(s.V)} y2={y(s.V)} stroke="var(--text)" strokeDasharray="5 4" /><text x={W - pad.r} y={y(s.V) - 5} fontSize="11" textAnchor="end" fill="var(--text)" fontFamily="var(--mono)">V {s.V.toFixed(2)}</text></>}
        {Array.from({ length: rounds }, (_, r) => <text key={r} x={x(r)} y={H - 6} fontSize="10" textAnchor="middle" fill="var(--text-3)" fontFamily="var(--mono)">{r + 1}</text>)}
      </svg>
      <div className="row small faint" style={{ gap: 14 }}>
        <span><span style={{ color: 'var(--accent)' }}>●</span> {t(L('signal', 'sinyal'))}</span>
        <span><span style={{ color: 'var(--amber)' }}>▮</span> {t(L('your market', 'piyasanız'))}</span>
        <span style={{ color: 'var(--accent)' }}>▒ <span className="faint">{t(L('Bayesian ±1σ', 'Bayesçi ±1σ'))}</span></span>
        <span><span className="green">●</span>/<span className="red">●</span> {t(L('you bought / sold', 'aldınız / sattınız'))}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- market maker UI
const NOTE_TEXT: Record<string, (v: Record<string, number>) => L> = {
  pickedOff: (v) => Lf('Adverse selection: {0} informed fills cost you {1} vs true value. Widen or skew when signals disagree with your quote.', 'Ters seçilim: {0} bilgili dolum, gerçek değere göre size {1} kaybettirdi. Sinyaller kotanızla çeliştiğinde genişletin veya kaydırın.', v.n, +v.loss.toFixed(2)),
  spreadCapture: (v) => Lf('Spread capture: noise flow earned {0} — the reason market makers quote at all.', 'Spread kazancı: gürültü akışı {0} kazandırdı — piyasa yapıcıların kote etme sebebi.', +v.gain.toFixed(2)),
  offBayes: (v) => Lf('Your mids were on average {0} away from the Bayesian posterior mean. Update more on each signal (weight ∝ precision).', 'Orta fiyatlarınız Bayesçi sonsal ortalamadan ortalama {0} uzaktaydı. Her sinyalde daha çok güncelleyin (ağırlık ∝ hassasiyet).', +v.err.toFixed(2)),
  onBayes: (v) => Lf('Good updating: mids within {0} of the Bayesian posterior on average.', 'İyi güncelleme: orta fiyatlar ortalama {0} içinde Bayesçi sonsala yakın.', +v.err.toFixed(2)),
  invLimit: (v) => Lf('Inventory hit the limit ({0}/{1}); fills were blocked. Skew quotes away from your position earlier.', 'Envanter limite ulaştı ({0}/{1}); dolumlar engellendi. Kotaları pozisyonunuzdan daha erken uzaklaştırın.', v.max, v.limit),
  skew: (v) => Lf('Inventory skew discipline: {0}% of rounds leaned against your position.', 'Envanter kaydırma disiplini: turların %{0}’inde pozisyonunuza karşı eğildiniz.', v.pct),
  fees: (v) => Lf('Fees ({0}) were large relative to P&L — trade less or quote wider.', 'Komisyonlar ({0}) K/Z’ye göre büyüktü — daha az işlem yapın veya daha geniş kote edin.', +v.fees.toFixed(2)),
};

function MarketMaker({ preset, onExit }: { preset: keyof typeof MM_PRESETS; onExit: () => void }) {
  const t = useT();
  const mmPref = useAppState((st) => st.gamePrefs['mm-sim']);
  const [lvSel, setLvSel] = useState<number | null>(mmPref?.level ?? 1); // null = interview preset
  const roundsFix = (mmPref?.custom?.rounds as number | undefined) ?? 0;
  const cfgFor = (lv: number | null, rf = roundsFix) => ({ ...(lv ? mmLevel(lv).config : MM_PRESETS[preset]), ...(rf ? { rounds: rf } : {}) });
  const [autoNote, setAutoNote] = useState<{ next: number; text: L } | null>(null);
  const [s, setS] = useState<MMState>(() => createMM(cfgFor(lvSel)));
  const pickLevel = (lv: number | null, rf = roundsFix) => { setLvSel(lv); setAutoNote(null); saved.current = false; setS(createMM(cfgFor(lv, rf))); setState((st) => { const custom = rf ? { rounds: rf } : undefined; if (lv) st.gamePrefs['mm-sim'] = { mode: 'adaptive', level: lv, range: [1, 20], timed: false, feedback: 'immediate', intro: 'changes', levelSince: Date.now(), custom }; else delete st.gamePrefs['mm-sim']; }, { durable: true }); };
  const post = posterior(s.config, s.signals);
  const [bid, setBid] = useState(() => (post.mean - s.config.maxSpread / 3).toFixed(2));
  const [ask, setAsk] = useState(() => (post.mean + s.config.maxSpread / 3).toFixed(2));
  const [showBayes, setShowBayes] = useState(false);
  const saved = useRef(false);
  const err = validateQuote(s.config, parseFloat(bid), parseFloat(ask));
  const lastMid = s.logs.length ? (s.logs[s.logs.length - 1].bid + s.logs[s.logs.length - 1].ask) / 2 : post.mean;
  const mtm = markToMarket(s, lastMid);

  const submit = () => {
    if (err) return;
    const ns = quoteRound(s, parseFloat(bid), parseFloat(ask));
    setS(ns);
    if (ns.done && !saved.current) {
      saved.current = true;
      const r = settle(ns);
      if (lvSel) {
        const good = r.pnl > 0 && r.meanAbsBayesErr <= ns.config.signalSd * 0.5, bad = r.pnl < 0 && r.meanAbsBayesErr > ns.config.signalSd * 0.5;
        const next = good ? Math.min(20, lvSel + 1) : bad ? Math.max(1, lvSel - 1) : lvSel;
        setAutoNote({ next, text: next > lvSel ? Lf('Next game: level {0} → {1} (positive P&L, quotes close to fair value).', 'Sonraki oyun: seviye {0} → {1} (pozitif K/Z, kotalar adil değere yakın).', lvSel, next) : next < lvSel ? Lf('Next game: level {0} → {1} (loss and quotes far from fair value) — one step back.', 'Sonraki oyun: seviye {0} → {1} (zarar ve kotalar adil değerden uzak) — bir adım geri.', lvSel, next) : Lf('Next game stays at level {0}.', 'Sonraki oyun seviye {0}’da kalıyor.', lvSel) });
      }
      recordSession({ module: 'arena', game: 'mm-sim', mode: lvSel ? `L${lvSel}` : preset, levels: lvSel ? [lvSel] : undefined, status: 'completed', startedAt: Date.now(), durationMs: 0, items: ns.logs.map((l) => ({ prompt: `R${l.round + 1}`, answer: ns.V.toFixed(2), given: `${l.bid}/${l.ask}`, correct: Math.abs((l.bid + l.ask) / 2 - ns.V) <= (l.ask - l.bid) / 2, ms: 0, category: 'mm', difficulty: 1 })), score: Math.round(r.pnl * 100) / 100, extra: { pnl: r.pnl, informedEdge: r.informedEdge, noiseEdge: r.noiseEdge } });
    }
  };
  const errText: Record<string, L> = { crossed: L('Bid must be below ask', 'Alış satıştan düşük olmalı'), tooWide: Lf('Max spread {0}', 'Maks. spread {0}', s.config.maxSpread), tooNarrow: Lf('Min spread {0}', 'Min. spread {0}', s.config.minSpread), nan: L('Enter numbers', 'Sayı girin') };

  if (s.done) {
    const r = settle(s);
    const notes = coachNotes(s);
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb">
            <h2>{t(L('Settlement', 'Uzlaşma'))}</h2>
            <div className="row"><SimBanner /><button className="btn" onClick={onExit}>{t(UI.back)}</button>{!autoNote && <button className="btn primary" onClick={() => { saved.current = false; setS(createMM(cfgFor(lvSel))); }}>{t(UI.playAgain)}</button>}</div>
          </div>
          {autoNote && <div className="level-note small mb" role="status">{t(autoNote.text)}</div>}
          {autoNote && <div className="mb"><AutoNext seconds={30} label={Lf('Next game (level {0})', 'Sonraki oyun (seviye {0})', autoNote.next)} onGo={() => pickLevel(autoNote.next)} /></div>}
          <div className="grid g4">
            <Stat k={t(L('True value V', 'Gerçek değer V'))} v={r.V.toFixed(2)} tone="amber" />
            <Stat k={t(L('Final P&L', 'Nihai K/Z'))} v={r.pnl.toFixed(2)} tone={r.pnl >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Fills (informed)', 'Dolum (bilgili)'))} v={`${r.nFills} (${r.nInformed})`} />
            <Stat k={t(L('Fees', 'Komisyon'))} v={r.fees.toFixed(2)} />
            <Stat k={t(L('Edge vs noise flow', 'Gürültü akışından kazanç'))} v={r.noiseEdge.toFixed(2)} tone="green" />
            <Stat k={t(L('Edge vs informed flow', 'Bilgili akıştan kazanç'))} v={r.informedEdge.toFixed(2)} tone={r.informedEdge < 0 ? 'red' : 'green'} />
            <Stat k={t(L('Mean |mid − V|', 'Ort. |orta − V|'))} v={r.meanAbsQuoteErr.toFixed(2)} />
            <Stat k={t(L('Blocked by limit', 'Limitle engellenen'))} v={r.nBlocked} />
          </div>
          <p className="small faint mt">{t(L('Identity check: P&L = edge captured vs V − fees.', 'Özdeşlik kontrolü: K/Z = V’ye göre kazanılan avantaj − komisyon.'))} {(r.totalEdge - r.fees).toFixed(2)} = {r.pnl.toFixed(2)}</p>
        </div>
        <div className="panel">
          <h3>{t(L('Coach', 'Koç'))}</h3>
          <ul>{notes.map((n, i) => <li key={i} className={n.kind === 'good' ? 'green' : n.kind === 'bad' ? 'red' : 'amber'}><span style={{ color: 'var(--text)' }}>{t(NOTE_TEXT[n.key](n.values))}</span></li>)}</ul>
        </div>
        <div className="panel">
          <h3>{t(L('Quotes vs posterior vs truth', 'Kotalar vs sonsal vs gerçek'))}</h3>
          <MMLadder s={s} reveal />
          <LineChart
            series={[
              { name: t(L('Bid', 'Alış')), color: 'var(--green)', points: s.logs.map((l) => ({ x: l.round + 1, y: l.bid })) },
              { name: t(L('Ask', 'Satış')), color: 'var(--red)', points: s.logs.map((l) => ({ x: l.round + 1, y: l.ask })) },
              { name: t(L('Posterior mean', 'Sonsal ortalama')), color: 'var(--cyan)', points: s.logs.map((l) => ({ x: l.round + 1, y: l.posteriorMean })) },
              { name: 'V', color: 'var(--amber)', points: s.logs.map((l) => ({ x: l.round + 1, y: s.V })) },
            ]}
          />
          <RoundTable s={s} reveal />
        </div>
      </div>
    );
  }

  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between">
          <div className="row"><button className="btn sm ghost" onClick={onExit}>← {t(UI.back)}</button><h2>{t(L('Market-making simulator', 'Piyasa yapıcılık simülatörü'))}</h2></div>
          <SimBanner />
        </div>
        <div className="row gap-s wrap small mb">
            <span>{t(L('Difficulty', 'Zorluk'))}:</span>
            <select value={lvSel ?? 0} onChange={(e) => pickLevel(+e.target.value || null)} aria-label="mm level">
              <option value={0}>{t(L('Interview preset', 'Mülakat ön ayarı'))} ({preset})</option>
              {Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>{t(levelLabel(i + 1))}</option>)}
            </select>
            <span>{t(L('Rounds', 'Tur sayısı'))}:</span>
            <select value={roundsFix} onChange={(e) => pickLevel(lvSel, +e.target.value)} aria-label="mm rounds">
              <option value={0}>{t(Lf('Auto ({0})', 'Otomatik ({0})', (lvSel ? mmLevel(lvSel).config : MM_PRESETS[preset]).rounds))}</option>
              {[5, 8, 10, 12, 15, 20, 25].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            {lvSel && <span className="faint">{mmLevel(lvSel).changes.map((c) => t(c)).join(' · ')}</span>}
          </div>
        <GameExplainer info={INFO_MM} open={s.logs.length === 0} />
        <StrategyPanel gameKey="mm-sim" gameName={STRATEGY_GAME_NAME['mm-sim']} open={s.logs.length === 0} />
        <FocusChip gameKey="mm-sim" />
        <p className="small muted mt">
          {t(Lf('A hidden value V was drawn from N({0}, {1}²). Each round you see a new signal = V + noise (σ = {2}). Quote a market; informed traders (≈{3}% of arrivals) know V closely. Inventory limit ±{4}, fee {5}/lot, spread {6}–{7}.', 'Gizli değer V, N({0}, {1}²)’den çekildi. Her tur yeni bir sinyal = V + gürültü (σ = {2}) görürsünüz. Piyasa kote edin; bilgili traderlar (gelişlerin ≈%{3}’i) V’yi yakından bilir. Envanter limiti ±{4}, lot başı komisyon {5}, spread {6}–{7}.', s.config.priorMean, s.config.priorSd, s.config.signalSd, Math.round(s.config.informedProb * 100), s.config.invLimit, s.config.feePerLot, s.config.minSpread, s.config.maxSpread))}
        </p>
      </div>
      <div className="panel">
        <MMLadder s={s} pendingBid={parseFloat(bid)} pendingAsk={parseFloat(ask)} />
      </div>
      <div className="grid g2">
        <div className="panel">
          <div className="row" style={{ gap: 18, marginBottom: 12 }}>
            <Ring value={Math.abs(s.inventory) / s.config.invLimit} size={78} stroke={7} color={Math.abs(s.inventory) >= s.config.invLimit ? 'var(--red)' : Math.abs(s.inventory) > s.config.invLimit / 2 ? 'var(--amber)' : 'var(--green)'}>
              <span style={{ fontSize: 17 }}>{s.inventory > 0 ? '+' : ''}{s.inventory}</span>
            </Ring>
            <div>
              <div className="tiny faint">{t(L('Inventory vs limit', 'Envanter / limit'))}</div>
              <div className="mono">±{s.config.invLimit}</div>
              <div className="tiny faint mt">{t(L('Mark-to-market P&L', 'Piyasa değerli K/Z'))}</div>
              <div className={`mono ${mtm.total >= 0 ? 'green' : 'red'}`} style={{ fontSize: '1.3em' }}>{mtm.total >= 0 ? '+' : ''}{mtm.total.toFixed(2)}</div>
            </div>
          </div>
          <div className="grid g3">
            <Stat k={t(L('Round', 'Tur'))} v={`${s.round + 1}/${s.config.rounds}`} />
            <Stat k={t(L('Inventory', 'Envanter'))} v={s.inventory} tone={Math.abs(s.inventory) >= s.config.invLimit ? 'red' : Math.abs(s.inventory) > s.config.invLimit / 2 ? 'amber' : undefined} />
            <Stat k={t(L('Cash', 'Nakit'))} v={s.cash.toFixed(2)} />
            <Stat k={t(L('Realised P&L', 'Gerçekleşen K/Z'))} v={s.realised.toFixed(2)} tone={s.realised >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Unrealised (at last mid)', 'Gerçekleşmemiş (son orta)'))} v={mtm.unrealised.toFixed(2)} />
            <Stat k={t(L('Avg cost', 'Ort. maliyet'))} v={s.inventory ? s.avgCost.toFixed(2) : '—'} />
          </div>
          <hr className="sep" />
          <div className="tiny faint">{t(L('Signals so far', 'Şimdiye kadarki sinyaller'))}</div>
          <div className="mono mt">{s.signals.map((x, i) => <span key={i} className={i === s.signals.length - 1 ? 'cyan' : 'muted'}>{x.toFixed(2)}{i < s.signals.length - 1 ? ' · ' : ''}</span>)}</div>
          <div className="small faint mt">{t(L('Sample mean', 'Örneklem ortalaması'))}: <span className="mono">{(s.signals.reduce((a, b) => a + b, 0) / s.signals.length).toFixed(2)}</span></div>
          <label className="row small mt"><input type="checkbox" checked={showBayes} onChange={(e) => setShowBayes(e.target.checked)} />{t(L('Show Bayesian fair value (coach mode)', 'Bayesçi adil değeri göster (koç modu)'))}</label>
          {showBayes && <div className="small mt">μ = <span className="mono cyan">{post.mean.toFixed(2)}</span> · σ = <span className="mono">{post.sd.toFixed(2)}</span></div>}
        </div>
        <div className="panel">
          <h3>{t(L('Your quote', 'Kotanız'))}</h3>
          <form className="row mt" onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <label className="field">{t(L('Bid', 'Alış'))}<input className="input mono" value={bid} onChange={(e) => setBid(e.target.value)} inputMode="decimal" style={{ width: 120 }} /></label>
            <label className="field">{t(L('Ask', 'Satış'))}<input className="input mono" value={ask} onChange={(e) => setAsk(e.target.value)} inputMode="decimal" style={{ width: 120 }} /></label>
            <button className="btn primary" disabled={!!err} style={{ alignSelf: 'flex-end' }}>{t(L('Quote', 'Kote et'))}</button>
          </form>
          <div className="row mt gap-s">
            {[-0.5, -0.1, 0.1, 0.5].map((d) => <button key={d} className="btn sm" onClick={() => { setBid((parseFloat(bid) + d).toFixed(2)); setAsk((parseFloat(ask) + d).toFixed(2)); }}>{d > 0 ? '+' : ''}{d} {t(L('shift', 'kaydır'))}</button>)}
          </div>
          {err && <div className="small amber mt">{t(errText[err])}</div>}
          {!err && <div className="small faint mt">{t(L('Spread', 'Spread'))} {(parseFloat(ask) - parseFloat(bid)).toFixed(2)} · mid {((parseFloat(ask) + parseFloat(bid)) / 2).toFixed(2)}</div>}
          {s.logs.length > 0 && <RoundTable s={s} />}
        </div>
      </div>
    </div>
  );
}

function RoundTable({ s, reveal = false }: { s: MMState; reveal?: boolean }) {
  const t = useT();
  return (
    <table className="t mt">
      <thead><tr><th>#</th><th className="num">{t(L('Signal', 'Sinyal'))}</th><th className="num">{t(L('Bid/Ask', 'Alış/Satış'))}</th><th>{t(L('Fills', 'Dolumlar'))}</th><th className="num">{t(L('Inv', 'Env'))}</th>{reveal && <th className="num">μ</th>}</tr></thead>
      <tbody>
        {s.logs.slice().reverse().map((l) => (
          <tr key={l.round}>
            <td>{l.round + 1}</td>
            <td className="num">{l.signal.toFixed(2)}</td>
            <td className="num">{l.bid.toFixed(2)} / {l.ask.toFixed(2)}</td>
            <td className="small">{l.fills.length === 0 ? '—' : l.fills.map((f, i) => <span key={i} className={f.blocked ? 'faint' : undefined} style={{ marginRight: 6 }}>{f.blocked ? '⊘' : f.side === 'buy' ? t(L('BOT', 'ALDI')) : t(L('SLD', 'SATTI'))}{reveal && f.informed ? '*' : ''}</span>)}</td>
            <td className="num">{l.invAfter}</td>
            {reveal && <td className="num">{l.posteriorMean.toFixed(2)}</td>}
          </tr>
        ))}
      </tbody>
      {reveal && <caption className="small faint" style={{ captionSide: 'bottom', textAlign: 'left' }}>* {t(L('informed trader', 'bilgili trader'))}</caption>}
    </table>
  );
}

// ---------------------------------------------------------------- CI game
function CiGame({ onExit }: { onExit: () => void }) {
  const t = useT();
  const rng = useMemo(() => new Rng(), []);
  const [item, setItem] = useState<CiItem>(() => makeCiItem(rng));
  const [bid, setBid] = useState('');
  const [ask, setAsk] = useState('');
  const [res, setRes] = useState<{ hit: boolean; score: number } | null>(null);
  const [hist, setHist] = useState<{ hit: boolean; score: number }[]>([]);
  const parse = (x: string) => parseFloat(x.replace(/,/g, '.').replace(/e/i, 'e'));
  const submit = () => {
    const r = scoreCi(parse(bid), parse(ask), item.truth);
    setRes(r);
    const h = [...hist, r];
    setHist(h);
    if (h.length % 10 === 0) recordSession({ module: 'arena', game: 'ci-market', startedAt: Date.now(), durationMs: 0, items: h.slice(-10).map((x) => ({ prompt: 'ci', answer: '', given: '', correct: x.hit, ms: 0, category: 'ci', difficulty: 1 })), score: h.slice(-10).reduce((s, x) => s + x.score, 0) });
  };
  const hitRate = hist.length ? hist.filter((h) => h.hit).length / hist.length : NaN;
  return (
    <div className="panel fade-in">
      <div className="row between"><div className="row"><button className="btn sm ghost" onClick={onExit}>← {t(UI.back)}</button><h2>{t(L('Make me a market', 'Bana piyasa yap'))}</h2></div><span className="small faint">{t(L('Target: ~90% of markets contain the truth', 'Hedef: piyasaların ~%90’ı gerçeği içersin'))}</span></div>
      <GameExplainer info={INFO_CI} open={hist.length === 0} />
      <StrategyPanel gameKey="ci-market" gameName={STRATEGY_GAME_NAME['ci-market']} open={hist.length === 0} />
      <FocusChip gameKey="ci-market" />
      <div className="stage">
        <div className="hud"><Stat k={t(L('Markets', 'Piyasalar'))} v={hist.length} /><Stat k={t(L('Hit rate', 'İsabet oranı'))} v={Number.isFinite(hitRate) ? `${Math.round(hitRate * 100)}%` : '—'} tone={hitRate >= 0.8 ? 'green' : 'amber'} /><Stat k={t(UI.score)} v={hist.reduce((s, h) => s + h.score, 0)} /></div>
        <div className="prompt">{t(item.prompt)}</div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); res ? (setRes(null), setBid(''), setAsk(''), setItem(makeCiItem(rng))) : submit(); }}>
          <input className="input mono" placeholder={t(L('bid', 'alış'))} value={bid} onChange={(e) => setBid(e.target.value)} disabled={!!res} autoFocus style={{ width: 160 }} />
          <input className="input mono" placeholder={t(L('ask', 'satış'))} value={ask} onChange={(e) => setAsk(e.target.value)} disabled={!!res} style={{ width: 160 }} />
          <button className="btn primary">{res ? t(UI.next) : t(L('Quote', 'Kote et'))}</button>
        </form>
        <div className="small faint">{t(L('Scientific notation accepted, e.g. 1.2e18', 'Bilimsel gösterim kabul edilir, örn. 1.2e18'))}</div>
        {res && <div className={`feedback ${res.hit ? 'ok' : 'bad'}`}><strong>{res.hit ? t(Lf('In the market · +{0}', 'Piyasa içinde · +{0}', res.score)) : t(L('Missed — truth outside your market', 'Kaçtı — gerçek piyasanızın dışında'))}</strong><div className="mono mt">{t(L('Truth', 'Gerçek'))}: {item.truth.toPrecision(8)}</div><div className="small muted">{t(item.hint)}</div></div>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- mock interview
function MockInterview({ mode, onExit }: { mode: (typeof INTERVIEW_MODES)[number]; onExit: () => void }) {
  const t = useT();
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const left = useCountdown(started && !done ? 600_000 : null, () => setDone(true), started);
  if (!started)
    return (
      <div className="panel fade-in">
        <div className="row"><button className="btn sm ghost" onClick={onExit}>← {t(UI.back)}</button><h2>{t(L('Mock interview', 'Deneme mülakatı'))} · {t(mode.name)}</h2></div>
        <GameExplainer info={INFO_MOCK} />
<StrategyPanel gameKey="mock" gameName={STRATEGY_GAME_NAME.mock} />
        <p className="muted mt">{t(L('Ten questions at interview level, 10-minute clock. Think aloud on paper; type only the final answer. At the end you get a deterministic evaluation, and — if the AI key is added — a written debrief from the AI interviewer.', 'Mülakat seviyesinde on soru, 10 dakikalık saat. Kâğıt üzerinde sesli düşünün; yalnızca son cevabı yazın. Sonunda deterministik bir değerlendirme ve — YZ anahtarı eklenmişse — YZ mülakatçıdan yazılı bir değerlendirme alırsınız.'))}</p>
        <button className="btn primary mt" onClick={() => setStarted(true)}>{t(UI.start)}</button>
      </div>
    );
  return (
    <div className="col">
      {!done && <div className="small faint mono">⏱ {fmtMs(left, 0)}s</div>}
      <QuestionRunner
        module="arena"
        game={`mock:${mode.id}`}
        mode="fixed"
        questionCount={10}
        fixedLevel={mode.level}
        gens={mode.gens}
        title={L('Mock interview', 'Deneme mülakatı')}
        onExit={onExit}
      />
      {aiConfigured() && (
        <div className="panel">
          <button className="btn" disabled={aiBusy} onClick={async () => {
            setAiBusy(true);
            try {
              setAiText(await askAI('interviewer', [{ role: 'user', content: `Debrief my latest mock interview for the ${mode.name.en} track. Be specific about speed, accuracy and what to drill next.` }], { includeRecentSessions: true }));
            } catch (e) { setAiText(String(e)); } finally { setAiBusy(false); }
          }}>{t(L('AI interviewer debrief', 'YZ mülakatçı değerlendirmesi'))}</button>
          {aiText && <div className="msg assistant mt">{aiText}</div>}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- full mock interview (4 stages)
type FStage = 'intro' | 'math' | 'mm' | 'ai' | 'report';
interface FResult { math?: { n: number; ok: number; medMs: number }; mm?: { pnl: number; informedEdge: number }; ai?: { score: number | null; text: string; asked: number } }
const MATH_MS = 300_000;
const AI_QUESTIONS = 3;
const median = (xs: number[]) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

function FullInterview({ mode, setMode, onExit }: { mode: (typeof INTERVIEW_MODES)[number]; setMode: (m: (typeof INTERVIEW_MODES)[number]) => void; onExit: () => void }) {
  const t = useT();
  const [stage, setStage] = useState<FStage>('intro');
  const [res, setRes] = useState<FResult>({});
  const t0 = useRef(Date.now());
  const saved = useRef(false);
  const latest = (game: string) => getState().sessions.filter((x) => x.game === game && x.startedAt >= t0.current - 1000).sort((a, b) => b.startedAt - a.startedAt)[0];
  const stages: { id: FStage; name: L }[] = [
    { id: 'math', name: L('Math test', 'Matematik testi') }, { id: 'mm', name: L('Market making', 'Piyasa yapıcılık') },
    { id: 'ai', name: L('Follow-up questions', 'Takip soruları') }, { id: 'report', name: L('Report card', 'Karne') },
  ];
  const idx = stages.findIndex((x) => x.id === stage);
  useEffect(() => {
    if (stage !== 'report' || saved.current) return;
    saved.current = true;
    const mm0 = res.math, a0 = mm0 && mm0.n ? mm0.ok / mm0.n : 0;
    recordSession({ module: 'arena', game: `fullmock:${mode.id}`, mode: mode.id, status: 'completed', startedAt: t0.current, durationMs: Date.now() - t0.current, items: [], score: Math.round(100 * a0), extra: { mathAcc: a0, mathN: mm0?.n ?? 0, pnl: res.mm?.pnl ?? 0, aiScore: res.ai?.score ?? -1 } });
  }, [stage]);
  const Steps = () => (
    <div className="row wrap gap-s small">{stages.map((x, i) => <span key={x.id} className={`tag ${i < idx ? 'green' : i === idx ? 'amber' : ''}`}>{i < idx ? '✓' : i + 1}. {t(x.name)}</span>)}</div>
  );

  if (stage === 'intro') return (
    <div className="col fade-in">
      <div className="panel col" style={{ gap: 10 }}>
        <div className="row"><button className="btn sm ghost" data-back onClick={onExit}>← {t(UI.back)}</button><h2>{t(L('Full mock interview', 'Tam deneme mülakatı'))}</h2></div>
        <ol className="small" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <li>{t(L('Math test: 10 questions at interview level, 5-minute clock.', 'Matematik testi: mülakat seviyesinde 10 soru, 5 dakika.'))}</li>
          <li>{t(L('Market making: one full game of the simulator — quote a bid and an ask every round.', 'Piyasa yapıcılık: simülatörde bir tam oyun — her turda alış ve satış kote et.'))}</li>
          <li>{t(L('Follow-up: the AI interviewer asks 3 questions about how you think, one at a time, and scores your answers (needs the AI key; skipped otherwise).', 'Takip: YZ mülakatçı nasıl düşündüğünü anlamak için tek tek 3 soru sorar ve cevaplarını puanlar (YZ anahtarı gerekir; yoksa atlanır).'))}</li>
          <li>{t(L('Report card: your numbers from each stage and what to drill next.', 'Karne: her aşamadaki sonuçların ve neye çalışman gerektiği.'))}</li>
        </ol>
        <div className="small muted">{t(L('Track', 'Yol'))}</div>
        <div className="row wrap gap-s">{INTERVIEW_MODES.map((m) => <button key={m.id} className={`btn sm ${m.id === mode.id ? 'primary' : 'ghost'}`} onClick={() => setMode(m)}>{t(m.name)}</button>)}</div>
        <button className="btn primary" onClick={() => { t0.current = Date.now(); setStage('math'); }}>{t(UI.start)} · {t(mode.name)}</button>
      </div>
    </div>
  );

  if (stage === 'math') return (
    <div className="col">
      <Steps />
      <QuestionRunner module="arena" game={`full:${mode.id}:math`} mode="custom" questionCount={10} timeLimitMs={MATH_MS} fixedLevel={mode.level} gens={mode.gens} title={L('Mock interview · math test', 'Deneme mülakatı · matematik testi')}
        onExit={() => {
          const s = latest(`full:${mode.id}:math`);
          setRes((r) => ({ ...r, math: s ? { n: s.items.length, ok: s.items.filter((i) => i.correct).length, medMs: median(s.items.map((i) => i.ms)) } : { n: 0, ok: 0, medMs: 0 } }));
          setStage('mm');
        }} />
    </div>
  );

  if (stage === 'mm') return (
    <div className="col">
      <Steps />
      <MarketMaker preset={mode.mm} onExit={() => {
        const s = latest('mm-sim');
        setRes((r) => ({ ...r, mm: s ? { pnl: Number(s.extra?.pnl ?? s.score), informedEdge: Number(s.extra?.informedEdge ?? 0) } : undefined }));
        setStage(aiConfigured() ? 'ai' : 'report');
      }} />
    </div>
  );

  if (stage === 'ai') return <FollowUps mode={mode} res={res} steps={<Steps />} onDone={(ai) => { setRes((r) => ({ ...r, ai })); setStage('report'); }} />;

  // report
  const m = res.math, mm = res.mm, ai = res.ai;
  const acc = m && m.n ? m.ok / m.n : 0;
  const todo: L[] = [];
  if (!m || m.n < 10) todo.push(L('You did not finish the 10 math questions in 5 minutes: build speed with Trading Math Tests sprints.', '10 matematik sorusunu 5 dakikada bitiremedin: Trading Matematik Testleri sprintleriyle hız kazan.'));
  if (acc < 0.8) todo.push(Lf('Math accuracy {0}%: retry the misses in the Mistake Notebook, then drill the {1} track questions untimed.', 'Matematik doğruluğu %{0}: Hata Defteri’nde yanlışları tekrar çöz, sonra {1} yolunun sorularını süresiz çalış.', Math.round(acc * 100), mode.name.en));
  if (mm && mm.pnl < 0) todo.push(L('Negative P&L in market making: open the Bayesian coach after each round and keep your mid near the posterior mean; widen when the informed flow hits you.', 'Piyasa yapıcılıkta negatif K/Z: her turdan sonra Bayesçi koçu aç, orta fiyatını sonsal ortalamaya yakın tut; bilgili akış seni vurduğunda spread’i aç.'));
  if (ai?.score != null && ai.score < 7) todo.push(L('Follow-up answers: say the method before the number, state assumptions, and sanity-check the order of magnitude.', 'Takip cevapları: sayıdan önce yöntemi söyle, varsayımlarını belirt ve büyüklük mertebesini kontrol et.'));
  if (!todo.length) todo.push(L('Strong round. Move up one track or one level and repeat next week.', 'Güçlü bir tur. Bir üst yola ya da seviyeye geç ve gelecek hafta tekrarla.'));
  return (
    <div className="col fade-in">
      <Steps />
      <div className="panel col" style={{ gap: 10 }}>
        <div className="row between"><h2>{t(L('Report card', 'Karne'))} · {t(mode.name)}</h2><button className="btn sm ghost" onClick={onExit}>{t(L('Done', 'Bitti'))}</button></div>
        <div className="grid g3">
          <Stat k={t(L('Math test', 'Matematik testi'))} v={m ? `${m.ok}/10` : '—'} d={m ? `${Math.round(acc * 100)}% · ${t(L('median', 'medyan'))} ${fmtMs(m.medMs)}` : ''} />
          <Stat k={t(L('Market making P&L', 'Piyasa yapıcılık K/Z'))} v={mm ? mm.pnl.toFixed(2) : '—'} d={mm ? `${t(L('vs informed flow', 'bilgili akışa karşı'))} ${mm.informedEdge.toFixed(2)}` : t(L('not played', 'oynanmadı'))} />
          <Stat k={t(L('Follow-up questions', 'Takip soruları'))} v={ai?.score != null ? `${ai.score}/10` : '—'} d={ai ? `${ai.asked} ${t(L('answered', 'cevap'))}` : t(L('skipped (no AI key)', 'atlandı (YZ anahtarı yok)'))} />
        </div>
        <div><strong>{t(L('What to drill next', 'Sırada neye çalışmalı'))}</strong>
          <ul className="small" style={{ margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>{todo.map((x, i) => <li key={i}>{t(x)}</li>)}</ul>
        </div>
        {ai?.text && <details><summary className="small">{t(L('Interviewer’s summary', 'Mülakatçının özeti'))}</summary><div className="mt"><Markdown text={formatAiText(ai.text)} /></div></details>}
        <div className="small faint">{t(L('Math and P&L are scored by the engines; the follow-up score is the AI interviewer’s judgement.', 'Matematik ve K/Z motorlar tarafından puanlanır; takip puanı YZ mülakatçının değerlendirmesidir.'))}</div>
        <button className="btn primary" onClick={() => { saved.current = false; setRes({}); t0.current = Date.now(); setStage('math'); }}><Check size={15} />{t(L('Run it again', 'Tekrar yap'))}</button>
      </div>
    </div>
  );
}

function FollowUps({ mode, res, steps, onDone }: { mode: (typeof INTERVIEW_MODES)[number]; res: FResult; steps: React.ReactNode; onDone: (ai: NonNullable<FResult['ai']>) => void }) {
  const t = useT();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const asked = msgs.filter((m) => m.role === 'user').length - 1; // first user turn is the brief
  const brief = `You are interviewing me for a ${mode.name.en} role. Stage results so far — math test: ${res.math ? `${res.math.ok}/${res.math.n} correct, median ${Math.round(res.math.medMs / 1000)} s per question` : 'not taken'}; market-making simulator: ${res.mm ? `P&L ${res.mm.pnl.toFixed(2)}, edge vs informed flow ${res.mm.informedEdge.toFixed(2)}` : 'not played'}.
Ask me exactly ${AI_QUESTIONS} follow-up questions, ONE AT A TIME, the way a trading interviewer would: about how I reasoned, my quoting and risk decisions, and one short probability or estimation question. After each of my answers give one or two sentences of feedback, then the next question. After my answer to question ${AI_QUESTIONS}, give a short overall summary and end with a final line exactly in the form "SCORE: n/10". Number the questions "Q1", "Q2", "Q3". Reply in the language I use.`;
  const send = async (next: ChatMsg[]) => {
    setBusy(true); setErr('');
    try {
      const reply = await askAI('interviewer', next, { includeRecentSessions: false });
      const all = [...next, { role: 'assistant' as const, content: reply }];
      setMsgs(all);
      const m = /SCORE:\s*(\d+(?:\.\d+)?)\s*\/\s*10/i.exec(reply);
      if (m) onDone({ score: Math.max(0, Math.min(10, Number(m[1]))), text: reply.replace(/SCORE:.*$/im, '').trim(), asked: AI_QUESTIONS });
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const begin = () => send([{ role: 'user', content: brief }]);
  return (
    <div className="col fade-in">
      {steps}
      <div className="panel col" style={{ gap: 8 }}>
        <h2>{t(L('Follow-up questions', 'Takip soruları'))}</h2>
        {!msgs.length && !busy && <button className="btn primary" onClick={begin}>{t(L('Start the follow-up questions', 'Takip sorularını başlat'))}</button>}
        {msgs.slice(1).map((m, i) => <div key={i} className={`ai-msg ${m.role}`}>{m.role === 'user' ? <div className="tag" style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div> : <Markdown text={formatAiText(m.content)} />}</div>)}
        {busy && <div className="small muted">{t(L('The interviewer is thinking…', 'Mülakatçı düşünüyor…'))}</div>}
        {err && <div className="small" style={{ color: 'var(--red)' }}>{err} <button className="btn sm ghost" onClick={() => send(msgs.length ? msgs : [{ role: 'user', content: brief }])}>{t(L('Retry', 'Tekrar dene'))}</button></div>}
        {msgs.length > 0 && !busy && asked < AI_QUESTIONS && (
          <div className="col gap-s">
            <textarea rows={3} className="input" value={draft} placeholder={t(L('Your answer — explain your reasoning', 'Cevabın — düşünce sürecini anlat'))} onChange={(e) => setDraft(e.target.value)} />
            <button className="btn primary" disabled={!draft.trim()} onClick={() => { const n = [...msgs, { role: 'user' as const, content: draft.trim() }]; setDraft(''); void send(n); }}>{t(L('Send answer', 'Cevabı gönder'))} ({Math.max(0, asked) + 1}/{AI_QUESTIONS})</button>
          </div>
        )}
        <button className="btn ghost sm" onClick={() => onDone({ score: null, text: msgs.filter((m) => m.role === 'assistant').map((m) => m.content).join('\n\n'), asked: Math.max(0, asked) })}>{t(L('Skip to the report card', 'Karneye geç'))}</button>
      </div>
    </div>
  );
}
