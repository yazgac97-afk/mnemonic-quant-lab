/** ETF arbitrage cases and likelihood ranking. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Rng } from '../../../core/rng';
import { L, Lf, UI, useLang, useT } from '../../../i18n';
import { RichText, Seg, Stat } from '../../components/kit';
import { basketValue, cents, ETF_HOW, ETF_LEVELS, etfAnswer, etfProfits, fx4, makeEtf, parseCents, type EtfAction, type EtfCase } from '../../../engines/floor/etf';
import { rankOrder, rankScore, threeEvents, type Ev } from '../../../engines/floor/events';
import { LevelPicker, NextLevelNote, saveFloor, useFloorLevel } from './common';
import type { ItemResult } from '../../../core/store';

/* -------------------------------------------------------------------------------------------- ETF */

const ETF_N = 8;

export function EtfGame({ onExit }: { onExit: () => void }) {
  const t = useT();
  const lang = useLang();
  const fxs = (v: number) => (lang === 'tr' ? fx4(v).replace('.', ',') : fx4(v));
  const money = (v: number) => (lang === 'tr' ? cents(v).replace('.', ',') : cents(v));
  const [level, setLevel] = useFloorLevel('etf', ETF_LEVELS.length);
  const [seed, setSeed] = useState<number | null>(null);
  const [i, setI] = useState(0);
  const [action, setAction] = useState<EtfAction | null>(null);
  const [profit, setProfit] = useState('');
  const [checked, setChecked] = useState<null | { ok: boolean; actionOk: boolean }>(null);
  const [items, setItems] = useState<ItemResult[]>([]);
  const qStart = useRef(Date.now());
  const t0 = useRef(Date.now());
  const c: EtfCase | null = useMemo(() => (seed == null ? null : makeEtf(level, seed + i * 7919)), [seed, i, level]);
  const start = (lv = level) => { setLevel(lv); setSeed(Rng.freshSeed()); setI(0); setItems([]); setAction(null); setProfit(''); setChecked(null); t0.current = Date.now(); qStart.current = Date.now(); };

  if (seed == null || !c) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('ETF creation / redemption arbitrage', 'ETF yaratma / itfa arbitrajı'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={ETF_LEVELS.length} notes={ETF_LEVELS.map((x) => x.note)} onPick={setLevel} />
        <div className="small muted">{t(ETF_HOW)}</div>
        <div className="row"><button className="btn primary" onClick={() => start()}>{t(Lf('Start ({0} cases)', 'Başla ({0} vaka)', ETF_N))}</button></div>
      </div>
    );
  }

  if (i >= ETF_N) {
    const right = items.filter((x) => x.correct).length;
    const next = right >= ETF_N - 1 ? Math.min(ETF_LEVELS.length, level + 1) : right < ETF_N / 2 ? Math.max(1, level - 1) : level;
    return (
      <div className="panel col fade-in">
        <div className="row between"><h2>{t(L('Result', 'Sonuç'))}</h2><button className="btn ghost" onClick={() => setSeed(null)}>{t(UI.back)}</button></div>
        <div className="grid g4"><Stat k={t(L('Correct', 'Doğru'))} v={`${right}/${ETF_N}`} tone={right >= ETF_N - 1 ? 'green' : undefined} /><Stat k={t(L('Median time', 'Medyan süre'))} v={`${(items.map((x) => x.ms).sort((a, b) => a - b)[Math.floor(items.length / 2)] / 1000).toFixed(0)} s`} /></div>
        <NextLevelNote from={level} to={next} onGo={() => start(next)} />
      </div>
    );
  }

  const ans = etfAnswer(c);
  const p = etfProfits(c);
  const check = () => {
    const actionOk = action === ans.action;
    const v = parseCents(profit);
    const ok = actionOk && (ans.action === 'none' || v === ans.profit);
    setChecked({ ok, actionOk });
    const it: ItemResult = { prompt: `ETF case ${i + 1}`, answer: ans.action === 'none' ? 'none' : `${ans.action} ${(ans.profit / 100).toFixed(2)}`, given: `${action} ${profit}`, correct: ok, ms: Date.now() - qStart.current, category: 'etf', difficulty: level, t: Date.now() };
    const all = [...items, it];
    setItems(all);
    if (i === ETF_N - 1) saveFloor('etf', { level, startedAt: t0.current, score: all.filter((x) => x.correct).length, items: all });
  };
  const nextCase = () => { setI(i + 1); setAction(null); setProfit(''); setChecked(null); qStart.current = Date.now(); };
  const fxNote = c.fx ? Lf('USDTRY {0} / {1}. USD legs: buy USD at the ask when buying the stock, sell USD at the bid when selling it; round each leg to the nearest kuruş.', 'USDTRY {0} / {1}. USD bacakları: hisseyi alırken USD’yi satıştan alın, satarken USD’yi alıştan satın; her bacağı en yakın kuruşa yuvarlayın.', fxs(c.fx.bid), fxs(c.fx.ask)) : null;

  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between"><h2>{t(L('ETF case', 'ETF vakası'))} {i + 1}/{ETF_N} · {t(L('level', 'seviye'))} {level}</h2><button className="btn ghost sm" onClick={() => setSeed(null)}>{t(L('Quit', 'Çık'))}</button></div>
        <table className="t data mt">
          <thead><tr><th>{t(L('Component', 'Bileşen'))}</th><th>{t(L('Shares per unit', 'Birim başına adet'))}</th><th>{t(L('Bid', 'Alış'))}</th><th>{t(L('Ask', 'Satış'))}</th></tr></thead>
          <tbody>{c.comps.map((x) => <tr key={x.sym}><td>{x.sym}{x.usd ? ' (USD)' : ''}</td><td className="mono">{x.qty}</td><td className="mono">{money(x.bid)}</td><td className="mono">{money(x.ask)}</td></tr>)}</tbody>
        </table>
        <div className="row wrap gap-s mt small">
          <span className="tag">{t(L('Creation unit', 'Yaratma birimi'))}: {c.unit} {t(L('ETF shares', 'ETF payı'))}</span>
          <span className="tag">{t(L('Cash component', 'Nakit bileşeni'))}: {money(c.cash)}</span>
          <span className="tag">{t(L('Fee per creation or redemption', 'Yaratma veya itfa başına ücret'))}: {money(c.fee)}</span>
          <span className="tag mono">ETF {money(c.etfBid)} / {money(c.etfAsk)}</span>
        </div>
        {fxNote && <div className="small mt">{t(fxNote)}</div>}
        <div className="tiny faint mt">{t(L('Prices in TRY unless marked USD.', 'Fiyatlar aksi belirtilmedikçe TL.'))}</div>
      </div>
      <div className="panel col">
        <Seg value={action ?? ('' as EtfAction)} onChange={(v) => !checked && setAction(v)} options={[{ v: 'create', label: t(L('Create (buy basket, sell ETF)', 'Yarat (sepeti al, ETF sat)')) }, { v: 'redeem', label: t(L('Redeem (buy ETF, sell basket)', 'İtfa (ETF al, sepeti sat)')) }, { v: 'none', label: t(L('No arbitrage', 'Arbitraj yok')) }]} />
        {action && action !== 'none' && <label className="row small">{t(L('Profit per creation unit (TRY)', 'Yaratma birimi başına kâr (TL)'))} <input className="input mono" style={{ width: 140 }} inputMode="decimal" value={profit} disabled={!!checked} onChange={(e) => setProfit(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !checked && check()} /></label>}
        {!checked ? <div className="row"><button className="btn primary" disabled={!action || (action !== 'none' && !profit)} onClick={check}>{t(L('Check', 'Kontrol et'))}</button></div> : (
          <div className="col small" role="status">
            <div className={checked.ok ? 'green' : 'red'}><strong>{checked.ok ? t(L('Correct.', 'Doğru.')) : checked.actionOk ? t(L('Right direction, wrong amount.', 'Yön doğru, tutar yanlış.')) : t(L('Wrong direction.', 'Yön yanlış.'))}</strong></div>
            <div className="mono">{t(L('Basket at asks', 'Sepet satış fiyatlarından'))} {money(basketValue(c, 'ask'))} · {t(L('basket at bids', 'sepet alış fiyatlarından'))} {money(basketValue(c, 'bid'))}</div>
            <div className="mono">{t(L('Create', 'Yaratma'))}: {c.unit} × {money(c.etfBid)} − ({money(basketValue(c, 'ask'))} + {money(c.cash)} + {money(c.fee)}) = {money(p.create)}</div>
            <div className="mono">{t(L('Redeem', 'İtfa'))}: {money(basketValue(c, 'bid'))} + {money(c.cash)} − {money(c.fee)} − {c.unit} × {money(c.etfAsk)} = {money(p.redeem)}</div>
            <div className="row"><button className="btn primary" onClick={nextCase}>{i === ETF_N - 1 ? t(L('Finish', 'Bitir')) : t(L('Next case', 'Sonraki vaka'))} →</button></div>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------------- likelihood rank */

const RANK_N = 15;

export function RankGame({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel('rank3', 9);
  const [perQ, setPerQ] = useState(90);
  const [seed, setSeed] = useState<number | null>(null);
  const [i, setI] = useState(0);
  const [order, setOrder] = useState<number[]>([]);
  const [shown, setShown] = useState<null | number>(null);
  const [items, setItems] = useState<ItemResult[]>([]);
  const [left, setLeft] = useState(perQ);
  const t0 = useRef(Date.now()), qStart = useRef(Date.now());
  const es: Ev[] = useMemo(() => (seed == null ? [] : threeEvents(new Rng(seed + i * 104729), level)), [seed, i, level]);
  const start = (lv = level) => { setLevel(lv); setSeed(Rng.freshSeed()); setI(0); setOrder([]); setShown(null); setItems([]); t0.current = Date.now(); qStart.current = Date.now(); setLeft(perQ); };

  const submit = (ord: number[]) => {
    if (shown != null) return;
    const full = ord.length === 3 ? ord : [...ord, ...[0, 1, 2].filter((x) => !ord.includes(x))];
    const sc = ord.length === 3 ? rankScore(es, full) : 0;
    setShown(sc);
    const it: ItemResult = { prompt: es.map((e) => t(e.text)).join(' | '), answer: rankOrder(es).join('>'), given: ord.join('>'), correct: sc === 1, ms: Date.now() - qStart.current, category: 'rank3', difficulty: level, t: Date.now() };
    const all = [...items, it];
    setItems(all);
    if (i === RANK_N - 1) saveFloor('rank3', { level, mode: `L${level}:${perQ}s`, startedAt: t0.current, score: all.filter((x) => x.correct).length, items: all });
  };

  useEffect(() => {
    if (seed == null || shown != null || i >= RANK_N) return;
    const h = setInterval(() => { const l = perQ - (Date.now() - qStart.current) / 1000; setLeft(l); if (l <= 0) { clearInterval(h); submit(order); } }, 250);
    return () => clearInterval(h);
  });

  if (seed == null) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('Rank three outcomes by likelihood', 'Üç sonucu olasılığa göre sırala'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={9} notes={Array.from({ length: 9 }, (_, k) => (k < 2 ? L('clearly different probabilities', 'belirgin farklı olasılıklar') : k < 4 ? L('moderate gaps', 'orta farklar') : k < 6 ? L('close calls', 'yakın olasılıklar') : L('very close calls', 'çok yakın olasılıklar')))} onPick={setLevel} />
        <div className="row wrap"><span className="small">{t(L('Time per question', 'Soru başına süre'))}</span><Seg value={perQ} onChange={setPerQ} options={[30, 60, 90, 120].map((v) => ({ v, label: `${v} s` }))} /></div>
        <div className="small muted">{t(Lf('{0} questions. Tap the outcomes from MOST to LEAST likely.', '{0} soru. Sonuçlara EN olasıdan EN az olasıya doğru dokunun.', RANK_N))}</div>
        <div className="row"><button className="btn primary" onClick={() => start()}>{t(L('Start', 'Başla'))}</button></div>
      </div>
    );
  }

  if (i >= RANK_N) {
    const right = items.filter((x) => x.correct).length;
    const next = right >= RANK_N - 2 ? Math.min(9, level + 1) : right < RANK_N / 2 ? Math.max(1, level - 1) : level;
    return (
      <div className="panel col fade-in">
        <div className="row between"><h2>{t(L('Result', 'Sonuç'))}</h2><button className="btn ghost" onClick={() => setSeed(null)}>{t(UI.back)}</button></div>
        <div className="grid g4"><Stat k={t(L('Fully right', 'Tamamen doğru'))} v={`${right}/${RANK_N}`} /><Stat k={t(L('Median time', 'Medyan süre'))} v={`${(items.map((x) => x.ms).sort((a, b) => a - b)[Math.floor(items.length / 2)] / 1000).toFixed(0)} s`} /></div>
        <NextLevelNote from={level} to={next} onGo={() => start(next)} />
      </div>
    );
  }

  const correct = rankOrder(es);
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between"><h2>{t(L('Question', 'Soru'))} {i + 1}/{RANK_N} · {t(L('level', 'seviye'))} {level}</h2><div className="row"><span className="mono">{Math.max(0, Math.ceil(left))} s</span><button className="btn ghost sm" onClick={() => setSeed(null)}>{t(L('Quit', 'Çık'))}</button></div></div>
        <div className="small muted">{t(L('Tap from most to least likely. Tap again to undo.', 'En olasıdan en aza dokunun. Geri almak için tekrar dokunun.'))}</div>
        <div className="col gap-s mt">
          {es.map((e, k) => {
            const pos = order.indexOf(k);
            return (
              <button key={k} className={`list-item ${pos >= 0 ? 'active' : ''}`} disabled={shown != null} onClick={() => { const no = pos >= 0 ? order.filter((x) => x !== k) : [...order, k]; setOrder(no); if (no.length === 3) submit(no); }}>
                <div className="row between" style={{ width: '100%' }}>
                  <span><RichText text={t(e.text)} /></span>
                  <span className="mono">{pos >= 0 ? `#${pos + 1}` : ''}{shown != null ? ` · p = ${e.p.toString()} ≈ ${e.p.toNumber().toFixed(4)} · #${correct.indexOf(k) + 1}` : ''}</span>
                </div>
              </button>
            );
          })}
        </div>
        {shown != null && (
          <div className="col small mt" role="status">
            <div className={shown === 1 ? 'green' : 'red'}><strong>{shown === 1 ? t(L('Correct order.', 'Sıra doğru.')) : t(Lf('{0} of 3 pairs in the right order.', '3 çiftin {0} tanesi doğru sırada.', Math.round(shown * 3)))}</strong></div>
            {es.map((e, k) => <div key={k}><RichText text={`${t(e.text)}: ${t(e.how)}`} /></div>)}
            <div className="row"><button className="btn primary" onClick={() => { setI(i + 1); setOrder([]); setShown(null); qStart.current = Date.now(); setLeft(perQ); }}>{t(L('Next', 'Sonraki'))} →</button></div>
          </div>
        )}
      </div>
    </div>
  );
}
