/**
 * Live calculators ("Try it yourself", 31 Dec 2026): move a slider and watch the probability, the house edge or the
 * expectation change, with the formula written out with your numbers. Exact maths only (the same formulas as the
 * drill engine); shown on the game module pages and on the Tools page.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { L, useT } from '../../i18n';
import { Markdown } from './Markdown';
import { nCr } from '../../engines/gamble/math';

export type ExplorerId = 'roulette-edge' | 'martingale' | 'craps-point' | 'bj-natural' | 'poker-outs' | 'binomial' | 'ev' | 'odds' | 'kelly' | 'ruin';
export const EXPLORER_TITLE: Record<ExplorerId, L> = {
  'roulette-edge': L('Roulette: zeros and the house edge', 'Rulet: sıfırlar ve kasa avantajı'),
  martingale: L('Martingale: how a doubling series ends', 'Martingale: ikiye katlama serisi nasıl biter'),
  'craps-point': L('Craps: making the point', 'Craps: puanı yapmak'),
  'bj-natural': L('Blackjack: a natural with d decks', 'Blackjack: d desteyle natural'),
  'poker-outs': L('Hold’em: outs → chance to hit', 'Hold’em: out → tutma şansı'),
  binomial: L('Binomial: k wins in n bets', 'Binom: n bahiste k kazanç'),
  ev: L('Expected value of a bet', 'Bir bahsin beklenen değeri'),
  odds: L('Odds formats ⇄ probability', 'Oran biçimleri ⇄ olasılık'),
  kelly: L('Kelly: how much of the bankroll', 'Kelly: kasanın ne kadarı'),
  ruin: L('Gambler’s ruin: reach the target or go broke', 'İflas: hedefe ulaş ya da batır'),
};
/** which live calculators belong to a game group */
export const GROUP_EXPLORERS: Record<string, ExplorerId[]> = {
  prob: ['ev', 'binomial'], combi: ['binomial'], roulette: ['roulette-edge', 'martingale'], craps: ['craps-point'], baccarat: ['ev'],
  blackjack: ['bj-natural'], holdem: ['poker-outs'], omaha: ['poker-outs'], betting: ['odds', 'kelly', 'ruin'],
};

const f = (x: number, d = 4) => (Number.isFinite(x) ? (+x.toFixed(d)).toString() : '—');
const pc = (x: number, d = 2) => `${(100 * x).toFixed(d)}%`;

