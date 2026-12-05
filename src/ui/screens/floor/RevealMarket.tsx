/** Hidden-information market (cards sum / dice product / dice + cards): maker, taker or mixed. */
import { useRef, useState } from 'react';
import { L, UI, useT } from '../../../i18n';
import { SimBanner, Seg, Stat } from '../../components/kit';
import { coachRound, createReveal, makerRound, nextRevealLevel, REVEAL_LEVELS, settleReveal, sideOf, takerOffer, takerRound, validateQuote, type RevealState, type SideMode } from '../../../engines/floor/reveal';
import { fmt, LevelPicker, NextLevelNote, num, NumField, saveFloor, useFloorLevel } from './common';

const ID = 'reveal';

export function RevealMarket({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel(ID, REVEAL_LEVELS.length);
  const [mode, setMode] = useState<SideMode>('mixed');
  const [s, setS] = useState<RevealState | null>(null);
  const [bid, setBid] = useState(''), [ask, setAsk] = useState(''), [size, setSize] = useState(1);
  const [showFair, setShowFair] = useState(false);
  const saved = useRef(false);
  const t0 = useRef(Date.now());

  const start = (lv = level) => { saved.current = false; t0.current = Date.now(); setS(createReveal(lv, mode)); setBid(''); setAsk(''); setSize(1); };

  if (!s) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('Hidden-information market', 'Gizli bilgi piyasası'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={REVEAL_LEVELS.length} notes={REVEAL_LEVELS.map((x) => x.note)} onPick={setLevel} />
        <div className="row wrap">
          <Seg value={mode} onChange={setMode} options={[{ v: 'mixed', label: t(L('Mixed (alternate)', 'Karışık (sırayla)')) }, { v: 'maker', label: t(L('Market maker', 'Piyasa yapıcı')) }, { v: 'taker', label: t(L('Market taker', 'Piyasa alıcısı')) }]} />
          <button className="btn primary" onClick={() => start()}>{t(L('Start', 'Başla'))}</button>
        </div>
      </div>
    );
  }

  const n = s.sc.items.length;
  const side = s.done ? null : sideOf(s);
  const fair = s.done ? null : s.sc.stats(s.k);
  const offer = side === 'taker' ? takerOffer(s) : null;
  const last = s.logs[s.logs.length - 1];
  const b = num(bid), a = num(ask);
  const err = side === 'maker' ? validateQuote(s, b, a) : null;

  const afterRound = (ns: RevealState) => {
    setS(ns);
    if (ns.done && !saved.current) {
      saved.current = true;
      const r = settleReveal(ns);
      saveFloor(ID, {
        level: ns.level, mode: `${mode}:L${ns.level}`, startedAt: t0.current, score: r.pnl,
        items: ns.logs.map((l) => ({ prompt: `R${l.k + 1} ${l.side}`, answer: l.fair.mean.toFixed(2), given: l.quote ? `${l.quote.bid}/${l.quote.ask}` : l.trade ? `${l.trade > 0 ? 'buy' : 'sell'} ${Math.abs(l.trade)}@${l.price}` : 'pass', correct: l.side === 'maker' ? !!l.quote && l.quote.bid <= l.fair.mean && l.fair.mean <= l.quote.ask : l.edge >= l.bestEdge - 1e-9, ms: 0, category: ns.sc.id, difficulty: ns.level })),
        extra: { pnl: r.pnl, edge: r.edge, midErr: +r.meanMidErr.toFixed(3), capture: +r.takerCapture.toFixed(3), settle: ns.sc.settle },
      });
    }
  };

  if (s.done) {
    const r = settleReveal(s);
    const next = nextRevealLevel(s.level, r);
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb"><h2>{t(L('Settlement', 'Uzlaşma'))} — {t(s.sc.title)}</h2><div className="row"><SimBanner /><button className="btn ghost" onClick={() => setS(null)}>{t(UI.back)}</button></div></div>
          <div className="row wrap gap-s mb">{s.sc.items.map((it, i) => <span key={i} className="tag mono">{it.label}</span>)}</div>
          <div className="grid g4">
            <Stat k={t(L('Settlement value', 'Uzlaşma değeri'))} v={s.sc.settle} />
            <Stat k={t(L('Final P&L', 'Nihai K/Z'))} v={fmt(r.pnl)} tone={r.pnl >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Edge (skill)', 'Avantaj (beceri)'))} v={fmt(r.edge)} d={t(L('expected value of your trades when made', 'işlemlerinizin yapıldığı andaki beklenen değeri'))} tone={r.edge >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Luck', 'Şans'))} v={fmt(r.luck)} d={t(L('P&L − edge', 'K/Z − avantaj'))} />
            {s.logs.some((l) => l.side === 'maker') && <Stat k={t(L('Mid error', 'Orta hatası'))} v={`${r.meanMidErr.toFixed(2)} σ`} />}
            {s.logs.some((l) => l.side === 'maker') && <Stat k={t(L('Fair value inside your quote', 'Adil değer kotanızın içinde'))} v={`${Math.round(r.quotesCovering * 100)}%`} />}
            {s.logs.some((l) => l.side === 'taker') && <Stat k={t(L('Taker edge captured', 'Yakalanan alıcı avantajı'))} v={`${Math.round(r.takerCapture * 100)}%`} />}
            <Stat k={t(L('Max position', 'Maks. pozisyon'))} v={r.maxAbsPos} d={`${t(L('limit', 'limit'))} ${s.cfg.limit}`} />
          </div>
          <div className="mt"><NextLevelNote from={s.level} to={next} onGo={() => { setLevel(next); start(next); }} /></div>
        </div>
        <div className="panel">
          <h3>{t(L('Round by round', 'Tur tur'))}</h3>
          <ol className="col gap-s small">{s.logs.map((l, i) => <li key={i}>{t(coachRound(l))}</li>)}</ol>
        </div>
      </div>
    );
  }

  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between mb">
          <h2>{t(s.sc.title)} · {t(L('level', 'seviye'))} {s.level}</h2>
          <div className="row"><SimBanner /><button className="btn ghost sm" onClick={() => setS(null)}>{t(L('Quit', 'Çık'))}</button></div>
        </div>
        <p className="small">{t(s.sc.rule)}</p>
        <div className="row wrap gap-s mt">
          {s.sc.items.map((it, i) => <span key={i} className={`tag mono ${i < s.k ? '' : 'faint'}`} style={{ minWidth: 46, textAlign: 'center' }}>{i < s.k ? it.label : '?'}</span>)}
        </div>
        <div className="grid g4 mt">
          <Stat k={t(L('Round', 'Tur'))} v={`${s.k + 1}/${n}`} />
          <Stat k={t(L('Position', 'Pozisyon'))} v={s.pos} d={`${t(L('limit', 'limit'))} ±${s.cfg.limit}`} />
          <Stat k={t(L('Cash', 'Nakit'))} v={fmt(s.cash)} />
          <Stat k={t(L('Max spread', 'Maks. spread'))} v={s.maxSpread} />
        </div>
        <label className="row small mt"><input type="checkbox" checked={showFair} onChange={() => setShowFair(!showFair)} />{t(L('Show fair value (training wheels)', 'Adil değeri göster (yardımcı tekerlek)'))}</label>
        {showFair && fair && <div className="small mono">{t(L('Fair', 'Adil'))} {fair.mean.toFixed(2)} ± {fair.sd.toFixed(2)}</div>}
      </div>
      <div className="panel">
        {side === 'maker' && (
          <form className="col" onSubmit={(e) => { e.preventDefault(); if (!err) { afterRound(makerRound(s, b, a)); } }}>
            <h3>{t(L('Make a market', 'Piyasa yapın'))}</h3>
            <div className="row wrap">
              <NumField label={t(L('Bid (you buy)', 'Alış (siz alırsınız)'))} value={bid} onChange={setBid} />
              <NumField label={t(L('Ask (you sell)', 'Satış (siz satarsınız)'))} value={ask} onChange={setAsk} />
              <button className="btn primary" type="submit" disabled={!!err}>{t(L('Quote', 'Kote et'))}</button>
            </div>
            {err && (bid || ask) && <div className="small amber">{t(err)}</div>}
          </form>
        )}
        {side === 'taker' && offer && (
          <div className="col">
            <h3>{t(L('The counterparty shows a market', 'Karşı taraf piyasa gösteriyor'))}</h3>
            <div className="row wrap"><span className="tag mono" style={{ fontSize: '1.2em' }}>{offer.bid} / {offer.ask}</span></div>
            <div className="row wrap">
              <label className="row small">{t(L('Size', 'Miktar'))} <input className="input mono" style={{ width: 70 }} type="number" min={1} max={s.cfg.maxSize} value={size} onChange={(e) => setSize(Math.max(1, Math.min(s.cfg.maxSize, +e.target.value || 1)))} /></label>
              <button className="btn primary" onClick={() => afterRound(takerRound(s, 'buy', size))}>{t(L('Buy at', 'Al'))} {offer.ask}</button>
              <button className="btn primary" onClick={() => afterRound(takerRound(s, 'sell', size))}>{t(L('Sell at', 'Sat'))} {offer.bid}</button>
              <button className="btn ghost" onClick={() => afterRound(takerRound(s, 'pass', 0))}>{t(L('Pass', 'Pas'))}</button>
            </div>
          </div>
        )}
        {last && <div className="small muted mt" role="status">{t(L('Last round', 'Son tur'))}: {t(coachRound(last))}</div>}
      </div>
    </div>
  );
}
