/**
 * Roulette and craps calculators. Inputs → main result → calculation → assumptions; every number is computed here
 * from the stated rules (labelled "app calculation"), the bet-sequence lab is a seeded simulation (labelled as such).
 */
import { useMemo, useState } from 'react';
import { L, Lf, useT } from '../../../i18n';
import { ROULETTE_BETS, evBet, ways2d6, pointWin, passWin } from '../../../engines/gamble/math';
import { Markdown } from '../../components/Markdown';
import { AskAI } from '../../components/AskAI';

const pc = (x: number, d = 3) => `${(100 * x).toFixed(d)}%`;
const BET_TR: Record<string, string> = {
  straight: 'Tek sayı (straight up)', split: 'Split (2 sayı)', street: 'Street (3 sayı)', corner: 'Corner (4 sayı)',
  sixline: 'Six-line (6 sayı)', dozen: 'Düzine / sütun (12 sayı)', even: 'Kırmızı / siyah / tek / çift / yüksek / alçak (18 sayı)',
};

export type ZeroRule = 'none' | 'partage' | 'prison';
/** EV per 1 unit staked for a roulette bet. La partage / en prison apply only to even-money bets on a single-zero wheel. */
export function rouletteEV(N: 37 | 38, k: number, pays: number, rule: ZeroRule): number {
  const base = evBet(k, N, pays);
  if (N !== 37 || k !== 18 || rule === 'none') return base;
  if (rule === 'partage') return (18 - 18 - 0.5) / 37; // zero: half the stake is lost
  // single en prison: on zero the bet is held; the next spin returns it on a win, loses it otherwise (zero included)
  return (18 - 18) / 37 + (1 / 37) * ((18 / 37) * 0 + (19 / 37) * -1);
}

/** Craps, exact: come-out and point stages for Pass and Don't Pass (bar 12). */
export function crapsTable() {
  const P = (n: number) => n / 36;
  const points = [4, 5, 6, 8, 9, 10].map((p) => ({ p, ways: ways2d6(p), make: pointWin(p) }));
  const pointEst = points.reduce((a, x) => a + P(x.ways), 0);
  const passW = passWin();
  const passL = 1 - passW;
  const dpWin = P(3) + points.reduce((a, x) => a + P(x.ways) * (1 - x.make), 0);
  const dpPush = P(1);
  const dpLose = 1 - dpWin - dpPush;
  return {
    comeOut: { natural: P(8), craps: P(4), pointEst },
    points,
    pass: { win: passW, lose: passL, ev: passW - passL },
    dontPass: { win: dpWin, push: dpPush, lose: dpLose, evPerBet: dpWin - dpLose, evPerDecision: (dpWin - dpLose) / (1 - dpPush) },
  };
}