function Slider({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show?: string }) {
  return (
    <label className="ex-sl">
      <span className="ex-sl-l">{label} <b className="mono">{show ?? value}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}
function Out({ rows }: { rows: [string, string][] }) {
  return <div className="ex-out">{rows.map(([k, v]) => <div key={k}><span>{k}</span><b className="mono">{v}</b></div>)}</div>;
}
function Bars({ xs, hi }: { xs: number[]; hi?: (i: number) => boolean }) {
  const m = Math.max(...xs, 1e-12);
  return <div className="ex-bars" aria-hidden>{xs.map((x, i) => <i key={i} className={hi?.(i) ? 'hi' : ''} style={{ height: `${Math.max(2, (100 * x) / m)}%` }} />)}</div>;
}

export function Explorer({ id }: { id: ExplorerId }) {
  const t = useT();
  const tr = (en: string, trs: string) => t(L(en, trs));
  let body: ReactNode = null;
  // one state bag per explorer
  const [a, setA] = useState(() => ({ z: 1, k: 1, base: 10, n: 6, p: 0.4737, pt: 6, d: 6, o: 9, cards: 2, bn: 10, bp: 0.5, bk: 5, ep: 0.45, eb: 1, dec: 2.5, kp: 0.55, kb: 1, ri: 50, rN: 100, rp: 0.4737 }));
  const set = (k: keyof typeof a) => (v: number) => setA((x) => ({ ...x, [k]: v }));
  const binom = useMemo(() => Array.from({ length: a.bn + 1 }, (_, k) => nCr(a.bn, k) * a.bp ** k * (1 - a.bp) ** (a.bn - k)), [a.bn, a.bp]);

  if (id === 'roulette-edge') {
    const N = 36 + a.z, pay = 36 / a.k - 1, p = a.k / N, ha = a.z / N, fair = N / a.k - 1;
    body = <>
      <Slider label={tr('Zeros on the wheel', 'Çarktaki sıfır')} value={a.z} min={1} max={3} onChange={set('z')} />
      <Slider label={tr('Numbers covered', 'Kapsanan sayı')} value={[1, 2, 3, 4, 6, 12, 18].indexOf(a.k)} min={0} max={6} onChange={(i) => set('k')([1, 2, 3, 4, 6, 12, 18][i])} show={String(a.k)} />
      <Out rows={[[tr('Pays', 'Öder'), `${pay} : 1`], [tr('P(win)', 'P(kazanç)'), pc(p)], [tr('Fair payout', 'Adil ödeme'), `${f(fair, 3)} : 1`], [tr('House edge', 'Kasa avantajı'), pc(ha)], [tr('Expected loss per 100', '100 başına beklenen kayıp'), f(100 * ha, 2)]]} />
      <Markdown text={`$$HA = \\frac{z}{36 + z} = \\frac{${a.z}}{${N}} \\approx ${f(100 * ha, 2)}\\%$$`} />
      <p className="small muted">{tr('The edge does not depend on the bet: every standard bet pays as if the zeros were not there.', 'Avantaj bahse bağlı değil: her standart bahis, sıfırlar yokmuş gibi öder.')}</p>
    </>;
  } else if (id === 'martingale') {
    const q = 1 - a.p, bust = q ** a.n, loss = a.base * (2 ** a.n - 1), ev = (1 - bust) * a.base - bust * loss;
    body = <>
      <Slider label={tr('Base bet', 'Başlangıç bahsi')} value={a.base} min={1} max={100} onChange={set('base')} />
      <Slider label={tr('Doublings you can afford', 'Karşılayabildiğin katlama')} value={a.n} min={1} max={12} onChange={set('n')} />
      <Slider label={tr('P(win) per bet', 'Bahis başına P(kazanç)')} value={a.p} min={0.4} max={0.5} step={0.0001} onChange={set('p')} show={f(a.p)} />
      <Out rows={[[tr('P(the whole series fails)', 'P(serinin tamamı batar)'), pc(bust, 3)], [tr('Loss when it fails', 'Batınca kayıp'), f(loss, 0)], [tr('Win when it works', 'Tutunca kazanç'), f(a.base, 0)], [tr('Expected result per series', 'Seri başına beklenen sonuç'), f(ev, 3)]]} />
      <Markdown text={`$$E = (1 - q^{n})\\,b - q^{n}\\,b\\,(2^{n} - 1),\\quad q^{n} = ${f(q, 4)}^{${a.n}} = ${f(bust, 5)}$$`} />
      <p className="small muted">{tr('Many small wins, one rare large loss; with p < ½ the expectation stays negative.', 'Çok sayıda küçük kazanç, nadir ama büyük bir kayıp; p < ½ iken beklenti negatif kalır.')}</p>
    </>;
  } else if (id === 'craps-point') {
    const w = { 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3 }[a.pt as 4]!, p = w / (w + 6);
    body = <>
      <Slider label={tr('Point', 'Puan')} value={[4, 5, 6, 8, 9, 10].indexOf(a.pt)} min={0} max={5} onChange={(i) => set('pt')([4, 5, 6, 8, 9, 10][i])} show={String(a.pt)} />
      <Out rows={[[tr('Ways to roll it', 'Atılma yolu'), String(w)], [tr('Ways to roll a 7', '7 atılma yolu'), '6'], [tr('P(point before 7)', 'P(7’den önce puan)'), pc(p)], [tr('True odds (odds bet pays)', 'Gerçek oran (odds bahsi öder)'), (() => { const g = w === 3 ? 3 : w === 4 ? 2 : 1; return `${6 / g} : ${w / g}`; })()]]} />
      <Markdown text={`$$P = \\frac{w}{w + 6} = \\frac{${w}}{${w + 6}} \\approx ${f(p, 4)}$$`} />
      <p className="small muted">{tr('Only the point and the 7 matter: all other rolls are ignored.', 'Yalnızca puan ve 7 önemli: diğer atışlar yok sayılır.')}</p>
    </>;
  } else if (id === 'bj-natural') {
    const n = 52 * a.d, p = 2 * ((4 * a.d) / n) * ((16 * a.d) / (n - 1));
    body = <>
      <Slider label={tr('Decks', 'Deste')} value={a.d} min={1} max={8} onChange={set('d')} />
      <Out rows={[[tr('P(natural)', 'P(natural)'), pc(p, 3)], [tr('About one in', 'Yaklaşık şu kadarda bir'), f(1 / p, 1)]]} />
      <Markdown text={`$$P = 2 \\cdot \\frac{4d}{52d} \\cdot \\frac{16d}{52d - 1} = 2 \\cdot \\frac{${4 * a.d}}{${n}} \\cdot \\frac{${16 * a.d}}{${n - 1}} \\approx ${f(p, 5)}$$`} />
      <p className="small muted">{tr('More decks make a natural slightly less likely: the second card is a little less likely to complete it.', 'Deste arttıkça natural biraz azalır: ikinci kartın tamamlama şansı hafifçe düşer.')}</p>
    </>;
  } else if (id === 'poker-outs') {
    const ex = a.cards === 2 ? 1 - nCr(47 - a.o, 2) / nCr(47, 2) : a.o / 46, rule = (a.cards === 2 ? 4 : 2) * a.o / 100;
    body = <>
      <Slider label={tr('Outs', 'Out')} value={a.o} min={1} max={21} onChange={set('o')} />
      <Slider label={tr('Cards to come', 'Gelecek kart')} value={a.cards} min={1} max={2} onChange={set('cards')} show={a.cards === 2 ? tr('2 (flop → river)', '2 (floptan river’a)') : tr('1 (turn → river)', '1 (turn’den river’a)')} />
      <Out rows={[[tr('Exact', 'Kesin'), pc(ex)], [tr(`Rule of ${a.cards === 2 ? 4 : 2}`, `${a.cards === 2 ? 4 : 2} kuralı`), pc(Math.min(rule, 1), 0)], [tr('Odds against', 'Aleyhte oran'), `${f((1 - ex) / ex, 2)} : 1`]]} />
      <Markdown text={a.cards === 2 ? `$$P = 1 - \\frac{\\binom{${47 - a.o}}{2}}{\\binom{47}{2}} = 1 - \\frac{${nCr(47 - a.o, 2)}}{1081} \\approx ${f(ex, 4)}$$` : `$$P = \\frac{${a.o}}{46} \\approx ${f(ex, 4)}$$`} />
      <p className="small muted">{tr('The rule of 2 and 4 is close for a few outs and too high with many.', '2 ve 4 kuralı az out’ta yakın, çok out’ta fazla çıkar.')}</p>
    </>;
  } else if (id === 'binomial') {
    const pk = binom[a.bk] ?? 0, ge = binom.slice(a.bk).reduce((x, y) => x + y, 0);
    body = <>
      <Slider label="n" value={a.bn} min={1} max={30} onChange={(v) => setA((x) => ({ ...x, bn: v, bk: Math.min(x.bk, v) }))} />
      <Slider label="p" value={a.bp} min={0.01} max={0.99} step={0.01} onChange={set('bp')} show={f(a.bp, 2)} />
      <Slider label="k" value={a.bk} min={0} max={a.bn} onChange={set('bk')} />
      <Bars xs={binom} hi={(i) => i >= a.bk} />
      <Out rows={[['P(X = k)', pc(pk)], ['P(X ≥ k)', pc(ge)], [tr('Mean np', 'Ortalama np'), f(a.bn * a.bp, 2)]]} />
      <Markdown text={`$$P(X = ${a.bk}) = \\binom{${a.bn}}{${a.bk}}\\, ${f(a.bp, 2)}^{${a.bk}}\\, ${f(1 - a.bp, 2)}^{${a.bn - a.bk}} \\approx ${f(pk, 4)}$$`} />
    </>;
  } else if (id === 'ev') {
    const ev = a.ep * a.eb - (1 - a.ep), be = 1 / (1 + a.eb);
    body = <>
      <Slider label={tr('P(win)', 'P(kazanç)')} value={a.ep} min={0.01} max={0.99} step={0.01} onChange={set('ep')} show={f(a.ep, 2)} />
      <Slider label={tr('Pays (net, x : 1)', 'Öder (net, x : 1)')} value={a.eb} min={0.1} max={35} step={0.1} onChange={set('eb')} show={f(a.eb, 1)} />
      <Out rows={[[tr('EV per 1 staked', '1 birim başına BD'), f(ev, 4)], [tr('Break-even P(win)', 'Başabaş P(kazanç)'), pc(be)], [ev < 0 ? tr('House edge', 'Kasa avantajı') : tr('Player edge', 'Oyuncu avantajı'), pc(Math.abs(ev))]]} />
      <Markdown text={`$$E = p\\,b - (1 - p) = ${f(a.ep, 2)} \\cdot ${f(a.eb, 1)} - ${f(1 - a.ep, 2)} = ${f(ev, 4)}$$`} />
    </>;
  } else if (id === 'odds') {
    const d = a.dec, p = 1 / d, frac = d - 1, am = d >= 2 ? `+${Math.round(100 * (d - 1))}` : `−${Math.round(100 / (d - 1))}`;
    body = <>
      <Slider label={tr('Decimal odds', 'Ondalık oran')} value={a.dec} min={1.05} max={11} step={0.05} onChange={set('dec')} show={f(a.dec, 2)} />
      <Out rows={[[tr('Implied probability', 'Zımni olasılık'), pc(p)], [tr('Fractional (net)', 'Kesirli (net)'), `${f(frac, 2)} / 1`], [tr('American', 'Amerikan'), am]]} />
      <Markdown text={`$$p = \\frac{1}{d} = \\frac{1}{${f(d, 2)}} \\approx ${f(p, 4)},\\qquad \\text{${tr('fractional', 'kesirli')}} = d - 1 = ${f(frac, 2)}$$`} />
      <p className="small muted">{tr('American: +A means A won per 100 staked (d ≥ 2); −A means stake A to win 100 (d < 2).', 'Amerikan: +A, 100’e A kazanç demek (d ≥ 2); −A, 100 kazanmak için A yatır demek (d < 2).')}</p>
    </>;
  } else if (id === 'kelly') {
    const q = 1 - a.kp, fk = (a.kb * a.kp - q) / a.kb;
    body = <>
      <Slider label={tr('Your P(win)', 'Senin P(kazanç)')} value={a.kp} min={0.01} max={0.99} step={0.01} onChange={set('kp')} show={f(a.kp, 2)} />
      <Slider label={tr('Pays (net, b : 1)', 'Öder (net, b : 1)')} value={a.kb} min={0.1} max={10} step={0.1} onChange={set('kb')} show={f(a.kb, 1)} />
      <Out rows={[[tr('Kelly fraction', 'Kelly oranı'), fk > 0 ? pc(fk) : tr('0 — no edge, no bet', '0 — avantaj yok, bahis yok')], [tr('Half Kelly', 'Yarım Kelly'), fk > 0 ? pc(fk / 2) : '0']]} />
      <Markdown text={`$$f^{*} = \\frac{b\\,p - q}{b} = \\frac{${f(a.kb, 1)} \\cdot ${f(a.kp, 2)} - ${f(q, 2)}}{${f(a.kb, 1)}} = ${f(fk, 4)}$$`} />
      <p className="small muted">{tr('A negative fraction means the bet has no edge for you: the answer is not to bet.', 'Negatif oran, bahsin sana avantaj sağlamadığı anlamına gelir: cevap oynamamak.')}</p>
    </>;
  } else if (id === 'ruin') {
    const r = (1 - a.rp) / a.rp, win = Math.abs(a.rp - 0.5) < 1e-9 ? a.ri / a.rN : (1 - r ** a.ri) / (1 - r ** a.rN);
    body = <>
      <Slider label={tr('You start with', 'Başlangıç')} value={a.ri} min={1} max={a.rN - 1} onChange={set('ri')} />
      <Slider label={tr('Target', 'Hedef')} value={a.rN} min={a.ri + 1} max={200} onChange={set('rN')} />
      <Slider label={tr('P(win) per 1-unit bet', '1 birimlik bahiste P(kazanç)')} value={a.rp} min={0.4} max={0.6} step={0.0001} onChange={set('rp')} show={f(a.rp)} />
      <Out rows={[[tr('P(reach the target)', 'P(hedefe ulaş)'), pc(win)], [tr('P(go broke)', 'P(batır)'), pc(1 - win)]]} />
      <Markdown text={Math.abs(a.rp - 0.5) < 1e-9 ? `$$P = \\frac{i}{N} = \\frac{${a.ri}}{${a.rN}}$$` : `$$P = \\frac{1 - (q/p)^{i}}{1 - (q/p)^{N}},\\quad \\frac{q}{p} = ${f(r, 4)} \\;\\Rightarrow\\; P \\approx ${f(win, 4)}$$`} />
      <p className="small muted">{tr('Against even a small edge, a far target is almost never reached with small bets.', 'Küçük bir aleyhte avantajda bile, küçük bahislerle uzak bir hedefe neredeyse hiç ulaşılmaz.')}</p>
    </>;
  }
  return <div className="ex-body">{body}</div>;
}

/** a panel with the live calculators of a group, as tabs */
export function ExplorerPanel({ ids, title, initial }: { ids: ExplorerId[]; title?: L; initial?: string }) {
  const t = useT();
  const [cur, setCur] = useState<ExplorerId>(initial && (ids as string[]).includes(initial) ? (initial as ExplorerId) : ids[0]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (initial && (ids as string[]).includes(initial)) box.current?.scrollIntoView({ block: 'start' }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ids.length) return null;
  return (
    <section className="panel ex-panel" ref={box}>
      <h3><SlidersHorizontal size={16} /> {t(title ?? L('Try it yourself — live calculator', 'Kendin dene — canlı hesap'))}</h3>
      {ids.length > 1 && <div className="row wrap gap-s ex-tabs">{ids.map((x) => <button key={x} className={`chip ${x === cur ? 'on' : ''}`} onClick={() => setCur(x)}>{t(EXPLORER_TITLE[x])}</button>)}</div>}
      {ids.length === 1 && <div className="small muted">{t(EXPLORER_TITLE[cur])}</div>}
      <Explorer key={cur} id={cur} />
    </section>
  );
}
