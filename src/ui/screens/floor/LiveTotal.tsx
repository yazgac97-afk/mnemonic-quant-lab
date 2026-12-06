/** Live total market on a simulated basketball-style game. */
import { useRef, useState } from 'react';
import { L, Lf, UI, useT } from '../../../i18n';
import { SimBanner, Stat } from '../../components/kit';
import { createLive, LIVE_LEVELS, liveFair, liveMaxSpread, liveRound, posterior, PRIOR_MEAN, PRIOR_SD, scoreAfter, settleLive, type LiveState } from '../../../engines/floor/live';
import { fmt, LevelPicker, NextLevelNote, num, NumField, saveFloor, useFloorLevel } from './common';

const ID = 'live';
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function LiveTotal({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel(ID, LIVE_LEVELS.length);
  const [s, setS] = useState<LiveState | null>(null);
  const [bid, setBid] = useState(''), [ask, setAsk] = useState('');
  const [showFair, setShowFair] = useState(false);
  const saved = useRef(false), t0 = useRef(Date.now());
  const start = (lv = level) => { setLevel(lv); setS(createLive(lv)); setBid(''); setAsk(''); saved.current = false; t0.current = Date.now(); };

  if (!s) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('Live total market', 'Canlı toplam piyasası'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={LIVE_LEVELS.length} notes={LIVE_LEVELS.map((x) => x.note)} onPick={setLevel} />
        <div className="row"><button className="btn primary" onClick={() => start()}>{t(L('Tip off', 'Başlama atışı'))}</button></div>
      </div>
    );
  }

  const ms = liveMaxSpread(s);
  const score = scoreAfter(s, s.q);
  const quarterTable = (
    <table className="t data small">
      <thead><tr><th></th>{[1, 2, 3, 4].map((q) => <th key={q}>Q{q}</th>)}<th>{t(L('Total', 'Toplam'))}</th></tr></thead>
      <tbody>
        {(['home', 'away'] as const).map((side) => (
          <tr key={side}><td>{side === 'home' ? t(L('Home', 'Ev sahibi')) : t(L('Away', 'Deplasman'))}</td>
            {s.quarters.map((q, k) => <td key={k} className="mono">{k < s.q || s.done ? sum(q[side]) : '–'}</td>)}
            <td className="mono">{s.done ? sum(s.quarters.map((q) => sum(q[side]))) : score[side]}</td></tr>
        ))}
      </tbody>
    </table>
  );

  if (s.done) {
    const r = settleLive(s);
    const next = r.edge > 0 && r.midErr <= 0.5 ? Math.min(LIVE_LEVELS.length, s.cfg.level + 1) : r.edge < 0 && r.midErr > 1 ? Math.max(1, s.cfg.level - 1) : s.cfg.level;
    if (!saved.current) {
      saved.current = true;
      saveFloor(ID, { level: s.cfg.level, startedAt: t0.current, score: r.pnl, items: s.logs.map((l) => ({ prompt: `Q${l.q}`, answer: l.fair.mean.toFixed(1), given: `${l.bid}/${l.ask}`, correct: l.bid <= l.fair.mean && l.fair.mean <= l.ask, ms: 0, category: 'live', difficulty: s.cfg.level })), extra: { pnl: r.pnl, edge: +r.edge.toFixed(2), midErr: +r.midErr.toFixed(3), total: r.total } });
    }
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb"><h2>{t(L('Final whistle', 'Maç sonu'))}</h2><div className="row"><SimBanner /><button className="btn ghost" onClick={() => setS(null)}>{t(UI.back)}</button></div></div>
          {quarterTable}
          <div className="grid g4 mt">
            <Stat k={t(L('Final total', 'Nihai toplam'))} v={r.total} />
            <Stat k={t(L('Final P&L', 'Nihai K/Z'))} v={fmt(r.pnl)} tone={r.pnl >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Edge (skill)', 'Avantaj (beceri)'))} v={fmt(r.edge)} tone={r.edge >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Mid error', 'Orta hatası'))} v={`${r.midErr.toFixed(2)} σ`} />
          </div>
          {!s.cfg.knownRate && <div className="small mt">{t(Lf('True scoring rates: home {0}, away {1} points per possession.', 'Gerçek skor oranları: ev {0}, deplasman {1} sayı/hücum.', s.mu[0].toFixed(3), s.mu[1].toFixed(3)))}</div>}
          <div className="mt"><NextLevelNote from={s.cfg.level} to={next} onGo={() => start(next)} /></div>
        </div>
        <div className="panel small">
          <table className="t data"><thead><tr><th>{t(L('Market', 'Piyasa'))}</th><th>{t(L('Fair', 'Adil'))}</th><th>{t(L('Your quote', 'Kotanız'))}</th><th>{t(L('Trade', 'İşlem'))}</th></tr></thead>
            <tbody>{s.logs.map((l, k) => <tr key={k}><td>{l.q === 0 ? t(L('pre-game', 'maç öncesi')) : t(Lf('after Q{0}', '{0}. çeyrek sonrası', l.q))}</td><td className="mono">{l.fair.mean.toFixed(1)} ± {l.fair.sd.toFixed(1)}</td><td className="mono">{l.bid} / {l.ask}</td><td>{l.trade ? `${l.trade > 0 ? t(L('bought', 'aldınız')) : t(L('sold', 'sattınız'))} ${Math.abs(l.trade)} @ ${l.price}${l.informed ? ` (${t(L('informed', 'bilgili'))})` : ''}` : '—'}</td></tr>)}</tbody></table>
        </div>
      </div>
    );
  }

  const b = num(bid), a = num(ask);
  const err = !Number.isFinite(b) || !Number.isFinite(a) ? L('Enter a bid and an ask.', 'Alış ve satış girin.') : b >= a ? L('The bid must be below the ask.', 'Alış satıştan düşük olmalı.') : a - b > ms ? Lf('Spread at most {0}.', 'Spread en fazla {0}.', ms) : null;
  const fair = liveFair(s, s.q);
  const doneP = s.q * s.cfg.possPerQ;
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between mb"><h2>{t(L('Live total', 'Canlı toplam'))} · {t(L('level', 'seviye'))} {s.cfg.level}</h2><div className="row"><SimBanner /><button className="btn ghost sm" onClick={() => setS(null)}>{t(L('Quit', 'Çık'))}</button></div></div>
        <p className="small">{t(Lf('Four quarters; each team has {0} possessions per quarter. A possession scores 0, 2 or 3 points (3 points with probability 0.12). The market settles on the FINAL combined score. You quote before the game and after quarters 1–3.', 'Dört çeyrek; her takımın çeyrek başına {0} hücumu var. Bir hücum 0, 2 veya 3 sayı getirir (3 sayı olasılığı 0.12). Piyasa maç sonu TOPLAM skordan uzlaşır. Maç öncesi ve 1–3. çeyreklerden sonra kote edersiniz.', s.cfg.possPerQ))}</p>
        <p className="small">{s.cfg.knownRate ? t(Lf('Both teams score {0} points per possession on average.', 'İki takım da hücum başına ortalama {0} sayı atar.', PRIOR_MEAN)) : t(Lf('Each team’s rate is unknown: drawn around {0} points per possession (sd {1}). Learn it from the score.', 'Her takımın oranı bilinmiyor: hücum başına {0} sayı civarından (sd {1}) çekildi. Skordan öğrenin.', PRIOR_MEAN, PRIOR_SD))}</p>
        {quarterTable}
        <div className="grid g4 mt">
          <Stat k={t(L('Market', 'Piyasa'))} v={s.q === 0 ? t(L('pre-game', 'maç öncesi')) : t(Lf('after Q{0}', '{0}. çeyrek sonrası', s.q))} />
          <Stat k={t(L('Position', 'Pozisyon'))} v={s.pos} d={`±${s.cfg.limit}`} />
          <Stat k={t(L('Cash', 'Nakit'))} v={fmt(s.cash)} />
          <Stat k={t(L('Max spread', 'Maks. spread'))} v={ms} />
        </div>
        <label className="row small mt"><input type="checkbox" checked={showFair} onChange={() => setShowFair(!showFair)} />{t(L('Show fair value (training wheels)', 'Adil değeri göster (yardımcı tekerlek)'))}</label>
        {showFair && <div className="small mono">{t(L('Fair', 'Adil'))} {fair.mean.toFixed(1)} ± {fair.sd.toFixed(1)}{!s.cfg.knownRate && s.q > 0 ? ` · ${t(L('posterior rates', 'sonsal oranlar'))} ${posterior(doneP, score.home).mean.toFixed(3)} / ${posterior(doneP, score.away).mean.toFixed(3)}` : ''}</div>}
      </div>
      <form className="panel row wrap" onSubmit={(e) => { e.preventDefault(); if (!err) { const ns = liveRound(s, b, a); setS(ns); } }}>
        <NumField label={t(L('Bid', 'Alış'))} value={bid} onChange={setBid} />
        <NumField label={t(L('Ask', 'Satış'))} value={ask} onChange={setAsk} />
        <button className="btn primary" type="submit" disabled={!!err}>{t(L('Quote', 'Kote et'))}</button>
        {err && (bid || ask) && <span className="small amber">{t(err)}</span>}
        {s.logs.length > 0 && (() => { const l = s.logs[s.logs.length - 1]; return <div className="small muted" style={{ width: '100%' }}>{t(L('Last market', 'Son piyasa'))}: {t(L('fair', 'adil'))} {l.fair.mean.toFixed(1)}, {t(L('you', 'siz'))} {l.bid}/{l.ask} → {l.trade ? `${l.trade > 0 ? t(L('bought', 'aldınız')) : t(L('sold', 'sattınız'))} ${Math.abs(l.trade)} @ ${l.price}` : t(L('no trade', 'işlem yok'))}</div>; })()}
      </form>
    </div>
  );
}