function rng(seed: number) { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

export function RouletteCalc() {
  const t = useT();
  const [N, setN] = useState<37 | 38>(37);
  const [bet, setBet] = useState('even');
  const [rule, setRule] = useState<ZeroRule>('none');
  const [spins, setSpins] = useState(200);
  const [seed, setSeed] = useState(7);
  const [ai, setAi] = useState(false);
  const b = ROULETTE_BETS.find((x) => x.id === bet)!;
  const ruleOn = N === 37 && b.numbers === 18 && rule !== 'none';
  const ev = rouletteEV(N, b.numbers, b.pays, ruleOn ? rule : 'none');
  const pWin = b.numbers / N;
  const path = useMemo(() => {
    const r = rng(seed * 9973 + spins); let bank = 0; const pts = [0]; let held = false;
    for (let i = 0; i < spins; i++) {
      const x = Math.floor(r() * N); // 0..N-1; 0 (and 37 = 00 on the US wheel) are the zeros; 1..36 numbers
      const isZero = x === 0 || x === 37;
      const win = !isZero && x <= b.numbers; // any fixed set of k numbers has the same chance
      if (held) { held = false; bank += win ? 0 : -1; pts.push(bank); continue; }
      if (isZero && ruleOn && rule === 'partage') bank -= 0.5;
      else if (isZero && ruleOn && rule === 'prison') { held = true; pts.push(bank); continue; }
      else bank += win ? b.pays : -1;
      pts.push(bank);
    }
    return pts;
  }, [seed, spins, N, bet, rule]); // eslint-disable-line react-hooks/exhaustive-deps
  const W = 560, H = 160, lo = Math.min(...path, spins * ev, -1), hi = Math.max(...path, 1);
  const X = (i: number) => (i / spins) * W, Y = (v: number) => H - ((v - lo) / (hi - lo || 1)) * H;
  const evMd = N === 37 && b.numbers === 18 && rule === 'partage'
    ? `$$\\operatorname{EV} = \\tfrac{18}{37}(+1) + \\tfrac{18}{37}(-1) + \\tfrac{1}{37}\\left(-\\tfrac12\\right) = -\\tfrac{1}{74} \\approx ${(ev * 100).toFixed(3)}\\%$$`
    : N === 37 && b.numbers === 18 && rule === 'prison'
      ? `$$\\operatorname{EV} = \\tfrac{1}{37}\\left(\\tfrac{18}{37}\\cdot 0 + \\tfrac{19}{37}\\cdot(-1)\\right) = -\\tfrac{19}{1369} \\approx ${(ev * 100).toFixed(3)}\\%$$`
      : `$$\\operatorname{EV} = ${b.pays}\\cdot\\frac{${b.numbers}}{${N}} - 1\\cdot\\frac{${N - b.numbers}}{${N}} = ${b.numbers * b.pays - (N - b.numbers) < 0 ? '-' : ''}\\frac{${Math.abs(b.numbers * b.pays - (N - b.numbers))}}{${N}} \\approx ${(ev * 100).toFixed(3)}\\%$$`;
  return (
    <div className="panel col" style={{ gap: 8 }}>
      <strong>{t(L('Roulette: bet, payout, EV and house edge', 'Rulet: bahis, ödeme, EV ve kasa avantajı'))}</strong>
      <div className="row wrap gap-s">
        <div className="tabbar">{([37, 38] as const).map((n) => <button key={n} className={N === n ? 'on' : ''} onClick={() => setN(n)}>{n === 37 ? t(L('European (0)', 'Avrupa (0)')) : t(L('American (0, 00)', 'Amerikan (0, 00)'))}</button>)}</div>
        <select className="input" value={bet} onChange={(e) => setBet(e.target.value)} aria-label={t(L('Bet', 'Bahis'))}>
          {ROULETTE_BETS.map((x) => <option key={x.id} value={x.id}>{t(L(x.name, BET_TR[x.id] ?? x.name))} · {x.pays}:1</option>)}
        </select>
        <select className="input" value={rule} onChange={(e) => setRule(e.target.value as ZeroRule)} aria-label={t(L('Zero rule', 'Sıfır kuralı'))}>
          <option value="none">{t(L('No zero rule', 'Sıfır kuralı yok'))}</option>
          <option value="partage">La partage</option>
          <option value="prison">En prison</option>
        </select>
      </div>
      {rule !== 'none' && !ruleOn && <div className="small" style={{ color: 'var(--status-warning)' }}>{t(L('La partage / en prison apply only to even-money bets on the single-zero wheel; not applied here.', 'La partage / en prison yalnızca tek sıfırlı çarkta eşit paralı bahislere uygulanır; burada uygulanmadı.'))}</div>}
      <div className="facts">
        <div className="fact"><div className="k">{t(L('Net payout', 'Net ödeme'))}</div><div className="v">{b.pays} : 1</div><div className="f">{t(L('profit on a win; stake returned', 'kazanınca kâr; bahis geri verilir'))}</div></div>
        <div className="fact"><div className="k">P({t(L('win', 'kazanç'))})</div><div className="v">{b.numbers}/{N}</div><div className="f">{pc(pWin, 2)}</div></div>
        <div className="fact"><div className="k">EV / {t(L('unit staked', 'birim bahis'))}</div><div className="v">{(ev).toFixed(5)}</div><div className="f">{pc(ev)}</div></div>
        <div className="fact bad"><div className="k">{t(L('House edge', 'Kasa avantajı'))}</div><div className="v">{pc(-ev)}</div><div className="f">{t(L('app calculation', 'uygulama hesabı'))}</div></div>
      </div>
      <div className="small"><Markdown text={evMd} /></div>
      <div className="small muted">{t(L('Assumptions: fair wheel, every pocket equally likely; payouts are net (a win returns the stake plus the profit). En prison here = single imprisonment: the next spin returns the bet on a win and loses it otherwise.', 'Varsayımlar: hilesiz çark, her cep eşit olasılıklı; ödemeler net (kazançta bahis artı kâr geri gelir). Buradaki en prison = tek hapis: sonraki çevirmede kazanırsa bahis geri verilir, aksi hâlde kaybedilir.'))}</div>
      <div className="col" style={{ gap: 6 }}>
        <div className="row between wrap"><strong className="small">{t(L('Bet-sequence lab (simulation)', 'Bahis dizisi laboratuvarı (simülasyon)'))}</strong>
          <span className="row gap-s small">
            <label>{t(L('Spins', 'Çevirme'))} <input className="input" style={{ width: 80 }} type="number" min={10} max={5000} value={spins} onChange={(e) => setSpins(Math.max(10, Math.min(5000, +e.target.value || 10)))} /></label>
            <label>Seed <input className="input" style={{ width: 70 }} type="number" value={seed} onChange={(e) => setSeed(+e.target.value || 1)} /></label>
          </span></div>
        <svg viewBox={`0 0 ${W} ${H}`} className="plot" style={{ width: '100%', height: 'auto', background: 'var(--sd-inset, var(--background-canvas))' }} role="img" aria-label={t(L('Cumulative result vs expected value', 'Birikimli sonuç ve beklenen değer'))}>
          <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} stroke="var(--border-default)" strokeWidth={1} />
          <line x1={0} x2={W} y1={Y(0)} y2={Y(spins * ev)} stroke="var(--status-warning)" strokeDasharray="4 3" strokeWidth={1.5} />
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth={2} points={path.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} />
        </svg>
        <div className="small muted">{t(Lf('Simulated: {0} spins, 1 unit each, seed {1} → result {2} units. Dashed line: expected value n · EV = {3} units (calculated).', 'Simülasyon: {0} çevirme, her biri 1 birim, seed {1} → sonuç {2} birim. Kesikli çizgi: beklenen değer n · EV = {3} birim (hesaplanan).', spins, seed, path[path.length - 1].toFixed(1), (spins * ev).toFixed(2)))}</div>
      </div>
      <button className="btn sm bk-ai" style={{ alignSelf: 'flex-start' }} onClick={() => setAi(!ai)}>✦ {t(L('Explain the result', 'Sonucu açıkla'))}</button>
      {ai && <AskAI context={`Roulette calculator. Wheel: ${N === 37 ? 'European single zero' : 'American double zero'}. Bet: ${b.name}, pays ${b.pays}:1 net, covers ${b.numbers} of ${N}. Zero rule: ${ruleOn ? rule : 'none'}. EV per unit (app calculation): ${ev.toFixed(6)} (${pc(ev)}). House edge ${pc(-ev)}. Simulation (seed ${seed}, ${spins} spins): final ${path[path.length - 1]} units vs expected ${(spins * ev).toFixed(2)}.`} suggestions={[t(L('Why does every bet on this wheel have the same edge?', 'Bu çarkta neden her bahsin avantajı aynı?')), t(L('Why can the simulated line be above zero?', 'Simülasyon çizgisi neden sıfırın üstünde olabilir?'))]} />}
    </div>
  );
}

