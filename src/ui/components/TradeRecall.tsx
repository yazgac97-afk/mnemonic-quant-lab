/**
 * İşlem ve hafıza — orders shown, hidden, one calculation, then one recall. Five rounds; each answer is saved
 * as you play (calculation and recall as separate records), and the round summary keeps them apart.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { L, Lf, useT } from '../../i18n';
import { makeRound, near } from '../../engines/memory/tradeRecall';
import { useLiveSession } from '../../core/liveSession';
import { useCountdown } from './kit';

const ROUNDS = 5;
type Phase = 'show' | 'calc' | 'recall' | 'fb' | 'done';

export function TradeRecall({ onExit }: { onExit: () => void }) {
  const t = useT();
  const base = useMemo(() => Date.now() % 2147483000, []);
  const [k, setK] = useState(0);
  const round = useMemo(() => makeRound(base + k * 7919, 1 + Math.floor(k / 2)), [base, k]);
  const [phase, setPhase] = useState<Phase>('show');
  const [typed, setTyped] = useState('');
  const [res, setRes] = useState<{ calc?: { ok: boolean; given: string }; recall?: { ok: boolean; given: string } }>({});
  const [log, setLog] = useState<{ calc: boolean; recall: boolean }[]>([]);
  const tq = useRef(Date.now());
  const live = useLiveSession(() => ({ module: 'memory', game: 'mix:trade-recall', mode: 'practice' }));
  const left = useCountdown(phase === 'show' ? round.showMs : null, () => { setPhase('calc'); tq.current = Date.now(); }, `${k}-${phase}`);
  useEffect(() => { setTyped(''); }, [phase, k]);

  const answer = () => {
    if (!typed.trim()) return;
    const ms = Date.now() - tq.current;
    if (phase === 'calc') {
      const ok = near(typed, round.calc.answer, round.calc.tol);
      live.add({ prompt: t(round.calc.q), answer: String(round.calc.answer), given: typed, correct: ok, ms, category: 'trade-calc', difficulty: 1 + Math.floor(k / 2) });
      setRes({ calc: { ok, given: typed } }); setPhase('recall'); tq.current = Date.now();
    } else if (phase === 'recall') {
      const ok = near(typed, round.recall.answer, 0.001);
      live.add({ prompt: t(round.recall.q), answer: String(round.recall.answer), given: typed, correct: ok, ms, category: 'trade-recall', difficulty: 1 + Math.floor(k / 2) });
      setRes((r) => ({ ...r, recall: { ok, given: typed } })); setLog((l) => [...l, { calc: !!res.calc?.ok, recall: ok }]); setPhase('fb');
    }
  };
  const next = () => {
    if (k + 1 >= ROUNDS) { live.close({ status: 'completed' }); setPhase('done'); return; }
    setK(k + 1); setRes({}); setPhase('show');
  };

  if (phase === 'done') {
    const c = log.filter((x) => x.calc).length, r = log.filter((x) => x.recall).length;
    return (
      <div className="panel col gap-s">
        <h2>{t(L('Trade and memory — results', 'İşlem ve hafıza — sonuç'))}</h2>
        <div className="row wrap gap-s"><span className="tag">{t(L('Calculation', 'Hesap'))} {c}/{log.length}</span><span className="tag">{t(L('Recall', 'Hatırlama'))} {r}/{log.length}</span></div>
        <p className="small muted">{t(L('The two scores are kept apart: a right calculation with a wrong recall points at memory, the other way round at arithmetic.', 'İki puan ayrı tutulur: hesap doğru hatırlama yanlışsa sorun hafızada, tersiyse aritmetikte.'))}</p>
        <button className="btn primary" onClick={onExit}>{t(L('Done', 'Bitti'))}</button>
      </div>
    );
  }
  const q = phase === 'calc' ? round.calc.q : round.recall.q;
  return (
    <div className="panel col gap-s trade-recall">
      <div className="row between"><strong>{t(L('Trade and memory', 'İşlem ve hafıza'))}</strong><span className="mono small">{k + 1}/{ROUNDS}</span><button className="btn sm ghost" onClick={() => { live.close({ status: 'incomplete' }); onExit(); }}>← {t(L('Back', 'Geri'))}</button></div>
      {phase === 'show' ? (
        <>
          <div className="small muted">{t(Lf('Memorise the orders — they hide in {0} s.', 'Emirleri ezberle — {0} sn sonra gizlenecek.', Math.ceil(left / 1000)))}</div>
          <table className="t tr-orders"><thead><tr><th>#</th><th>{t(L('Side', 'Yön'))}</th><th className="num">{t(L('Qty', 'Adet'))}</th><th className="num">{t(L('Price', 'Fiyat'))}</th></tr></thead>
            <tbody>{round.orders.map((o, i) => <tr key={i}><td>{i + 1}</td><td className={o.side === 'buy' ? 'green' : 'red'}>{o.side === 'buy' ? t(L('Buy', 'Al')) : t(L('Sell', 'Sat'))}</td><td className="num mono">{o.qty}</td><td className="num mono">{o.price.toFixed(2)}</td></tr>)}</tbody></table>
          <button className="btn" onClick={() => { setPhase('calc'); tq.current = Date.now(); }}>{t(L('I have them — hide', 'Tamam — gizle'))}</button>
        </>
      ) : phase === 'fb' ? (
        <div className="col gap-s">
          <div className={res.calc?.ok ? 'green' : 'red'}>{t(L('Calculation', 'Hesap'))}: {res.calc?.ok ? '✓' : '✗'} {t(round.calc.q)} → <b className="mono">{round.calc.answer}</b> ({t(L('you', 'sen'))}: {res.calc?.given})</div>
          <div className={res.recall?.ok ? 'green' : 'red'}>{t(L('Recall', 'Hatırlama'))}: {res.recall?.ok ? '✓' : '✗'} {t(round.recall.q)} → <b className="mono">{round.recall.answer}</b> ({t(L('you', 'sen'))}: {res.recall?.given})</div>
          <table className="t tr-orders small"><tbody>{round.orders.map((o, i) => <tr key={i}><td>{i + 1}</td><td>{o.side === 'buy' ? t(L('Buy', 'Al')) : t(L('Sell', 'Sat'))}</td><td className="num mono">{o.qty}</td><td className="num mono">{o.price.toFixed(2)}</td></tr>)}</tbody></table>
          <button className="btn primary" onClick={next} autoFocus>{k + 1 >= ROUNDS ? t(L('See results', 'Sonucu gör')) : t(L('Next round', 'Sonraki tur'))} →</button>
        </div>
      ) : (
        <form className="col gap-s" onSubmit={(e) => { e.preventDefault(); answer(); }}>
          <div className="small muted">{phase === 'calc' ? t(L('1 · Calculation (the orders are hidden)', '1 · Hesap (emirler gizli)')) : t(L('2 · Recall', '2 · Hatırlama'))}</div>
          <b>{t(q)}</b>
          <input className="input big mono" inputMode="decimal" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} aria-label={t(q)} />
          <button className="btn primary" disabled={!typed.trim()}>{t(L('Check', 'Kontrol et'))}</button>
        </form>
      )}
    </div>
  );
}
