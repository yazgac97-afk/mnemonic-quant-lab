/** Live product match: quote (Reds goals × Blues goals) period by period, plus one-shot side bets. */
import { useRef, useState } from 'react';
import { L, Lf, UI, useT } from '../../../i18n';
import { SimBanner, Stat } from '../../components/kit';
import { createMatch, matchFair, matchMaxSpread, matchRound, MATCH_LEVELS, PRIOR, propOffer, propProb, rateBelief, scoreAt, settleMatch, type MatchState } from '../../../engines/floor/match';
import { fmt, LevelPicker, NextLevelNote, num, NumField, saveFloor, useFloorLevel } from './common';

const ID = 'match';

export function LiveProduct({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel(ID, MATCH_LEVELS.length);
  const [s, setS] = useState<MatchState | null>(null);
  const [bid, setBid] = useState(''), [ask, setAsk] = useState(''), [stake, setStake] = useState('');
  const [showFair, setShowFair] = useState(false);
  const saved = useRef(false), t0 = useRef(Date.now());
  const start = (lv = level) => { setLevel(lv); setS(createMatch(lv)); setBid(''); setAsk(''); setStake(''); saved.current = false; t0.current = Date.now(); };

  if (!s) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('Live product match', 'Canlı çarpım maçı'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={MATCH_LEVELS.length} notes={MATCH_LEVELS.map((x) => x.note)} onPick={setLevel} />
        <div className="row"><button className="btn primary" onClick={() => start()}>{t(L('Kick off', 'Başlama vuruşu'))}</button></div>
      </div>
    );
  }

  const sc = scoreAt(s, s.period);
  const board = (
    <table className="t data small">
      <thead><tr><th></th>{s.goals[0].map((_, k) => <th key={k}>{k + 1}</th>)}<th>{t(L('Goals', 'Gol'))}</th></tr></thead>
      <tbody>{([0, 1] as const).map((tm) => (
        <tr key={tm}><td>{t(s.teamNames[tm])}</td>{s.goals[tm].map((g, k) => <td key={k} className="mono">{k < s.period || s.done ? g : '–'}</td>)}<td className="mono">{s.done ? scoreAt(s, s.cfg.periods)[tm] : sc[tm]}</td></tr>
      ))}</tbody>
    </table>
  );

  if (s.done) {
    const r = settleMatch(s);
    const next = r.edge > 0 && r.midErr <= 0.5 ? Math.min(MATCH_LEVELS.length, s.cfg.level + 1) : r.edge < 0 && r.midErr > 1 ? Math.max(1, s.cfg.level - 1) : s.cfg.level;
    if (!saved.current) {
      saved.current = true;
      saveFloor(ID, { level: s.cfg.level, startedAt: t0.current, score: r.pnl, items: s.logs.map((l) => ({ prompt: `P${l.period}`, answer: l.fair.mean.toFixed(2), given: `${l.bid}/${l.ask}`, correct: l.bid <= l.fair.mean && l.fair.mean <= l.ask, ms: 0, category: 'match', difficulty: s.cfg.level })), extra: { pnl: +r.pnl.toFixed(2), mm: +r.mmPnl.toFixed(2), bets: +r.betPnl.toFixed(2), edge: +r.edge.toFixed(2), betEdge: +r.betEdge.toFixed(2), product: r.product } });
    }
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb"><h2>{t(L('Full time', 'Maç sonu'))}</h2><div className="row"><SimBanner /><button className="btn ghost" onClick={() => setS(null)}>{t(UI.back)}</button></div></div>
          {board}
          <div className="grid g4 mt">
            <Stat k={t(L('Product (settlement)', 'Çarpım (uzlaşma)'))} v={r.product} />
            <Stat k={t(L('Market-making P&L', 'Piyasa yapıcılık K/Z'))} v={fmt(r.mmPnl)} tone={r.mmPnl >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Side-bet P&L', 'Yan bahis K/Z'))} v={fmt(r.betPnl)} tone={r.betPnl >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Edge (market + bets)', 'Avantaj (piyasa + bahis)'))} v={`${fmt(r.edge)} + ${fmt(r.betEdge)}`} tone={r.edge + r.betEdge >= 0 ? 'green' : 'red'} />
          </div>
          {s.cfg.rates !== 'equal' && <div className="small mt">{t(Lf('True scoring rates: Reds {0}, Blues {1} goals per period.', 'Gerçek gol oranları: Kırmızılar {0}, Maviler {1} gol/dönem.', s.lam[0].toFixed(2), s.lam[1].toFixed(2)))}</div>}
          <div className="mt"><NextLevelNote from={s.cfg.level} to={next} onGo={() => start(next)} /></div>
        </div>
        <div className="panel small">
          <table className="t data"><thead><tr><th>{t(L('Before period', 'Dönem öncesi'))}</th><th>{t(L('Fair', 'Adil'))}</th><th>{t(L('Your quote', 'Kotanız'))}</th><th>{t(L('Trade', 'İşlem'))}</th></tr></thead>
            <tbody>{s.logs.map((l, k) => <tr key={k}><td>{l.period + 1}</td><td className="mono">{l.fair.mean.toFixed(2)} ± {l.fair.sd.toFixed(2)}</td><td className="mono">{l.bid} / {l.ask}</td><td>{l.trade ? `${l.trade > 0 ? t(L('bought', 'aldınız')) : t(L('sold', 'sattınız'))} ${Math.abs(l.trade)} @ ${l.price}${l.informed ? ` (${t(L('informed', 'bilgili'))})` : ''}` : '—'}</td></tr>)}</tbody></table>
          {s.bets.length > 0 && (
            <table className="t data mt"><thead><tr><th>{t(L('Side bet', 'Yan bahis'))}</th><th>p</th><th>{t(L('Odds', 'Oran'))}</th><th>{t(L('Edge per unit', 'Birim avantaj'))}</th><th>{t(L('Result', 'Sonuç'))}</th></tr></thead>
              <tbody>{s.bets.map((b, k) => <tr key={k}><td>{t(b.prop.text)}</td><td className="mono">{b.p.toFixed(3)}</td><td className="mono">{b.prop.odds} : 1</td><td className="mono">{(b.p * (b.prop.odds + 1) - 1).toFixed(3)}</td><td className={`mono ${b.payoff >= 0 ? 'green' : 'red'}`}>{fmt(b.payoff)}</td></tr>)}</tbody></table>
          )}
        </div>
      </div>
    );
  }

  const ms = matchMaxSpread(s);
  const b = num(bid), a = num(ask), st = Math.min(100, Math.max(0, num(stake) || 0));
  const err = !Number.isFinite(b) || !Number.isFinite(a) ? L('Enter a bid and an ask.', 'Alış ve satış girin.') : b >= a ? L('The bid must be below the ask.', 'Alış satıştan düşük olmalı.') : a - b > ms ? Lf('Spread at most {0}.', 'Spread en fazla {0}.', ms) : null;
  const fair = matchFair(s, s.period);
  const prop = propOffer(s);
  const rateLine = s.cfg.rates === 'unknown'
    ? t(Lf('Rates unknown: each team’s goals per period were drawn around 1 (Gamma prior, shape {0}, rate {1}).', 'Oranlar bilinmiyor: her takımın dönem başına golü 1 civarından çekildi (Gamma önsel, şekil {0}, oran {1}).', PRIOR.a, PRIOR.b))
    : t(Lf('Average goals per period: Reds {0}, Blues {1} (Poisson).', 'Dönem başına ortalama gol: Kırmızılar {0}, Maviler {1} (Poisson).', s.lam[0], s.lam[1]));
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between mb"><h2>{t(L('Live product match', 'Canlı çarpım maçı'))} · {t(L('level', 'seviye'))} {s.cfg.level}</h2><div className="row"><SimBanner /><button className="btn ghost sm" onClick={() => setS(null)}>{t(L('Quit', 'Çık'))}</button></div></div>
        <p className="small">{t(Lf('{0} periods. The market settles on Reds’ goals × Blues’ goals. Quote before every period; you may also take the side bet on the next period.', '{0} dönem. Piyasa Kırmızıların golleri × Mavilerin golleri üzerinden uzlaşır. Her dönemden önce kote edin; sonraki dönem için yan bahsi de alabilirsiniz.', s.cfg.periods))} {rateLine}</p>
        {board}
        <div className="grid g4 mt">
          <Stat k={t(L('Period', 'Dönem'))} v={`${s.period + 1}/${s.cfg.periods}`} />
          <Stat k={t(L('Position', 'Pozisyon'))} v={s.pos} d={`±${s.cfg.limit}`} />
          <Stat k={t(L('Cash', 'Nakit'))} v={fmt(s.cash)} />
          <Stat k={t(L('Max spread', 'Maks. spread'))} v={ms} />
        </div>
        <label className="row small mt"><input type="checkbox" checked={showFair} onChange={() => setShowFair(!showFair)} />{t(L('Show fair value (training wheels)', 'Adil değeri göster (yardımcı tekerlek)'))}</label>
        {showFair && <div className="small mono">{t(L('Fair', 'Adil'))} {fair.mean.toFixed(2)} ± {fair.sd.toFixed(2)}{s.cfg.rates === 'unknown' ? ` · ${t(L('rate estimates', 'oran tahminleri'))} ${([0, 1] as const).map((tm) => { const r = rateBelief(s, s.period, tm); return (r.a / r.b).toFixed(2); }).join(' / ')} · p(${t(L('side bet', 'yan bahis'))}) ${propProb(s, s.period, prop).toFixed(3)}` : ` · p(${t(L('side bet', 'yan bahis'))}) ${propProb(s, s.period, prop).toFixed(3)}`}</div>}
      </div>
      <form className="panel col" onSubmit={(e) => { e.preventDefault(); if (!err) { setS(matchRound(s, b, a, st)); setStake(''); } }}>
        <h3>{t(L('Your market on the product', 'Çarpıma piyasanız'))}</h3>
        <div className="row wrap">
          <NumField label={t(L('Bid', 'Alış'))} value={bid} onChange={setBid} />
          <NumField label={t(L('Ask', 'Satış'))} value={ask} onChange={setAsk} />
        </div>
        <h3>{t(L('Side bet (optional)', 'Yan bahis (isteğe bağlı)'))}</h3>
        <div className="row wrap">
          <span className="tag">{t(prop.text)} · {prop.odds} : 1</span>
          <NumField label={t(L('Stake (0 = no bet, max 100)', 'Bahis (0 = yok, en fazla 100)'))} value={stake} onChange={setStake} />
        </div>
        <div className="row"><button className="btn primary" type="submit" disabled={!!err}>{t(L('Play the period', 'Dönemi oyna'))}</button>{err && (bid || ask) && <span className="small amber">{t(err)}</span>}</div>
        {s.logs.length > 0 && (() => { const l = s.logs[s.logs.length - 1]; const bt = s.bets.find((x) => x.period === l.period); return <div className="small muted">{t(L('Last period', 'Son dönem'))}: {t(L('fair', 'adil'))} {l.fair.mean.toFixed(2)}, {t(L('you', 'siz'))} {l.bid}/{l.ask} → {l.trade ? `${l.trade > 0 ? t(L('bought', 'aldınız')) : t(L('sold', 'sattınız'))} ${Math.abs(l.trade)} @ ${l.price}` : t(L('no trade', 'işlem yok'))}{bt ? ` · ${t(L('side bet', 'yan bahis'))} ${fmt(bt.payoff)} (p = ${bt.p.toFixed(3)})` : ''}</div>; })()}
      </form>
    </div>
  );
}
