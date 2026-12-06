/** Order Book & Execution Lab — simulated limit order book and parent-order execution (Almgren–Chriss). */
import { useMemo, useReducer, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { acCost, schedule, seedBook, simulateIS, vwap, type Book, type ExecParams, type Side, type Strategy, type Trade } from '../../engines/mm/lob';
import { L, Lf, useT } from '../../i18n';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { LineChart } from '../components/charts';
import { Choice, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../components/fin';
import { Tex } from '../components/kit';
import { Shuffle, X as XIcon, Activity } from 'lucide-react';

export default function ExecLab(_: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<'book' | 'exec'>('book');
  return (
    <div className="col fade-in">
      <ModuleHeader id="execlab" chips={[]} />
      <div className="row between wrap gap-s">
        <div className="seg">
          <button className={tab === 'book' ? 'on' : ''} onClick={() => setTab('book')}>{t(L('Order book', 'Emir defteri'))}</button>
          <button className={tab === 'exec' ? 'on' : ''} onClick={() => setTab('exec')}>{t(L('Execution', 'İcra'))}</button>
        </div>
        <SourceBadge kind="simulated" />
      </div>
      {tab === 'book' ? <BookTab /> : <ExecTab />}
    </div>
  );
}

function BookTab() {
  const t = useT(); const f = useFmt();
  const [seed, setSeed] = useState(1);
  const rng = useRef(new Rng(seed));
  const book = useMemo<Book>(() => { rng.current = new Rng(seed); return seedBook(rng.current, 100, 0.01, 10, 400); }, [seed]);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const [side, setSide] = useState<Side>('buy');
  const [type, setType] = useState<'limit' | 'market'>('limit');
  const [px, setPx] = useState(99.99);
  const [qty, setQty] = useState(1000);
  const [log, setLog] = useState<{ kind: L; trades: Trade[]; midBefore: number | null; side: Side }[]>([]);
  const [myFills, setMyFills] = useState<Trade[]>([]);
  const [err, setErr] = useState<L | null>(null);

  const d = book.depth(8);
  const maxQ = Math.max(1, ...d.bids.map((x) => x.qty), ...d.asks.map((x) => x.qty));
  const submit = () => {
    setErr(null);
    if (!(qty >= 1)) { setErr(L('Quantity must be at least 1.', 'Adet en az 1 olmalı.')); return; }
    const midBefore = book.mid();
    const r = type === 'market' ? book.market(side, qty, 'me') : book.limit(side, px, qty, 'me');
    setLog((l) => [{ kind: type === 'market' ? L('Market', 'Piyasa') : L('Limit', 'Limit'), trades: r.trades, midBefore, side }, ...l].slice(0, 20));
    setMyFills((m) => [...m, ...r.trades]);
    bump();
  };
  /** Random market flow: a mix of marketable and passive orders from other participants. */
  const flow = (n: number) => {
    const fills: Trade[] = [];
    for (let i = 0; i < n; i++) {
      const s: Side = rng.current.bool() ? 'buy' : 'sell';
      const m = book.mid() ?? 100;
      if (rng.current.bool(0.35)) fills.push(...book.market(s, rng.current.int(50, 600)).trades);
      else { const off = rng.current.int(0, 4) * 0.01; book.limit(s, s === 'buy' ? m - 0.005 - off : m + 0.005 + off, rng.current.int(50, 500)); }
    }
    const mine = fills.filter((x) => x.makerOwner === 'me');
    setMyFills((m) => [...m, ...mine]);
    if (mine.length) setLog((l) => [{ kind: L('Passive fill from market flow', 'Piyasa akışından pasif dolum'), trades: mine, midBefore: null, side: (mine[0].aggressor === 'buy' ? 'sell' : 'buy') as Side }, ...l].slice(0, 20));
    bump();
  };
  const pos = myFills.reduce((a, x) => a + (x.takerOwner === 'me' ? (x.aggressor === 'buy' ? x.qty : -x.qty) : x.aggressor === 'buy' ? -x.qty : x.qty), 0);
  const cash = myFills.reduce((a, x) => { const buy = x.takerOwner === 'me' ? x.aggressor === 'buy' : x.aggressor !== 'buy'; return a + (buy ? -1 : 1) * x.px * x.qty; }, 0);
  const mid = book.mid();

  return (
    <div className="grid g2">
      <Section title={L('Depth (8 levels)', 'Derinlik (8 kademe)')} right={<button className="btn sm" onClick={() => { setSeed((s) => s + 1); setLog([]); setMyFills([]); }}><Shuffle size={14} /> {t(L('New book', 'Yeni defter'))}</button>}>
        <table className="table small mono">
          <thead><tr><th style={{ textAlign: 'right' }}>{t(L('Bid qty', 'Alış adet'))}</th><th style={{ textAlign: 'right' }}>{t(L('Bid', 'Alış'))}</th><th>{t(L('Ask', 'Satış'))}</th><th>{t(L('Ask qty', 'Satış adet'))}</th></tr></thead>
          <tbody>{Array.from({ length: 8 }, (_, i) => {
            const b = d.bids[i], a = d.asks[i];
            return (
              <tr key={i}>
                <td style={{ textAlign: 'right', background: b ? `linear-gradient(to left, color-mix(in srgb, var(--green) 22%, transparent) ${(b.qty / maxQ) * 100}%, transparent 0)` : undefined }}>{b ? b.qty : ''}</td>
                <td style={{ textAlign: 'right', color: 'var(--green)' }}>{b ? f.num(b.px, 2) : ''}</td>
                <td style={{ color: 'var(--red)' }}>{a ? f.num(a.px, 2) : ''}</td>
                <td style={{ background: a ? `linear-gradient(to right, color-mix(in srgb, var(--red) 22%, transparent) ${(a.qty / maxQ) * 100}%, transparent 0)` : undefined }}>{a ? a.qty : ''}</td>
              </tr>
            );
          })}</tbody>
        </table>
        <KV rows={[[t(L('Mid', 'Orta')), mid != null ? f.num(mid, 3) : '—'], [t(L('Spread', 'Makas')), book.bestAsk != null && book.bestBid != null ? `${f.num((book.bestAsk - book.bestBid) * book.tick, 2)} (${f.num(((book.bestAsk - book.bestBid) * book.tick / (mid ?? 1)) * 1e4, 1)} bp)` : '—']]} />
        <button className="btn sm mt" onClick={() => flow(25)}><Activity size={14} /> {t(L('Let the market trade (25 events)', 'Piyasa işlem yapsın (25 olay)'))}</button>
      </Section>
      <div className="col" style={{ minWidth: 0 }}>
        <Section title={L('Order ticket', 'Emir fişi')}>
          <Fields>
            <Choice label={L('Side', 'Yön')} value={side} onChange={setSide} options={[{ v: 'buy', label: L('Buy', 'Al') }, { v: 'sell', label: L('Sell', 'Sat') }]} />
            <Choice label={L('Type', 'Tür')} value={type} onChange={setType} options={[{ v: 'limit', label: L('Limit', 'Limit') }, { v: 'market', label: L('Market', 'Piyasa') }]} />
            {type === 'limit' && <NumField label={L('Price', 'Fiyat')} value={px} onChange={setPx} hint={L('tick 0.01', 'adım 0.01')} />}
            <NumField label={L('Quantity', 'Adet')} value={qty} onChange={setQty} min={1} />
          </Fields>
          <button className="btn primary" onClick={submit}>{t(L('Send', 'Gönder'))}</button>
          <ErrorNote err={err} />
          <KV rows={[[t(L('Position', 'Pozisyon')), pos], [t(L('Cash', 'Nakit')), f.num(cash, 2)], [t(L('Marked to mid', 'Ortaya göre değer')), mid != null ? f.num(cash + pos * mid, 2) : '—']]} />
          {book.open('me').length > 0 && (
            <div className="col gap-s mt">
              <strong className="small">{t(L('My resting orders', 'Bekleyen emirlerim'))}</strong>
              {book.open('me').map((o) => {
                const same = (o.side === 'buy' ? book.bids : book.asks).filter((x) => x.px === o.px);
                const ahead = same.slice(0, same.findIndex((x) => x.id === o.id)).reduce((a, x) => a + x.qty, 0);
                return <div key={o.id} className="row between small mono"><span>{o.side === 'buy' ? t(L('BUY', 'AL')) : t(L('SELL', 'SAT'))} {o.qty} @ {f.num(o.px * book.tick, 2)} · {t(Lf('{0} ahead in queue', 'kuyrukta önde {0}', ahead))}</span><button className="btn sm ghost" aria-label="cancel" onClick={() => { book.cancel(o.id); bump(); }}><XIcon size={13} /></button></div>;
              })}
            </div>
          )}
        </Section>
        <Section title={L('Executions', 'Gerçekleşmeler')}>
          {log.length === 0 ? <div className="empty">{t(L('Send an order to see fills, average price and slippage against the mid.', 'Dolumları, ortalama fiyatı ve ortaya göre kaymayı görmek için emir gönderin.'))}</div> : log.map((e, i) => {
            const q = e.trades.reduce((a, x) => a + x.qty, 0), v = vwap(e.trades);
            const slip = e.midBefore != null && q ? ((e.side === 'buy' ? v - e.midBefore : e.midBefore - v) / e.midBefore) * 1e4 : null;
            return <div key={i} className="small mono" style={{ borderBottom: '1px solid var(--line)', padding: '4px 0' }}>{t(e.kind)} · {q ? `${q} @ ${f.num(v, 4)} (${e.trades.length} ${t(L('fills', 'dolum'))})` : t(L('no fill — order rests in the book', 'dolum yok — emir defterde bekliyor'))}{slip != null && ` · ${t(L('slippage vs mid', 'ortaya göre kayma'))} ${f.num(slip, 1)} bp`}</div>;
          })}
        </Section>
      </div>
    </div>
  );
}

const STRATS: { id: Strategy; name: L; color: string }[] = [
  { id: 'immediate', name: L('Immediate (all in interval 1)', 'Hemen (tümü 1. aralıkta)'), color: 'var(--red)' },
  { id: 'frontload', name: L('Front-loaded (half first)', 'Öne yüklü (yarısı önce)'), color: 'var(--amber)' },
  { id: 'ac', name: L('Almgren–Chriss optimal', 'Almgren–Chriss optimal'), color: 'var(--cyan)' },
  { id: 'twap', name: L('TWAP (straight line)', 'TWAP (düz çizgi)'), color: 'var(--green)' },
];

function ExecTab() {
  const t = useT(); const f = useFmt();
  const [p, setP] = useState<ExecParams>({ X: 1_000_000, T: 5, N: 10, S0: 50, sigma: 0.95, eta: 2.5e-6, gamma: 2.5e-7, spread: 0.0625, lambda: 2e-6 });
  const [runs, setRuns] = useState(2000);
  const [seed, setSeed] = useState(1);
  const set = <K extends keyof ExecParams>(k: K) => (v: number) => setP((x) => ({ ...x, [k]: v }));
  const r = useCalc(() => {
    if (!(p.X > 0 && p.T > 0 && p.N >= 1 && p.S0 > 0 && p.sigma >= 0 && p.eta > 0 && p.gamma >= 0 && p.spread >= 0 && p.lambda >= 0)) throw new Error(t(L('All inputs must be positive (N ≥ 1).', 'Tüm girdiler pozitif olmalı (N ≥ 1).')));
    const q = { ...p, N: Math.round(p.N) };
    return STRATS.map((s) => {
      const xs = schedule(q, s.id), c = acCost(q, xs), sim = simulateIS(q, xs, Math.min(20000, Math.max(100, Math.round(runs))), seed);
      return { ...s, xs, c, sim, obj: c.expected + q.lambda * c.variance };
    });
  }, [p, runs, seed]);
  const notional = p.X * p.S0;
  return (
    <>
      <Section title={L('Sell programme (linear impact model)', 'Satış programı (doğrusal etki modeli)')} right={<button className="btn sm" onClick={() => setSeed((s) => s + 1)}><Shuffle size={14} /> {t(L('New seed', 'Yeni tohum'))}</button>}>
        <Tex block tex={'\\tilde S_k = S_{k-1} - \\epsilon\\,\\operatorname{sgn}(n_k) - \\eta\\,\\frac{n_k}{\\tau},\\qquad S_k = S_{k-1} + \\sigma\\sqrt{\\tau}\\,\\xi_k - \\gamma\\, n_k'} />
        <Tex block tex={'x_j = X\\,\\frac{\\sinh(\\kappa (T - t_j))}{\\sinh(\\kappa T)},\\qquad \\min_{x}\\; E[\\mathrm{IS}] + \\lambda\\,\\mathrm{Var}[\\mathrm{IS}]'} />
        <Fields>
          <NumField label={L('Shares to sell X', 'Satılacak adet X')} value={p.X} onChange={set('X')} min={1} />
          <NumField label="S₀" value={p.S0} onChange={set('S0')} min={0} />
          <NumField label="T" value={p.T} onChange={set('T')} unit="days" min={0} />
          <NumField label={L('Intervals N', 'Aralık N')} value={p.N} onChange={set('N')} min={1} max={500} />
          <NumField label={L('σ (price units per √day)', 'σ (√gün başına fiyat birimi)')} value={p.sigma} onChange={set('sigma')} min={0} />
          <NumField label={L('η temporary impact', 'η geçici etki')} value={p.eta} onChange={set('eta')} min={0} />
          <NumField label={L('γ permanent impact', 'γ kalıcı etki')} value={p.gamma} onChange={set('gamma')} min={0} />
          <NumField label={L('ε half-spread + fees', 'ε yarım makas + ücret')} value={p.spread / 2} onChange={(v) => set('spread')(v * 2)} min={0} />
          <NumField label={L('λ risk aversion', 'λ riskten kaçınma')} value={p.lambda} onChange={set('lambda')} min={0} />
          <NumField label={L('Simulated runs', 'Simülasyon sayısı')} value={runs} onChange={setRuns} min={100} max={20000} />
        </Fields>
        <p className="small faint">{t(L('Defaults are illustrative, not calibrated to any instrument. ε here is the half-spread (the model’s fixed cost per share).', 'Varsayılanlar açıklayıcıdır, hiçbir enstrümana kalibre değildir. Buradaki ε yarım makastır (modelin hisse başı sabit maliyeti).'))}</p>
      </Section>
      <ErrorNote err={r.err} />
      {r.v && (
        <div className="grid g2">
          <Section title={L('Cost vs risk by schedule', 'Programa göre maliyet ve risk')}>
            <div style={{ overflowX: 'auto' }}>
              <table className="table small">
                <thead><tr><th>{t(L('Schedule', 'Program'))}</th><th>E[IS] bp</th><th>SD bp</th><th>E + λV</th><th>{t(L('Simulated', 'Simüle'))} bp</th></tr></thead>
                <tbody>{r.v.map((s) => (
                  <tr key={s.id} style={s.id === 'ac' ? { fontWeight: 600 } : undefined}>
                    <td><span style={{ display: 'inline-block', width: 10, height: 3, background: s.color, marginRight: 6, verticalAlign: 'middle' }} />{t(s.name)}</td>
                    <td className="mono">{f.num((s.c.expected / notional) * 1e4, 1)}</td>
                    <td className="mono">{f.num((s.c.sd / notional) * 1e4, 1)}</td>
                    <td className="mono">{f.num(s.obj, 0)}</td>
                    <td className="mono">{f.num(s.sim.meanBp, 1)} ± {f.num(s.sim.sdBp, 1)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="small muted">{t(L('IS = arrival value − proceeds (positive = cost). The optimal schedule has the lowest E + λV for your λ; raise λ and it trades faster, set λ = 0 and it becomes TWAP.', 'IS = varış değeri − elde edilen (pozitif = maliyet). Optimal program sizin λ’nız için en düşük E + λV’ye sahiptir; λ’yı artırın, daha hızlı işlem yapar; λ = 0 yapın, TWAP olur.'))}</p>
          </Section>
          <Section title={L('Holdings over time', 'Zaman içinde elde tutulan')}>
            <LineChart series={r.v.map((s) => ({ name: t(s.name), color: s.color, points: s.xs.map((x, j) => ({ x: (j * p.T) / Math.round(p.N), y: x })) }))} yFmt={(v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)))} />
          </Section>
        </div>
      )}
    </>
  );
}
