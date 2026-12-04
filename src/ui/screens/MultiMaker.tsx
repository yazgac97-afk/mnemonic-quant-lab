/** Correlated multi-instrument market making (engines/mm/multi.ts): quote 2–3 related instruments at once. */
import { useRef, useState } from 'react';
import { recordSession, setState, useAppState } from '../../core/store';
import { levelLabel } from '../../core/difficulty';
import { coachMulti, createMulti, exposure, markMulti, mmMultiLevel, posteriorMulti, quoteMulti, settleMulti, validateMulti, type MultiState } from '../../engines/mm/multi';
import { L, Lf, UI, useT } from '../../i18n';
import { SimBanner, Stat } from '../components/kit';
import { LineChart } from '../components/charts';
import { AutoNext, GameExplainer } from '../components/GameExplainer';
import { FocusChip, StrategyPanel } from '../components/StrategyPanel';
import { STRATEGY_GAME_NAME } from '../../engines/strategies/names';
import { INFO_MM_MULTI } from '../gameInfos';

const GAME = 'mm-multi';
const COLORS = ['var(--accent)', 'var(--amber)', 'var(--cyan)'];

export function MultiMaker({ onExit }: { onExit: () => void }) {
  const t = useT();
  const pref = useAppState((st) => st.gamePrefs[GAME]);
  const [lv, setLv] = useState<number>(pref?.level ?? 1);
  const [roundsFix, setRoundsFix] = useState<number>((pref?.custom?.rounds as number | undefined) ?? 0);
  const cfgOf = (level: number, rf = roundsFix) => ({ ...mmMultiLevel(level).config, ...(rf ? { rounds: rf } : {}) });
  const [s, setS] = useState<MultiState>(() => createMulti(cfgOf(lv)));
  const [autoNote, setAutoNote] = useState<{ next: number; text: L } | null>(null);
  const fresh = (st: MultiState) => posteriorMulti(st.config, []).mean.map((m) => ({ bid: (m - st.config.maxSpread / 3).toFixed(2), ask: (m + st.config.maxSpread / 3).toFixed(2) }));
  const [q, setQ] = useState<{ bid: string; ask: string }[]>(() => fresh(s));
  const [showBayes, setShowBayes] = useState(false);
  const saved = useRef(false);
  const restart = (level: number, rf = roundsFix) => {
    const ns = createMulti(cfgOf(level, rf));
    setAutoNote(null);
    saved.current = false;
    setS(ns);
    setQ(fresh(ns));
  };
  const pickLevel = (level: number, rf = roundsFix) => {
    setLv(level);
    setRoundsFix(rf);
    restart(level, rf);
    setState((st) => { st.gamePrefs[GAME] = { mode: 'adaptive', level, range: [1, 20], timed: false, feedback: 'immediate', intro: 'changes', levelSince: Date.now(), custom: rf ? { rounds: rf } : undefined }; }, { durable: true });
  };
  const c = s.config;
  const post = posteriorMulti(c, s.signals);
  const nums = q.map((x) => ({ bid: parseFloat(x.bid), ask: parseFloat(x.ask) }));
  const err = validateMulti(c, nums);
  const errText: Record<string, L> = { crossed: L('bid must be below ask', 'alış satıştan düşük olmalı'), tooWide: Lf('max spread {0}', 'maks. spread {0}', c.maxSpread), tooNarrow: Lf('min spread {0}', 'min. spread {0}', c.minSpread), nan: L('enter numbers', 'sayı girin') };
  const lastMids = c.instruments.map((_, i) => (s.logs.length ? (s.logs[s.logs.length - 1].quotes[i].bid + s.logs[s.logs.length - 1].quotes[i].ask) / 2 : post.mean[i]));

  const submit = () => {
    if (err) return;
    const ns = quoteMulti(s, nums);
    setS(ns);
    if (ns.done && !saved.current) {
      saved.current = true;
      const r = settleMulti(ns);
      const err = r.per.reduce((a, p) => a + p.meanAbsBayesErr, 0) / r.per.length, sig = c.instruments.reduce((a, x) => a + x.signalSd, 0) / c.instruments.length;
      const next = r.pnl > 0 && err <= sig * 0.5 ? Math.min(20, lv + 1) : r.pnl < 0 && err > sig * 0.5 ? Math.max(1, lv - 1) : lv;
      setAutoNote({ next, text: next > lv ? Lf('Next game: level {0} → {1} (positive P&L, quotes close to the joint fair values).', 'Sonraki oyun: seviye {0} → {1} (pozitif K/Z, kotalar ortak adil değerlere yakın).', lv, next) : next < lv ? Lf('Next game: level {0} → {1} (loss and quotes far from fair value) — one step back.', 'Sonraki oyun: seviye {0} → {1} (zarar ve kotalar adil değerden uzak) — bir adım geri.', lv, next) : Lf('Next game stays at level {0}.', 'Sonraki oyun seviye {0}’da kalıyor.', lv) });
      recordSession({
        module: 'arena', game: GAME, mode: `L${lv}`, levels: [lv], status: 'completed', startedAt: Date.now(), durationMs: 0,
        items: ns.logs.flatMap((l) => l.quotes.map((qq, i) => ({ prompt: `R${l.round + 1} ${c.instruments[i].sym}`, answer: l.V[i].toFixed(2), given: `${qq.bid}/${qq.ask}`, correct: Math.abs((qq.bid + qq.ask) / 2 - l.V[i]) <= (qq.ask - qq.bid) / 2, ms: 0, category: 'mm', difficulty: lv }))),
        score: Math.round(r.pnl * 100) / 100,
        extra: { pnl: r.pnl, edge: r.edge, carry: r.carry, fees: r.fees, maxExposure: r.maxAbsExposure },
      });
    }
  };

  if (s.done) {
    const r = settleMulti(s);
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb">
            <h2>{t(L('Settlement — correlated instruments', 'Uzlaşma — korelasyonlu enstrümanlar'))}</h2>
            <div className="row"><SimBanner /><button className="btn" onClick={onExit}>{t(UI.back)}</button>{!autoNote && <button className="btn primary" onClick={() => restart(lv)}>{t(UI.playAgain)}</button>}</div>
          </div>
          {autoNote && <div className="level-note small mb" role="status">{t(autoNote.text)}</div>}
          {autoNote && <div className="mb"><AutoNext seconds={30} label={Lf('Next game (level {0})', 'Sonraki oyun (seviye {0})', autoNote.next)} onGo={() => pickLevel(autoNote.next)} /></div>}
          <div className="grid g4">
            <Stat k={t(L('Final P&L', 'Nihai K/Z'))} v={r.pnl.toFixed(2)} tone={r.pnl >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Edge at fill', 'Dolumdaki avantaj'))} v={r.edge.toFixed(2)} />
            <Stat k={t(L('Inventory carry (value moves)', 'Envanter taşıma (değer hareketi)'))} v={r.carry.toFixed(2)} />
            <Stat k={t(L('Fees', 'Komisyon'))} v={r.fees.toFixed(2)} />
            <Stat k={t(L('Max factor exposure', 'Maks. faktör pozisyonu'))} v={r.maxAbsExposure.toFixed(2)} />
            <Stat k={t(L('Blocked (inventory / risk)', 'Engellenen (envanter / risk)'))} v={`${r.nBlockedInv} / ${r.nBlockedRisk}`} />
          </div>
          <p className="small faint mt">{t(L('Identity: P&L = edge at fill + carry − fees.', 'Özdeşlik: K/Z = dolumdaki avantaj + taşıma − komisyon.'))} {(r.edge + r.carry - r.fees).toFixed(2)} = {r.pnl.toFixed(2)}</p>
          <div className="table-wrap mt">
            <table className="t">
              <thead><tr><th>{t(L('Instrument', 'Enstrüman'))}</th><th className="num">V</th><th className="num">{t(L('Fills', 'Dolum'))}</th><th className="num">{t(L('Edge vs informed', 'Bilgiliye karşı'))}</th><th className="num">{t(L('Edge vs noise', 'Gürültüye karşı'))}</th><th className="num">{t(L('Mean |mid − μ|', 'Ort. |orta − μ|'))}</th><th className="num">{t(L('… when its signal was missing', '… sinyali yokken'))}</th><th className="num">{t(L('End inv', 'Son env.'))}</th></tr></thead>
              <tbody>{r.per.map((p) => <tr key={p.sym}><td>{p.sym}</td><td className="num">{p.V.toFixed(2)}</td><td className="num">{p.nFills}</td><td className={`num ${p.informedEdge < 0 ? 'red' : 'green'}`}>{p.informedEdge.toFixed(2)}</td><td className="num">{p.noiseEdge.toFixed(2)}</td><td className="num">{p.meanAbsBayesErr.toFixed(2)}</td><td className="num">{p.meanAbsErrWhenMissing == null ? '—' : `${p.meanAbsErrWhenMissing.toFixed(2)} (${p.missedRounds})`}</td><td className="num">{p.inventoryAtEnd}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <h3>{t(L('Coach', 'Koç'))}</h3>
          <ul>{coachMulti(s).map((n, i) => <li key={i} className={n.kind === 'good' ? 'green' : n.kind === 'bad' ? 'red' : 'amber'}><span style={{ color: 'var(--text)' }}>{t(n.text)}</span></li>)}</ul>
        </div>
        <div className="panel">
          <h3>{t(L('Mids vs posterior vs truth', 'Ortalar vs sonsal vs gerçek'))}</h3>
          <LineChart series={c.instruments.flatMap((ins, i) => [
            { name: `${ins.sym} mid`, color: COLORS[i], points: s.logs.map((l) => ({ x: l.round + 1, y: (l.quotes[i].bid + l.quotes[i].ask) / 2 })) },
            { name: `${ins.sym} V`, color: 'var(--text-3)', points: s.logs.map((l) => ({ x: l.round + 1, y: l.V[i] })) },
          ])} />
        </div>
      </div>
    );
  }

  const exp = exposure(c, s.inv);
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between">
          <div className="row"><button className="btn sm ghost" onClick={onExit}>← {t(UI.back)}</button><h2>{t(L('Correlated multi-instrument market making', 'Korelasyonlu çoklu enstrüman piyasa yapıcılığı'))}</h2></div>
          <SimBanner />
        </div>
        <div className="row gap-s wrap small mb">
          <span>{t(L('Difficulty', 'Zorluk'))}:</span>
          <select value={lv} onChange={(e) => pickLevel(+e.target.value)} aria-label="multi mm level">
            {Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>{t(levelLabel(i + 1))}</option>)}
          </select>
          <span>{t(L('Rounds', 'Tur sayısı'))}:</span>
          <select value={roundsFix} onChange={(e) => pickLevel(lv, +e.target.value)} aria-label="multi mm rounds">
            <option value={0}>{t(Lf('Auto ({0})', 'Otomatik ({0})', mmMultiLevel(lv).config.rounds))}</option>
            {[5, 8, 10, 12, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <GameExplainer info={INFO_MM_MULTI} open={s.logs.length === 0} />
        <StrategyPanel gameKey="mm-multi" gameName={STRATEGY_GAME_NAME['mm-multi']} open={s.logs.length === 0} />
        <FocusChip gameKey="mm-multi" />
        <ul className="small muted">{mmMultiLevel(lv).changes.map((x, i) => <li key={i}>{t(x)}</li>)}</ul>
        <p className="small muted mt">{t(L('All instruments load on one hidden factor F. A signal on one instrument is information about the others: move a quote by β × the factor surprise even when its own signal is missing. Inventory in correlated instruments offsets: the factor exposure is Σ β·inventory.', 'Tüm enstrümanlar tek bir gizli F faktörüne bağlı. Bir enstrümandaki sinyal diğerleri hakkında da bilgidir: kendi sinyali yokken bile kotayı β × faktör sürprizi kadar kaydırın. Korelasyonlu enstrümanlardaki envanter birbirini dengeler: faktör pozisyonu Σ β·envanter.'))}</p>
      </div>
      <div className="grid g2">
        <div className="panel">
          <div className="grid g3">
            <Stat k={t(L('Round', 'Tur'))} v={`${s.round + 1}/${c.rounds}`} />
            <Stat k={t(L('Factor exposure Σβ·inv', 'Faktör pozisyonu Σβ·env'))} v={exp.toFixed(2)} tone={c.riskLimit < 99 && Math.abs(exp) >= c.riskLimit ? 'red' : Math.abs(exp) > c.invLimit / 2 ? 'amber' : undefined} />
            <Stat k={t(L('Mark-to-market (last mids)', 'Piyasa değerli (son ortalar)'))} v={markMulti(s, lastMids).toFixed(2)} />
          </div>
          <div className="table-wrap mt">
            <table className="t" style={{ width: '100%' }}>
              <thead><tr><th>#</th>{c.instruments.map((ins) => <th key={ins.sym} className="num">{ins.sym}</th>)}</tr></thead>
              <tbody>
                {s.signals.map((row, r) => <tr key={r} className={r === s.round ? undefined : 'muted'} style={r === s.round ? { fontWeight: 600 } : undefined}><td>{r + 1}</td>{row.map((x, i) => <td key={i} className="num">{x == null ? <span className="faint" title={t(L('signal missing', 'sinyal yok'))}>—</span> : x.toFixed(2)}</td>)}</tr>)}
                <tr><td className="tiny faint">{t(L('Inv', 'Env'))}</td>{s.inv.map((x, i) => <td key={i} className="num">{x > 0 ? '+' : ''}{x}</td>)}</tr>
                {showBayes && <tr><td className="tiny faint">μ ± σ</td>{post.mean.map((m, i) => <td key={i} className="num">{m.toFixed(2)} ± {Math.sqrt(post.cov[i][i]).toFixed(2)}</td>)}</tr>}
              </tbody>
            </table>
          </div>
          <label className="row small mt"><input type="checkbox" checked={showBayes} onChange={(e) => setShowBayes(e.target.checked)} />{t(L('Show joint Bayesian fair values (coach mode)', 'Ortak Bayesçi adil değerleri göster (koç modu)'))}</label>
        </div>
        <div className="panel">
          <h3>{t(L('Your quotes', 'Kotalarınız'))}</h3>
          <form className="col gap-s mt" onSubmit={(e) => { e.preventDefault(); submit(); }}>
            {c.instruments.map((ins, i) => (
              <div key={ins.sym} className="row gap-s wrap">
                <strong className="mono" style={{ width: 22 }}>{ins.sym}</strong>
                <label className="field">{t(L('Bid', 'Alış'))}<input className="input mono bid" value={q[i].bid} onChange={(e) => setQ(q.map((x, j) => (j === i ? { ...x, bid: e.target.value } : x)))} inputMode="decimal" style={{ width: 100 }} aria-label={`${ins.sym} bid`} /></label>
                <label className="field">{t(L('Ask', 'Satış'))}<input className="input mono ask" value={q[i].ask} onChange={(e) => setQ(q.map((x, j) => (j === i ? { ...x, ask: e.target.value } : x)))} inputMode="decimal" style={{ width: 100 }} aria-label={`${ins.sym} ask`} /></label>
                <span className="row gap-s">{[-0.5, 0.5].map((d) => <button type="button" key={d} className="btn sm" onClick={() => setQ(q.map((x, j) => (j === i ? { bid: (parseFloat(x.bid) + d).toFixed(2), ask: (parseFloat(x.ask) + d).toFixed(2) } : x)))}>{d > 0 ? '+' : ''}{d}</button>)}</span>
              </div>
            ))}
            <button className="btn primary" disabled={!!err}>{t(L('Quote all', 'Hepsini kote et'))}</button>
          </form>
          {err && <div className="small amber mt">{c.instruments[err.inst].sym}: {t(errText[err.err])}</div>}
          {s.logs.length > 0 && (
            <table className="t mt" style={{ width: '100%' }}>
              <thead><tr><th>#</th>{c.instruments.map((ins) => <th key={ins.sym}>{ins.sym}</th>)}</tr></thead>
              <tbody>{s.logs.slice().reverse().map((l) => <tr key={l.round}><td>{l.round + 1}</td>{c.instruments.map((_, i) => <td key={i} className="small">{l.quotes[i].bid.toFixed(2)}/{l.quotes[i].ask.toFixed(2)} {l.fills.filter((f) => f.inst === i).map((f, j) => <span key={j} className={f.blocked ? 'faint' : ''} style={{ marginLeft: 3 }}>{f.blocked ? '⊘' : f.side === 'buy' ? t(L('B', 'A')) : t(L('S', 'S'))}</span>)}</td>)}</tr>)}</tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
