/** Kelly betting and next-card betting. */
import { useMemo, useRef, useState } from 'react';
import { Rng } from '../../../core/rng';
import { L, Lf, UI, useT } from '../../../i18n';
import { RichText, SimBanner, Seg, Stat } from '../../components/kit';
import { bestKelly, createNC, edgeOf, expectedLogGrowth, KELLY_LEVELS, KELLY_NOTE, kellyRounds, NC_LEVELS, ncDecisionScore, ncDone, ncOdds, ncProbs, ncStep, rankLabel, resolveBet, sizingScore, type Bet, type KellyOutcome, type NCState } from '../../../engines/floor/betting';
import { fmt, LevelPicker, NextLevelNote, saveFloor, useFloorLevel } from './common';

/* ------------------------------------------------------------------------------------------ Kelly */

interface Played { bet: Bet; side: 'for' | 'against' | 'none'; stake: number; out: KellyOutcome; wealthBefore: number; shadowBefore: number }

export function KellyGame({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel('kelly', KELLY_LEVELS.length);
  const [seed, setSeed] = useState<number | null>(null);
  const rounds = useMemo(() => (seed == null ? [] : kellyRounds(level, seed)), [seed, level]);
  const [i, setI] = useState(0);
  const [wealth, setWealth] = useState(1000), [shadow, setShadow] = useState(1000);
  const [log, setLog] = useState<Played[]>([]);
  const [inp, setInp] = useState<{ side: 'for' | 'against' | 'none'; stake: string }[]>([]);
  const t0 = useRef(Date.now());
  const saved = useRef(false);
  const start = (lv = level) => { setLevel(lv); setSeed(Rng.freshSeed()); setI(0); setWealth(1000); setShadow(1000); setLog([]); setInp([]); saved.current = false; t0.current = Date.now(); };

  if (seed == null) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('Kelly betting', 'Kelly bahisleri'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={KELLY_LEVELS.length} notes={KELLY_LEVELS.map((x) => x.note)} onPick={setLevel} />
        <div className="small muted">{t(KELLY_NOTE)}</div>
        <div className="row"><button className="btn primary" onClick={() => start()}>{t(L('Start with 1,000', '1.000 ile başla'))}</button></div>
      </div>
    );
  }

  const done = i >= rounds.length || wealth < 1;
  if (done) {
    const sz = log.filter((p) => p.out.kelly > 0 || p.stake > 0);
    const avgSizing = sz.length ? sz.reduce((a, p) => a + sizingScore(p.out.f, p.out.kelly), 0) / sz.length : 1;
    const sideOk = log.filter((p) => (p.out.bestSide === 'none' ? p.side === 'none' || p.stake === 0 : p.side === p.out.bestSide && p.stake > 0)).length / Math.max(1, log.length);
    const next = avgSizing >= 0.6 && sideOk >= 0.8 ? Math.min(KELLY_LEVELS.length, level + 1) : avgSizing < 0.3 || sideOk < 0.5 ? Math.max(1, level - 1) : level;
    if (!saved.current) {
      saved.current = true;
      saveFloor('kelly', { level, startedAt: t0.current, score: wealth, items: log.map((p) => ({ prompt: t(p.bet.ev.text), answer: `${p.out.bestSide} f*=${p.out.kelly.toFixed(3)}`, given: `${p.side} ${fmt(p.stake)}`, correct: sizingScore(p.out.f, p.out.kelly) >= 0.5, ms: 0, category: 'kelly', difficulty: level })), extra: { final: +wealth.toFixed(2), kellyShadow: +shadow.toFixed(2), sizing: +avgSizing.toFixed(3), sides: +sideOk.toFixed(3) } });
    }
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb"><h2>{t(L('Result', 'Sonuç'))}</h2><div className="row"><SimBanner /><button className="btn ghost" onClick={() => setSeed(null)}>{t(UI.back)}</button></div></div>
          <div className="grid g4">
            <Stat k={t(L('Your bankroll', 'Kasanız'))} v={fmt(wealth)} tone={wealth >= 1000 ? 'green' : 'red'} />
            <Stat k={t(L('Full-Kelly bettor, same outcomes', 'Tam Kelly bahisçisi, aynı sonuçlar'))} v={fmt(shadow)} />
            <Stat k={t(L('Sizing score', 'Miktar puanı'))} v={`${Math.round(avgSizing * 100)}%`} d={t(L('100% = exactly Kelly', '%100 = tam Kelly'))} />
            <Stat k={t(L('Right side / pass', 'Doğru taraf / pas'))} v={`${Math.round(sideOk * 100)}%`} />
          </div>
          <div className="tiny faint mt">{t(L('Bankrolls depend on luck; the sizing and side scores measure the decisions.', 'Kasa şansa bağlıdır; miktar ve taraf puanları kararları ölçer.'))}</div>
          <div className="mt"><NextLevelNote from={level} to={next} onGo={() => start(next)} /></div>
        </div>
        <div className="panel small">
          <table className="t data"><thead><tr><th>#</th><th>{t(L('Event', 'Olay'))}</th><th>p</th><th>{t(L('Your bet', 'Bahsiniz'))}</th><th>Kelly</th><th>{t(L('Outcome', 'Sonuç'))}</th></tr></thead>
            <tbody>{log.map((p, k) => <tr key={k}><td>{k + 1}</td><td><RichText text={t(p.bet.ev.text)} /></td><td className="mono">{p.bet.ev.p.toString()}</td><td className="mono">{p.side === 'none' || !p.stake ? t(L('pass', 'pas')) : `${p.side === 'for' ? t(L('for', 'lehine')) : t(L('against', 'aleyhine'))} ${(p.out.f * 100).toFixed(1)}%`}</td><td className="mono">{p.out.bestSide === 'none' ? t(L('pass', 'pas')) : `${p.out.bestSide === 'for' ? t(L('for', 'lehine')) : t(L('against', 'aleyhine'))} ${(p.out.kelly * 100).toFixed(1)}%`}</td><td className={`mono ${p.out.payoff >= 0 ? 'green' : 'red'}`}>{fmt(p.out.payoff)}</td></tr>)}</tbody></table>
        </div>
      </div>
    );
  }

  const r = rounds[i];
  const cur = inp.length === r.bets.length ? inp : r.bets.map(() => ({ side: 'for' as const, stake: '' }));
  const last = log.slice(-r.bets.length);
  const play = () => {
    const rng = new Rng((seed * 131 + i * 7) >>> 0);
    let w = wealth, sh = shadow;
    const add: Played[] = [];
    r.bets.forEach((b, k) => {
      const u = rng.next();
      const c = cur[k];
      const stake = Math.max(0, Math.min(w, parseFloat(c.stake.replace(',', '.')) || 0));
      const out = resolveBet(b, { side: c.side, stake }, w, u);
      const best = bestKelly(b);
      const shOut = resolveBet(b, { side: best.side, stake: best.f * sh }, sh, u);
      add.push({ bet: b, side: c.side, stake, out, wealthBefore: w, shadowBefore: sh });
      w += out.payoff; sh += shOut.payoff;
    });
    setWealth(w); setShadow(sh); setLog([...log, ...add]); setI(i + 1); setInp([]);
  };

  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between"><h2>{t(L('Kelly betting', 'Kelly bahisleri'))} · {t(L('level', 'seviye'))} {level}</h2><div className="row"><SimBanner /><button className="btn ghost sm" onClick={() => setSeed(null)}>{t(L('Quit', 'Çık'))}</button></div></div>
        <div className="grid g4 mt">
          <Stat k={t(L('Round', 'Tur'))} v={`${i + 1}/${rounds.length}`} />
          <Stat k={t(L('Bankroll', 'Kasa'))} v={fmt(wealth)} />
          <Stat k={t(L('Kelly shadow', 'Kelly gölgesi'))} v={fmt(shadow)} />
        </div>
        <div className="tiny faint mt">{t(KELLY_NOTE)}</div>
      </div>
      {r.bets.map((b, k) => (
        <div key={k} className="panel">
          <div className="row between"><strong><RichText text={t(b.ev.text)} /></strong></div>
          <div className="row wrap mt">
            <Seg value={cur[k].side} onChange={(v) => { const nx = [...cur]; nx[k] = { ...nx[k], side: v }; setInp(nx); }} options={[
              { v: 'for', label: `${t(L('It happens', 'Olur'))} · ${b.odds} : 1` },
              ...(b.oddsAgainst != null ? [{ v: 'against' as const, label: `${t(L('It does not', 'Olmaz'))} · ${b.oddsAgainst} : 1` }] : []),
              { v: 'none', label: t(L('Pass', 'Pas')) },
            ]} />
            {cur[k].side !== 'none' && <label className="row small">{t(L('Stake', 'Bahis'))} <input className="input mono" style={{ width: 110 }} inputMode="decimal" value={cur[k].stake} onChange={(e) => { const nx = [...cur]; nx[k] = { ...nx[k], stake: e.target.value }; setInp(nx); }} /> <span className="faint">({t(L('of', 'kasanın'))} {fmt(wealth)})</span></label>}
          </div>
        </div>
      ))}
      <div className="row"><button className="btn primary" onClick={play}>{t(L('Place and resolve', 'Bahsi koy ve sonuçlandır'))}</button></div>
      {last.length > 0 && i > 0 && (
        <div className="panel small" role="status">
          <strong>{t(L('Previous round', 'Önceki tur'))}</strong>
          {last.map((p, k) => {
            const pw = p.side === 'against' ? 1 - p.bet.ev.p.toNumber() : p.bet.ev.p.toNumber();
            const odds = p.side === 'against' ? p.bet.oddsAgainst! : p.bet.odds;
            return (
              <div key={k} className="col gap-s">
                <div><RichText text={t(p.bet.ev.text)} />: p = {p.bet.ev.p.toString()} ≈ {p.bet.ev.p.toNumber().toFixed(4)} · <RichText text={t(p.bet.ev.how)} /></div>
                <div>{t(L('Kelly', 'Kelly'))}: {p.out.bestSide === 'none' ? t(L('pass (no positive edge)', 'pas (pozitif avantaj yok)')) : `${p.out.bestSide === 'for' ? t(L('for', 'lehine')) : t(L('against', 'aleyhine'))} f* = ${(p.out.kelly * 100).toFixed(1)}%`}
                  {p.side !== 'none' && p.stake > 0 && <> · {t(L('you', 'siz'))} {(p.out.f * 100).toFixed(1)}%, {t(L('edge per unit', 'birim avantaj'))} {edgeOf(pw, odds).toFixed(3)}, {t(L('expected log growth', 'beklenen log büyüme'))} {expectedLogGrowth(pw, odds, p.out.f).toFixed(4)}</>}
                  {' '}→ <span className={p.out.payoff >= 0 ? 'green' : 'red'}>{fmt(p.out.payoff)}</span></div>
              </div>
            );
          })}
          <div className="tiny faint"><RichText text={'Kelly: $f^* = \\dfrac{bp - q}{b}$, $q = 1 - p$'} /></div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------------------- next card */

export function NextCardGame({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel('nextcard', NC_LEVELS.length);
  const [s, setS] = useState<NCState | null>(null);
  const [stake, setStake] = useState('50');
  const [showP, setShowP] = useState(false);
  const t0 = useRef(Date.now());
  const saved = useRef(false);
  const start = (lv = level) => { setLevel(lv); setS(createNC(lv)); saved.current = false; t0.current = Date.now(); };

  if (!s) {
    return (
      <div className="panel col">
        <div className="row between"><h2>{t(L('Next card: higher or lower', 'Sonraki kart: büyük mü küçük mü'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
        <LevelPicker level={level} max={NC_LEVELS.length} notes={NC_LEVELS.map((x) => x.note)} onPick={setLevel} />
        <div className="row"><button className="btn primary" onClick={() => start()}>{t(L('Start with 1,000', '1.000 ile başla'))}</button></div>
      </div>
    );
  }

  if (ncDone(s)) {
    const score = ncDecisionScore(s);
    const next = score >= 0.8 ? Math.min(NC_LEVELS.length, s.cfg.level + 1) : score < 0.5 ? Math.max(1, s.cfg.level - 1) : s.cfg.level;
    if (!saved.current) {
      saved.current = true;
      saveFloor('nextcard', { level: s.cfg.level, startedAt: t0.current, score: s.wealth, items: s.log.map((l) => ({ prompt: `${rankLabel(l.card)} → ?`, answer: l.bestEV > 0 ? 'bet' : 'pass', given: l.choice, correct: l.bestEV <= 0 ? l.choice === 'pass' : l.choice !== 'pass' && Math.abs(l.chosenEV - l.bestEV) < 1e-9, ms: 0, category: 'nextcard', difficulty: s.cfg.level })), extra: { final: +s.wealth.toFixed(2), decisions: +score.toFixed(3) } });
    }
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb"><h2>{t(L('Result', 'Sonuç'))}</h2><div className="row"><SimBanner /><button className="btn ghost" onClick={() => setS(null)}>{t(UI.back)}</button></div></div>
          <div className="grid g4">
            <Stat k={t(L('Bankroll', 'Kasa'))} v={fmt(s.wealth)} tone={s.wealth >= 1000 ? 'green' : 'red'} />
            <Stat k={t(L('Right decisions', 'Doğru kararlar'))} v={`${Math.round(score * 100)}%`} d={t(L('best positive-EV side, or pass', 'en iyi pozitif BD tarafı veya pas'))} />
            <Stat k={t(L('Bets taken', 'Alınan bahis'))} v={s.log.filter((l) => l.choice !== 'pass').length} />
          </div>
          <div className="mt"><NextLevelNote from={s.cfg.level} to={next} onGo={() => start(next)} /></div>
        </div>
        <div className="panel small">
          <table className="t data"><thead><tr><th>{t(L('Card', 'Kart'))}</th><th>{t(L('Next', 'Sonraki'))}</th><th>P(↑) / P(↓)</th><th>{t(L('Odds ↑ / ↓', 'Oran ↑ / ↓'))}</th><th>{t(L('You', 'Siz'))}</th><th>{t(L('Payoff', 'Getiri'))}</th></tr></thead>
            <tbody>{s.log.map((l, k) => <tr key={k}><td className="mono">{rankLabel(l.card)}</td><td className="mono">{rankLabel(l.next)}</td><td className="mono">{l.pH.toString()} / {l.pL.toString()}</td><td className="mono">{l.oddsH} / {l.oddsL}</td><td>{l.choice === 'higher' ? '↑' : l.choice === 'lower' ? '↓' : t(L('pass', 'pas'))}{l.stake ? ` ${l.stake}` : ''}</td><td className={`mono ${l.payoff >= 0 ? 'green' : 'red'}`}>{fmt(l.payoff)}</td></tr>)}</tbody></table>
        </div>
      </div>
    );
  }

  const p = ncProbs(s), o = ncOdds(s);
  const st = Math.max(0, Math.min(s.wealth, parseFloat(stake.replace(',', '.')) || 0));
  const last = s.log[s.log.length - 1];
  const seen = s.deck.slice(0, s.i + 1);
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between"><h2>{t(L('Next card', 'Sonraki kart'))} · {t(L('level', 'seviye'))} {s.cfg.level}</h2><div className="row"><SimBanner /><button className="btn ghost sm" onClick={() => setS(null)}>{t(L('Quit', 'Çık'))}</button></div></div>
        <p className="small">{t(Lf('Deck of {0} cards (2 … A, ace high). The house prices every bet as if the deck were fresh — it does not count the cards already shown. Ties lose. Odds are “b to 1”.', '{0} kartlık deste (2 … A, as en büyük). Kasa her bahsi deste yeniymiş gibi fiyatlar — açılmış kartları saymaz. Eşitlik kaybeder. Oranlar “b’ye 1”.', 13 * s.cfg.suits))}</p>
        <div className="row wrap gap-s mt">
          <span className="tag" style={{ fontSize: '2em', padding: '8px 18px' }}>{rankLabel(s.deck[s.i])}</span>
          <div className="col gap-s small">
            <span>{t(L('Cards seen', 'Görülen kartlar'))}: <span className="mono">{seen.map(rankLabel).join(' ')}</span></span>
            <span>{t(L('Cards left', 'Kalan kart'))}: {p.remaining} · {t(L('draw', 'çekiliş'))} {s.i + 1}/{s.deck.length - 1}</span>
          </div>
        </div>
        <div className="grid g4 mt"><Stat k={t(L('Bankroll', 'Kasa'))} v={fmt(s.wealth)} /></div>
        <label className="row small mt"><input type="checkbox" checked={showP} onChange={() => setShowP(!showP)} />{t(L('Show exact probabilities (training wheels)', 'Kesin olasılıkları göster (yardımcı tekerlek)'))}</label>
        {showP && <div className="small mono">P(↑) = {p.pH.toString()} · P(↓) = {p.pL.toString()} · P(=) = {p.pT.toString()}</div>}
      </div>
      <div className="panel">
        <div className="row wrap">
          <label className="row small">{t(L('Stake', 'Bahis'))} <input className="input mono" style={{ width: 100 }} inputMode="decimal" value={stake} onChange={(e) => setStake(e.target.value)} /></label>
          <button className="btn primary" disabled={o.oddsH <= 0 || st <= 0} onClick={() => setS(ncStep(s, 'higher', st))}>↑ {t(L('Higher', 'Büyük'))} · {o.oddsH} : 1</button>
          <button className="btn primary" disabled={o.oddsL <= 0 || st <= 0} onClick={() => setS(ncStep(s, 'lower', st))}>↓ {t(L('Lower', 'Küçük'))} · {o.oddsL} : 1</button>
          <button className="btn ghost" onClick={() => setS(ncStep(s, 'pass', 0))}>{t(L('Pass', 'Pas'))}</button>
        </div>
        {last && (
          <div className="small muted mt" role="status">
            {rankLabel(last.card)} → {rankLabel(last.next)}: {last.choice === 'pass' ? t(L('passed', 'pas geçildi')) : <span className={last.payoff >= 0 ? 'green' : 'red'}>{fmt(last.payoff)}</span>}
            {' · '}{t(L('true P(↑) / P(↓)', 'gerçek P(↑) / P(↓)'))} {last.pH.toString()} / {last.pL.toString()} · {last.bestEV > 0 ? t(Lf('best EV per unit {0}', 'en iyi birim BD {0}', last.bestEV.toFixed(3))) : t(L('no positive-EV bet: pass was right', 'pozitif BD’li bahis yoktu: pas doğruydu'))}
          </div>
        )}
      </div>
    </div>
  );
}
