/** Card table against bots: read the bots' cards from their quotes, trade on the total of all cards. */
import { useRef, useState } from 'react';
import { L, Lf, UI, useT } from '../../../i18n';
import { SimBanner, Stat } from '../../components/kit';
import { cardLabel } from '../../../engines/floor/reveal';
import { botQuote, createTable, impliedCard, nextTableLevel, playRound, revealedRanks, settleTable, TABLE_LEVELS, yourEV, type TableState, type TakeAction } from '../../../engines/floor/table';
import { fmt, LevelPicker, NextLevelNote, num, NumField, saveFloor, useFloorLevel } from './common';

const ID = 'table';

export function CardTable({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel(ID, TABLE_LEVELS.length);
  const [s, setS] = useState<TableState | null>(null);
  const [takes, setTakes] = useState<Record<number, 'buy' | 'sell' | undefined>>({});
  const [bid, setBid] = useState(''), [ask, setAsk] = useState('');
  const [helper, setHelper] = useState(false);
  const saved = useRef(false);
  const t0 = useRef(Date.now());
  const start = (lv = level) => { saved.current = false; t0.current = Date.now(); setS(createTable(lv)); setTakes({}); setBid(''); setAsk(''); };

  if (!s) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('Card table vs bots', 'Botlara karşı kart masası'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={TABLE_LEVELS.length} notes={TABLE_LEVELS.map((x) => x.note)} onPick={setLevel} />
        <div className="row"><button className="btn primary" onClick={() => start()}>{t(L('Deal', 'Dağıt'))}</button></div>
      </div>
    );
  }

  if (s.done) {
    const r = settleTable(s);
    const next = nextTableLevel(s.cfg.level, r);
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb"><h2>{t(L('Settlement', 'Uzlaşma'))}</h2><div className="row"><SimBanner /><button className="btn ghost" onClick={() => setS(null)}>{t(UI.back)}</button></div></div>
          <div className="row wrap gap-s mb">
            <span className="tag">{t(L('You', 'Siz'))}: {cardLabel(s.you)}</span>
            {s.bots.map((b) => <span key={b.name} className="tag">{b.name}: {cardLabel(b.card)}</span>)}
            {s.community.map((c, i) => <span key={i} className="tag faint">{cardLabel(c)}</span>)}
          </div>
          <div className="grid g4">
            <Stat k={t(L('Total (settlement)', 'Toplam (uzlaşma)'))} v={s.settle} />
            <Stat k={t(L('Final P&L', 'Nihai K/Z'))} v={fmt(r.pnl)} tone={r.pnl >= 0 ? 'green' : 'red'} />
            <Stat k={t(L('Edge vs full information', 'Tam bilgiye göre avantaj'))} v={fmt(r.tradeEdge)} tone={r.tradeEdge >= 0 ? 'green' : 'red'} d={t(L('trades valued at the expectation with every card known', 'tüm kartlar bilinseydi beklenen değerden'))} />
            <Stat k={t(L('Your quote vs full information', 'Kotanız ve tam bilgi'))} v={r.quoteErr ? r.quoteErr.toFixed(2) : '—'} d={t(L('mean distance of your mid', 'ortanızın ortalama uzaklığı'))} />
          </div>
          <div className="mt"><NextLevelNote from={s.cfg.level} to={next} onGo={() => { setLevel(next); start(next); }} /></div>
        </div>
        <div className="panel small">
          <h3>{t(L('Trades', 'İşlemler'))}</h3>
          {s.trades.length === 0 ? <div className="muted">{t(L('No trades.', 'İşlem yok.'))}</div> : (
            <table className="t data"><thead><tr><th>{t(L('Round', 'Tur'))}</th><th>{t(L('With', 'Karşı taraf'))}</th><th>{t(L('You', 'Siz'))}</th><th>{t(L('Price', 'Fiyat'))}</th><th>{t(L('Full-info value', 'Tam bilgi değeri'))}</th></tr></thead>
              <tbody>{s.trades.map((tr, i) => <tr key={i}><td>{tr.round + 1}</td><td>{tr.with}{tr.by === 'bot' ? ` (${t(L('hit your quote', 'kotanıza geldi'))})` : ''}</td><td>{tr.size > 0 ? t(L('bought', 'aldınız')) : t(L('sold', 'sattınız'))}</td><td className="mono">{tr.price}</td><td className="mono">{s.evs[tr.round].toFixed(2)}</td></tr>)}</tbody></table>
          )}
        </div>
      </div>
    );
  }

  const R = revealedRanks(s);
  const b = num(bid), a = num(ask);
  const quoteOk = !(bid || ask) || (Number.isFinite(b) && Number.isFinite(a) && b < a);
  const submit = () => {
    const tk: TakeAction[] = Object.entries(takes).filter(([, v]) => v).map(([k, v]) => ({ bot: +k, side: v! }));
    const ns = playRound(s, tk, bid && ask && quoteOk ? { bid: b, ask: a } : null);
    setS(ns); setTakes({});
    if (ns.done && !saved.current) {
      saved.current = true;
      const r = settleTable(ns);
      saveFloor(ID, { level: ns.cfg.level, startedAt: t0.current, score: r.pnl, items: ns.trades.map((tr) => ({ prompt: `R${tr.round + 1} ${tr.with}`, answer: ns.evs[tr.round].toFixed(2), given: `${tr.size > 0 ? 'buy' : 'sell'}@${tr.price}`, correct: (ns.evs[tr.round] - tr.price) * tr.size > 0, ms: 0, category: 'table', difficulty: ns.cfg.level })), extra: { pnl: r.pnl, edge: r.tradeEdge, quoteErr: +r.quoteErr.toFixed(2), settle: ns.settle } });
    }
  };

  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between mb"><h2>{t(L('Card table', 'Kart masası'))} · {t(L('level', 'seviye'))} {s.cfg.level}</h2><div className="row"><SimBanner /><button className="btn ghost sm" onClick={() => setS(null)}>{t(L('Quit', 'Çık'))}</button></div></div>
        <p className="small">{t(Lf('You and {0} bots each hold one private card (A = 1 … K = 13); {1} community cards are turned over one per round. The market settles on the sum of ALL {2} cards. Bots quote around their own expectation — their quotes tell you about their cards.', 'Siz ve {0} bot birer kapalı kart tutuyorsunuz (A = 1 … K = 13); {1} ortak kart her tur bir tane açılır. Piyasa {2} kartın TAMAMININ toplamından uzlaşır. Botlar kendi beklentileri etrafında kote eder — kotaları kartlarını ele verir.', s.cfg.bots, s.cfg.community, 1 + s.cfg.bots + s.cfg.community))}</p>
        <div className="row wrap gap-s">
          <span className="tag" style={{ fontSize: '1.15em' }}>{t(L('Your card', 'Kartınız'))}: <strong>{cardLabel(s.you)}</strong></span>
          {s.community.map((c, i) => <span key={i} className={`tag mono ${i < s.round ? '' : 'faint'}`}>{i < s.round ? cardLabel(c) : '?'}</span>)}
        </div>
        <div className="grid g4 mt">
          <Stat k={t(L('Round', 'Tur'))} v={`${s.round + 1}/${s.cfg.community + 1}`} />
          <Stat k={t(L('Position', 'Pozisyon'))} v={s.pos} d={`±${s.cfg.limit}`} />
          <Stat k={t(L('Cash', 'Nakit'))} v={fmt(s.cash)} />
          <Stat k={t(L('Your own expectation', 'Kendi beklentiniz'))} v={yourEV(s).toFixed(2)} d={t(L('your card + revealed only', 'yalnız kartınız + açılanlar'))} />
        </div>
        <label className="row small mt"><input type="checkbox" checked={helper} onChange={() => setHelper(!helper)} />{t(L('Show the card each quote implies (training wheels)', 'Her kotanın ima ettiği kartı göster (yardımcı tekerlek)'))}</label>
      </div>
      <div className="panel">
        <h3>{t(L('Bot markets — take any (1 lot each)', 'Bot piyasaları — istediğinizi alın/satın (her biri 1 lot)'))}</h3>
        <table className="t data">
          <thead><tr><th>Bot</th><th>{t(L('Bid', 'Alış'))}</th><th>{t(L('Ask', 'Satış'))}</th>{helper && <th>{t(L('Implied card', 'İma edilen kart'))}</th>}<th></th></tr></thead>
          <tbody>
            {s.bots.map((bt, i) => {
              const q = botQuote(s, bt);
              return (
                <tr key={bt.name}>
                  <td>{bt.name}</td><td className="mono">{q.bid}</td><td className="mono">{q.ask}</td>
                  {helper && <td className="mono">{impliedCard(s, q).toFixed(1)}</td>}
                  <td>
                    <div className="row gap-s">
                      <button className={`btn sm ${takes[i] === 'buy' ? 'primary' : 'ghost'}`} onClick={() => setTakes({ ...takes, [i]: takes[i] === 'buy' ? undefined : 'buy' })}>{t(L('Buy', 'Al'))} {q.ask}</button>
                      <button className={`btn sm ${takes[i] === 'sell' ? 'primary' : 'ghost'}`} onClick={() => setTakes({ ...takes, [i]: takes[i] === 'sell' ? undefined : 'sell' })}>{t(L('Sell', 'Sat'))} {q.bid}</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="row wrap mt">
          <NumField label={t(L('Your bid (optional)', 'Alışınız (isteğe bağlı)'))} value={bid} onChange={setBid} />
          <NumField label={t(L('Your ask (optional)', 'Satışınız (isteğe bağlı)'))} value={ask} onChange={setAsk} />
          <button className="btn primary" disabled={!quoteOk} onClick={submit}>{t(L('Play the round', 'Turu oyna'))}</button>
        </div>
        <div className="tiny faint mt">{t(Lf('Revealed sum {0}. Each bot hits or lifts your market (1 lot) when its expectation is outside it.', 'Açılanların toplamı {0}. Her bot, beklentisi piyasanızın dışındaysa size 1 lot işlem yapar.', R.reduce((x, y) => x + y, 0)))}</div>
        {!quoteOk && <div className="small amber">{t(L('The bid must be below the ask.', 'Alış satıştan düşük olmalı.'))}</div>}
      </div>
    </div>
  );
}