export function CrapsCalc() {
  const t = useT();
  const [m, setM] = useState(2);
  const [ai, setAi] = useState(false);
  const c = useMemo(() => crapsTable(), []);
  const lineLoss = -c.pass.ev; // per line bet
  const totalWagered = 1 + m * c.comeOut.pointEst;
  const cls = (s: number) => (s === 7 || s === 11 ? 'nat' : s === 2 || s === 3 || s === 12 ? 'crap' : 'pt');
  return (
    <div className="panel col" style={{ gap: 8 }}>
      <strong>{t(L('Craps: dice matrix, Pass / Don’t Pass and odds', 'Craps: zar matrisi, Pass / Don’t Pass ve odds'))}</strong>
      <div className="dice-matrix" role="table" aria-label={t(L('All 36 ordered outcomes of two dice', 'İki zarın 36 sıralı sonucu'))}>
        <div className="dm-h" role="columnheader" />
        {[1, 2, 3, 4, 5, 6].map((b) => <div key={b} className="dm-h" role="columnheader">{b}</div>)}
        {[1, 2, 3, 4, 5, 6].map((a) => [<div key={`r${a}`} className="dm-h" role="rowheader">{a}</div>, ...[1, 2, 3, 4, 5, 6].map((b) => <div key={`${a}${b}`} className={`dm-c ${cls(a + b)}`} role="cell">{a + b}</div>)])}
      </div>
      <div className="small muted">{t(L('Come-out roll: 7 or 11 (8 ways) wins Pass, 2, 3, 12 (4 ways) lose it, any other total (24 ways) sets a point.', 'Çıkış atışı: 7 ya da 11 (8 yol) Pass’i kazandırır, 2, 3, 12 (4 yol) kaybettirir, diğer toplamlar (24 yol) point belirler.'))}</div>
      <div className="bk-table-wrap">
        <table className="t" style={{ width: '100%' }}>
          <thead><tr><th>{t(L('Point', 'Point'))}</th><th className="num">{t(L('Ways', 'Yol'))}</th><th className="num">P({t(L('point set', 'point olur'))})</th><th className="num">P({t(L('made before 7', '7’den önce gelir'))})</th><th className="num">{t(L('True odds', 'Gerçek oran'))}</th></tr></thead>
          <tbody>{c.points.map((x) => <tr key={x.p}><td>{x.p}</td><td className="num">{x.ways}</td><td className="num">{x.ways}/36</td><td className="num">{x.ways}/{x.ways + 6} = {x.make.toFixed(4)}</td><td className="num">{6 / x.ways === 2 ? '2 : 1' : 6 / x.ways === 1.5 ? '3 : 2' : '6 : 5'}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="facts">
        <div className="fact"><div className="k">Pass P({t(L('win', 'kazanç'))})</div><div className="v">244/495</div><div className="f">{c.pass.win.toFixed(4)}</div></div>
        <div className="fact bad"><div className="k">Pass EV</div><div className="v">−7/495</div><div className="f">{pc(c.pass.ev)} {t(L('per line bet', 'hat bahsi başına'))}</div></div>
        <div className="fact"><div className="k">Don’t Pass ({t(L('bar 12', '12 bar'))})</div><div className="v">{pc(c.dontPass.win, 2)} / {pc(c.dontPass.push, 2)} / {pc(c.dontPass.lose, 2)}</div><div className="f">{t(L('win / push / lose', 'kazanç / berabere / kayıp'))}</div></div>
        <div className="fact bad"><div className="k">Don’t Pass EV</div><div className="v">{pc(c.dontPass.evPerBet)}</div><div className="f">{t(L('per bet made', 'yapılan bahis başına'))} · {pc(c.dontPass.evPerDecision)} {t(L('per decision (pushes excluded)', 'karar başına (beraberlik hariç)'))}</div></div>
      </div>
      <label className="small row gap-s">{t(L('Free odds behind Pass', 'Pass arkasında serbest odds'))} <input className="input" style={{ width: 70 }} type="number" min={0} max={100} value={m} onChange={(e) => setM(Math.max(0, Math.min(100, +e.target.value || 0)))} /> ×</label>
      <Markdown text={`$$\\text{HA}_{\\text{per line bet}} = \\frac{7}{495} \\approx ${pc(lineLoss)} \\qquad \\text{HA}_{\\text{per total wagered}} = \\frac{7/495}{1 + ${m}\\cdot\\frac{24}{36}} \\approx ${pc(lineLoss / totalWagered)}$$`} />
      <div className="small muted">{t(L('Odds bets pay true odds, so their EV is 0: the expected loss stays 7/495 of the line bet; only the denominator (total wagered) grows. The odds bet is made only after a point is set (24/36 of decisions).', 'Odds bahisleri gerçek oranla öder, EV’leri 0’dır: beklenen kayıp hat bahsinin 7/495’i olarak kalır; yalnızca payda (toplam yatırılan) büyür. Odds bahsi sadece point belirlendikten sonra yapılır (kararların 24/36’sı).'))}</div>
      <button className="btn sm bk-ai" style={{ alignSelf: 'flex-start' }} onClick={() => setAi(!ai)}>✦ {t(L('Explain the result', 'Sonucu açıkla'))}</button>
      {ai && <AskAI context={`Craps calculator (app calculation, exact). Pass P(win)=244/495=${c.pass.win.toFixed(6)}, EV per line bet −7/495. Don't Pass bar 12: win ${c.dontPass.win.toFixed(6)}, push ${c.dontPass.push.toFixed(6)}, lose ${c.dontPass.lose.toFixed(6)}; EV per bet ${c.dontPass.evPerBet.toFixed(6)}, per decision ${c.dontPass.evPerDecision.toFixed(6)}. Odds ${m}x: HA per total wagered ${(lineLoss / totalWagered).toFixed(6)}.`} suggestions={[t(L('Why do odds bets lower the edge only per total wagered?', 'Odds bahisleri avantajı neden yalnızca toplam bahis başına düşürür?')), t(L('Why are there two EV figures for Don’t Pass?', 'Don’t Pass için neden iki EV var?'))]} />}
    </div>
  );
}
