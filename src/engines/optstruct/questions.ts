/**
 * Generated option exercises. Every answer, every solution line and every rationale number is computed
 * from the pricing / expiry engine for the generated instance, so the question library is effectively
 * unlimited and always correct. Text is English (the language of the source books).
 */
import { Rng } from '../../core/rng';
import { bsm } from '../fin/options';
import { normCdf } from '../../core/expr';
import { STRUCTS, STRUCT_BY_ID, isTimeSpread, type StructDef } from './catalog';
import { analyzeExpiry, linTex, makeInstance, netGreeks, pnlAt, STRIKE_LABELS, type Instance } from './analyze';

export type Answer =
  | { kind: 'num'; value: number; tol: number; unit?: string; unlimited?: boolean }
  | { kind: 'choice'; choices: string[]; correct: number };

export interface OQ {
  id: string;
  topic: QType;
  structId?: string;
  prompt: string; // markdown with $LaTeX$
  answer: Answer;
  solution: string[]; // worked steps
  rationale: string; // why it works / what it teaches
  inst?: Instance; // for payoff / greek charts
  level: number;
}

export type QType =
  | 'net' | 'contract-cost' | 'pnl-at' | 'max-profit' | 'max-loss' | 'breakeven' | 'identify-legs' | 'identify-payoff'
  | 'greek-sign' | 'net-delta' | 'delta-gamma' | 'theta-day' | 'vega-point'
  | 'intrinsic' | 'moneyness' | 'bsm-price' | 'parity' | 'hedge' | 'leverage';

export const STRUCT_QTYPES: QType[] = ['net', 'contract-cost', 'pnl-at', 'max-profit', 'max-loss', 'breakeven', 'identify-legs', 'identify-payoff', 'greek-sign', 'net-delta', 'delta-gamma', 'theta-day', 'vega-point'];
export const GENERAL_QTYPES: QType[] = ['intrinsic', 'moneyness', 'bsm-price', 'parity', 'hedge', 'leverage'];

export const QTYPE_NAME: Record<QType, [string, string]> = {
  net: ['Net premium', 'Net prim'], 'contract-cost': ['Cost of the position', 'Pozisyon maliyeti'], 'pnl-at': ['P&L at expiry', 'Vadede K/Z'],
  'max-profit': ['Maximum profit', 'Maksimum kâr'], 'max-loss': ['Maximum loss', 'Maksimum zarar'], breakeven: ['Breakeven', 'Başabaş'],
  'identify-legs': ['Name the structure (legs)', 'Yapıyı adlandır (bacaklar)'], 'identify-payoff': ['Name the structure (payoff)', 'Yapıyı adlandır (getiri)'],
  'greek-sign': ['Greek signs', 'Greek işaretleri'], 'net-delta': ['Position delta', 'Pozisyon deltası'], 'delta-gamma': ['Delta–gamma P&L', 'Delta–gamma K/Z'],
  'theta-day': ['One day of theta', 'Bir günlük theta'], 'vega-point': ['One vol point of vega', 'Bir vol puanı vega'],
  intrinsic: ['Intrinsic and time value', 'İçsel ve zaman değeri'], moneyness: ['ITM / ATM / OTM', 'ITM / ATM / OTM'], 'bsm-price': ['Black–Scholes price', 'Black–Scholes fiyatı'],
  parity: ['Put–call parity', 'Put–call paritesi'], hedge: ['Delta hedge', 'Delta hedge'], leverage: ['Option leverage', 'Opsiyon kaldıracı'],
};

/* ------------------------------------------------------------------------------------ helpers */

const m2 = (x: number) => (Math.abs(x) < 5e-10 ? '0.00' : x.toFixed(2));
const usd = (x: number) => `${x < 0 ? '−' : ''}\\$${Math.abs(x).toFixed(2)}`;
const legText = (inst: Instance) => inst.legs.map((l) => {
  if (l.kind === 'stock') return `- ${l.side > 0 ? 'Buy' : 'Sell short'} ${l.qty * inst.multiplier} shares at \\$${inst.S.toFixed(2)}`;
  const exp = l.far ? `${l.days}-day` : `${l.days}-day`;
  return `- ${l.side > 0 ? 'Buy' : 'Sell'} ${l.qty} ${exp} \\$${l.K} ${l.kind}${l.qty > 1 ? 's' : ''} at \\$${l.premium.toFixed(2)}`;
}).join('\n');
const legsGeneric = (s: StructDef) => s.legs.map((l) => (l.kind === 'stock' ? `${l.side > 0 ? 'long' : 'short'} ${l.qty * 100} shares` : `${l.side > 0 ? 'long' : 'short'} ${l.qty} ${l.far ? 'longer-dated ' : ''}${l.kind}${l.qty > 1 ? 's' : ''} at strike ${STRIKE_LABELS[l.k!]}`)).join(', ');
const strikeLine = (inst: Instance) => inst.strikes.map((k, i) => `${STRIKE_LABELS[i]} = ${k}`).join(', ');

function premiumSolution(inst: Instance): string[] {
  const parts = inst.legs.filter((l) => l.kind !== 'stock').map((l) => `${l.side > 0 ? '+' : '−'} ${l.qty > 1 ? `${l.qty} × ` : ''}${l.premium.toFixed(2)}`);
  return [
    'Paying for an option is a debit (+); receiving premium is a credit (−). Stock is not a premium.',
    `Net premium per share $P = ${parts.join(' ').replace(/^\+ /, '')} = ${m2(inst.net)}$ (${inst.net > 0 ? 'net debit' : inst.net < 0 ? 'net credit' : 'zero cost'}).`,
  ];
}

function expiryTable(inst: Instance): string {
  const a = analyzeExpiry(inst);
  const rows = a.points.map((p) => `| ${p.label.replace('S_T', '$S_T$')} | ${p.atV.toFixed(2)} | $${linTex(p.pnl)}$ | ${m2(p.pnlV)} |`).join('\n');
  return `| point | $S_T$ | P&L formula | P&L |\n|---|---|---|---|\n${rows}`;
}

function choices<T>(rng: Rng, correct: T, pool: T[], n = 4): { list: T[]; idx: number } {
  const others = rng.shuffle(pool.filter((x) => x !== correct)).slice(0, n - 1);
  const list = rng.shuffle([correct, ...others]);
  return { list, idx: list.indexOf(correct) };
}

const singleStructs = () => STRUCTS.filter((s) => !isTimeSpread(s));

/** structures that are allowed at a level (fewer legs first) */
function structPool(level: number): StructDef[] {
  const maxLegs = level <= 1 ? 1 : level === 2 ? 2 : level === 3 ? 3 : 4;
  return singleStructs().filter((s) => s.legs.length <= maxLegs);
}

/* ----------------------------------------------------------------------------- generators */

/** `bookInst` (optional): use a book example's exact strikes/premiums instead of a generated instance. */
export function genOQ(type: QType, seed: number, level = 3, structId?: string, bookInst?: Instance): OQ {
  const rng = new Rng(seed);
  const id = `${type}:${structId ?? ''}:${seed}:${level}`;
  const pickStruct = () => (structId ? STRUCT_BY_ID[structId] : rng.pick(structPool(level)));
  const round = level <= 1 ? 0.5 : level <= 2 ? 0.25 : 0.05;

  if ((STRUCT_QTYPES as string[]).includes(type)) {
    let s = bookInst ? bookInst.struct : pickStruct();
    if (!bookInst && isTimeSpread(s) && !['net', 'contract-cost', 'greek-sign', 'net-delta', 'delta-gamma', 'theta-day', 'vega-point', 'identify-legs'].includes(type)) s = rng.pick(singleStructs());
    const inst = bookInst ?? makeInstance(s.id, rng.int(1, 1e9), { round });
    const head = `**${s.name}** on a stock at \\$${inst.S.toFixed(2)}. Strikes: ${strikeLine(inst)}.\n\n${legText(inst)}`;
    const base = { id, topic: type, structId: s.id, inst, level };
    const a = isTimeSpread(s) ? null : analyzeExpiry(inst);

    switch (type) {
      case 'net':
        return { ...base, prompt: `${head}\n\nWhat is the **net premium per share**? Enter a debit as positive and a credit as negative.`, answer: { kind: 'num', value: inst.net, tol: 0.005 }, solution: premiumSolution(inst), rationale: 'Every structure starts with this number: a net debit is money at risk that has to be earned back; a net credit is money you keep only if the options you sold expire (mostly) worthless. All breakevens and maximum profit/loss formulas include it.' };
      case 'contract-cost': {
        const n = rng.int(1, level <= 2 ? 3 : 10);
        const v = inst.net * inst.multiplier * n;
        return { ...base, prompt: `${head}\n\nYou trade **${n}** of this structure (1 contract = ${inst.multiplier} shares). How much cash do you **pay** for the options (negative if you receive a credit)?`, answer: { kind: 'num', value: v, tol: 0.5, unit: '$' }, solution: [...premiumSolution(inst), `Per contract: ${m2(inst.net)} × ${inst.multiplier} = ${m2(inst.net * inst.multiplier)}.`, `For ${n}: ${m2(inst.net * inst.multiplier)} × ${n} = ${usd(v)}.`], rationale: 'Quotes are per share; each U.S. equity option contract covers 100 shares, so the cash amount is the per-share premium × 100 × number of contracts. Both books stress sizing in contracts the way you would size in shares.' };
      }
      case 'pnl-at': {
        const pts = [...inst.strikes, inst.S, ...inst.strikes.map((k) => k + rng.pick([-1, 1]) * inst.step * rng.pick([0.5, 1, 1.5]))].filter((x) => x > 0);
        const ST = +rng.pick(pts).toFixed(2);
        const v = a!.pnl(ST);
        const sol = [...premiumSolution(inst), `At expiry each option is worth only its intrinsic value: call $\\max(S_T - K, 0)$, put $\\max(K - S_T, 0)$.`,
          ...inst.legs.map((l) => (l.kind === 'stock' ? `Stock: ${l.side > 0 ? '+' : '−'}${l.qty} × (${ST} − ${inst.S.toFixed(2)}) = ${m2(l.side * l.qty * (ST - inst.S))}` : `${l.side > 0 ? 'Long' : 'Short'} ${l.qty} × ${l.K} ${l.kind}: intrinsic ${m2(l.kind === 'call' ? Math.max(ST - l.K!, 0) : Math.max(l.K! - ST, 0))} → ${m2(l.side * l.qty * (l.kind === 'call' ? Math.max(ST - l.K!, 0) : Math.max(l.K! - ST, 0)))}`)),
          `P&L = payoff − net premium = ${m2(v + inst.net)} − (${m2(inst.net)}) = **${m2(v)}** per share.`];
        return { ...base, prompt: `${head}\n\nAll options expire together. What is the **P&L per share** if the stock is at **\\$${ST}** at expiry?`, answer: { kind: 'num', value: v, tol: 0.005 }, solution: sol, rationale: 'Expiry P&L is the cleanest way to read a structure: add the intrinsic value of every leg with its sign, then subtract what you paid (or add what you received). The payoff diagram is just this calculation done for every price.' };
      }
      case 'max-profit':
      case 'max-loss': {
        const isP = type === 'max-profit';
        const ex = isP ? a!.maxProfit : a!.maxLoss;
        const unlimited = !Number.isFinite(ex.value);
        const value = unlimited ? Infinity : isP ? ex.value : -ex.value;
        const sol = [...premiumSolution(inst), 'At expiry the P&L is piecewise linear with kinks only at the strikes, so the extremes are at $S_T = 0$, at a strike, or "at infinity" if the line keeps rising/falling to the right.', expiryTable(inst),
          `Slope to the right of the highest strike: ${a!.slopeRight} per \\$1 of stock.`,
          unlimited ? `The slope is ${isP ? 'positive' : 'negative'}, so the ${isP ? 'profit' : 'loss'} keeps growing as the stock rises: **unlimited**.` : `${isP ? 'Largest' : 'Smallest'} value is at ${ex.at.replace('S_T', '$S_T$')}: ${isP ? 'max profit' : 'max loss'} $= ${isP ? linTex(ex.expr!) : linTex(Object.fromEntries(Object.entries(ex.expr!).map(([k, x]) => [k, -x])))} = ${m2(value)}$ per share (× 100 = ${usd(value * 100)} per contract).`];
        return { ...base, prompt: `${head}\n\nWhat is the **maximum ${isP ? 'profit' : 'loss'} per share** at expiry? ${isP ? '' : 'Enter the loss as a positive number. '}Type \`unlimited\` if there is no cap.`, answer: { kind: 'num', value, tol: 0.005, unlimited }, solution: sol, rationale: `Knowing the worst and best case before you trade is the first rule in both books. Here $P$ is the net premium (debit +, credit −) and the letters are the strikes, so the same formula works for any prices.` };
      }
      case 'breakeven': {
        const bes = a!.breakevens;
        if (!bes.length) return genOQ('pnl-at', seed + 1, level, structId, bookInst);
        const which = bes.length === 1 ? 0 : rng.int(0, bes.length - 1);
        const b = bes[which];
        const label = bes.length === 1 ? 'the breakeven' : which === 0 ? 'the **lower** breakeven' : which === bes.length - 1 ? 'the **upper** breakeven' : `breakeven #${which + 1} (from the bottom)`;
        const sol = [...premiumSolution(inst), expiryTable(inst), `A breakeven is where the P&L line crosses zero. On the segment where the sign changes, solve the linear equation.`, `Formula: $S_T = ${linTex(b.expr)} = ${m2(b.value)}$.`, bes.length > 1 ? `All breakevens: ${bes.map((x) => m2(x.value)).join(', ')}.` : ''];
        return { ...base, prompt: `${head}\n\nAt expiry, what is ${label} stock price?`, answer: { kind: 'num', value: b.value, tol: 0.005 }, solution: sol.filter(Boolean), rationale: 'The breakeven tells you how far the stock has to move (or how close it has to stay) just to get your premium back. Compare it with the current price and with the expected move implied by volatility.' };
      }
      case 'identify-legs': {
        const pool = STRUCTS.filter((x) => x.legs.length === s.legs.length || Math.abs(x.legs.length - s.legs.length) === 1).map((x) => x.name);
        const ch = choices(rng, s.name, [...new Set(pool)]);
        return { ...base, prompt: `Which structure is this? Strikes A < B < C < D.\n\n${legsGeneric(s)}${isTimeSpread(s) ? ' (the "longer-dated" leg expires later)' : ''}.`, answer: { kind: 'choice', choices: ch.list, correct: ch.idx }, solution: [`The legs ${legsGeneric(s)} define the **${s.name}**${s.aka ? ` (also: ${s.aka.join(', ')})` : ''}.`, `Outlook: ${s.view}.`], rationale: 'Recognising a structure from its legs is the first step to knowing its risk profile, breakevens and greeks without recomputing everything.' };
      }
      case 'identify-payoff': {
        const xs = [...new Set([0, ...inst.strikes, inst.strikes[inst.strikes.length - 1] + 2 * inst.step])].sort((x, y) => x - y);
        const table = `| $S_T$ | ${xs.map((x) => x.toFixed(0)).join(' | ')} |\n|---|${xs.map(() => '---').join('|')}|\n| P&L | ${xs.map((x) => m2(a!.pnl(x))).join(' | ')} |`;
        const pool = singleStructs().filter((x) => x.legs.filter((l) => l.kind !== 'stock').length >= 1).map((x) => x.name);
        const ch = choices(rng, s.name, pool);
        return { ...base, prompt: `The expiry P&L per share of a position (stock at \\$${inst.S.toFixed(2)}) is:\n\n${table}\n\nWhich structure produces this profile?`, answer: { kind: 'choice', choices: ch.list, correct: ch.idx }, solution: [`Read the shape: slope on each segment ${a!.slopes.join(', ')} (left to right).`, `That shape is the **${s.name}**: ${legsGeneric(s)}.`, expiryTable(inst)], rationale: 'Payoff shapes are the language of options: flat-up = long call type, V = long straddle, tent = short straddle or butterfly, ramps with a cap = verticals.' };
      }
      case 'greek-sign': {
        const g = netGreeks(inst);
        const greek = rng.pick(['delta', 'gamma', 'theta', 'vega'] as const);
        const v = g[greek];
        const scale = greek === 'delta' ? 0.02 : greek === 'gamma' ? 0.001 : greek === 'theta' ? 0.0005 : 0.002;
        const correct = Math.abs(v) < scale ? 2 : v > 0 ? 0 : 1;
        const meaning: Record<string, string> = { delta: 'how the position value changes with the stock price', gamma: 'how delta changes as the stock moves (convexity)', theta: 'value lost or gained each day that passes', vega: 'sensitivity to a 1-point rise in implied volatility' };
        return { ...base, prompt: `${head}\n\nRight now (${inst.days} days to expiry, IV ${(inst.iv * 100).toFixed(0)}%), what is the sign of the position's **${greek}**?`, answer: { kind: 'choice', choices: ['positive', 'negative', 'about zero'], correct }, solution: [`Net ${greek} per share = Σ (side × quantity × leg ${greek}) = **${v.toFixed(4)}**.`, `Per contract: ${(v * 100).toFixed(2)}.`, ...inst.legs.filter((l) => l.kind !== 'stock').map((l) => { const x = bsm({ S: inst.S, K: l.K!, T: l.days / 365, r: inst.r, q: 0, sigma: l.iv, type: l.kind as 'call' | 'put' }); const gv = greek === 'delta' ? x.delta : greek === 'gamma' ? x.gamma : greek === 'theta' ? x.thetaPerDay : x.vegaPerPoint; return `${l.side > 0 ? '+' : '−'}${l.qty} × ${l.K} ${l.kind}: ${greek} ${gv.toFixed(4)}`; })], rationale: `${greek[0].toUpperCase() + greek.slice(1)} measures ${meaning[greek]}. Long options are long gamma and vega and pay theta; short options are the opposite. A structure's sign is the sum over its legs.` };
      }
      case 'net-delta': {
        const g = netGreeks(inst);
        const n = rng.int(1, 5);
        const v = g.delta * 100 * n;
        return { ...base, prompt: `${head}\n\nYou hold **${n}** of this structure. What is the **position delta** in share-equivalents (Black–Scholes, r = ${(inst.r * 100).toFixed(0)}%)?`, answer: { kind: 'num', value: v, tol: Math.max(1, Math.abs(v) * 0.02) }, solution: [...inst.legs.map((l) => { if (l.kind === 'stock') return `Stock: delta ${l.side * l.qty} per share`; const x = bsm({ S: inst.S, K: l.K!, T: l.days / 365, r: inst.r, q: 0, sigma: l.iv, type: l.kind }); return `${l.side > 0 ? '+' : '−'}${l.qty} × ${l.K} ${l.kind} (${l.days}d): delta ${x.delta.toFixed(3)}`; }), `Net per share: ${g.delta.toFixed(4)} → × 100 × ${n} = **${v.toFixed(1)}** shares.`], rationale: 'Position delta tells you how many shares your option position behaves like right now. A position delta of +40 gains about $40 for a $1 rise in the stock.' };
      }
      case 'delta-gamma': {
        const g = netGreeks(inst);
        const dS = +(rng.pick([-1, 1]) * inst.S * rng.pick([0.02, 0.03, 0.05])).toFixed(2);
        const approx = (g.delta * dS + 0.5 * g.gamma * dS * dS) * 100;
        const exact = pnlAt(inst, inst.S + dS, 0) * 100;
        return { ...base, prompt: `${head}\n\nPer contract, the position has delta ${(g.delta * 100).toFixed(2)} and gamma ${(g.gamma * 100).toFixed(3)}. The stock **instantly** moves by ${dS > 0 ? '+' : ''}${dS}. Using delta and gamma, estimate the P&L per contract.`, answer: { kind: 'num', value: approx, tol: Math.max(0.5, Math.abs(approx) * 0.01) }, solution: [`$\\Delta P \\approx \\Delta\\,dS + \\tfrac12\\Gamma\\,dS^2$`, `$= ${(g.delta * 100).toFixed(2)} \\times ${dS} + \\tfrac12 \\times ${(g.gamma * 100).toFixed(3)} \\times ${dS}^2 = ${approx.toFixed(2)}$`, `Full repricing with Black–Scholes gives ${exact.toFixed(2)}; the difference comes from higher-order terms.`], rationale: 'Delta is the first-order sensitivity, gamma the curvature. For small moves the second-order Taylor approximation is very accurate; long-gamma positions gain on moves in either direction, short-gamma positions lose.' };
      }
      case 'theta-day': {
        const g = netGreeks(inst);
        return { ...base, prompt: `${head}\n\nIf one day passes and nothing else changes, about how much does the position gain or lose **per contract**?`, answer: { kind: 'num', value: g.theta * 100, tol: Math.max(0.2, Math.abs(g.theta * 100) * 0.03) }, solution: [`Theta per day per share = ${g.theta.toFixed(4)} (sum over legs).`, `Per contract: × 100 = **${(g.theta * 100).toFixed(2)}**.`], rationale: 'Time decay hurts option buyers and helps option sellers, and it accelerates in the final month — the reason both books prefer selling short-dated premium and buying longer-dated options.' };
      }
      case 'vega-point': {
        const g = netGreeks(inst);
        return { ...base, prompt: `${head}\n\nImplied volatility rises by 1 percentage point on every leg. About how much does the position gain or lose **per contract**?`, answer: { kind: 'num', value: g.vega * 100, tol: Math.max(0.2, Math.abs(g.vega * 100) * 0.03) }, solution: [`Vega per share (per vol point) = ${g.vega.toFixed(4)}.`, `Per contract: × 100 = **${(g.vega * 100).toFixed(2)}**.`], rationale: 'Net-long-option structures are long vega (they like rising implied volatility), net-short structures are short vega. Overby lists the desired implied-volatility direction for every play for this reason.' };
      }
    }
  }

  // ------------------------------------------------------------------------- general option maths
  const S = rng.pick([25, 40, 48, 50, 62, 75, 100, 120]) + rng.pick([0, 0.5, 1.25, -0.75]);
  const K = Math.round(S / 5) * 5 + rng.pick([-10, -5, 0, 5, 10]);
  const t = rng.pick(['call', 'put'] as const);
  return genGeneral(t, rng, S, K, id, level, type);
}

function genGeneral(t: 'call' | 'put', rng: Rng, S: number, K: number, id: string, level: number, type: QType): OQ {
  const base = { id, topic: type, level };
  switch (type) {
    case 'intrinsic': {
      const T = rng.pick([30, 60, 90]) / 365, iv = rng.pick([0.25, 0.35]);
      const prem = Math.round(bsm({ S, K, T, r: 0.02, q: 0, sigma: iv, type: t }).price * 20) / 20;
      const intr = t === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0);
      const ask = rng.pick(['intrinsic', 'time'] as const);
      const v = ask === 'intrinsic' ? intr : prem - intr;
      return { ...base, prompt: `A \\$${K} **${t}** trades at \\$${prem.toFixed(2)} while the stock is at \\$${S.toFixed(2)}. What is its **${ask} value** per share?`, answer: { kind: 'num', value: v, tol: 0.005 }, solution: [`Intrinsic value = ${t === 'call' ? '$\\max(S - K, 0)$' : '$\\max(K - S, 0)$'} = ${intr.toFixed(2)}.`, `Time (extrinsic) value = premium − intrinsic = ${prem.toFixed(2)} − ${intr.toFixed(2)} = ${(prem - intr).toFixed(2)}.`], rationale: 'Only intrinsic value survives to expiry; the time value is what decays (theta) and what implied volatility inflates or deflates. Out-of-the-money options are all time value.' };
    }
    case 'moneyness': {
      const m = t === 'call' ? (S > K ? 0 : S === K ? 1 : 2) : S < K ? 0 : S === K ? 1 : 2;
      return { ...base, prompt: `The stock is at \\$${S.toFixed(2)}. Is the \\$${K} **${t}** in, at or out of the money?`, answer: { kind: 'choice', choices: ['in the money (ITM)', 'at the money (ATM)', 'out of the money (OTM)'], correct: m }, solution: [t === 'call' ? 'A call is ITM when the stock is above the strike, OTM when below.' : 'A put is ITM when the stock is below the strike, OTM when above.', `Here S = ${S.toFixed(2)}, K = ${K}: ${['ITM', 'ATM', 'OTM'][m]}.`], rationale: 'Moneyness drives delta (ITM options behave more like stock), how much intrinsic value there is, and how fast the option decays.' };
    }
    case 'bsm-price': {
      const T = rng.pick([0.25, 0.5, 1]), r = rng.pick([0.02, 0.04, 0.05]), sig = rng.pick([0.2, 0.25, 0.3, 0.4]);
      const sq = sig * Math.sqrt(T);
      const d1 = (Math.log(S / K) + (r + sig * sig / 2) * T) / sq, d2 = d1 - sq;
      const r4 = (x: number) => Math.round(x * 10000) / 10000;
      const Nd1 = r4(normCdf(t === 'call' ? d1 : -d1)), Nd2 = r4(normCdf(t === 'call' ? d2 : -d2)), disc = r4(Math.exp(-r * T));
      const price = t === 'call' ? S * Nd1 - K * disc * Nd2 : K * disc * Nd2 - S * Nd1;
      return { ...base, prompt: `Price a European **${t}** with Black–Scholes: $S = ${S}$, $K = ${K}$, $T = ${T}$ years, $r = ${r}$, $\\sigma = ${sig}$, no dividends.\n\nGiven: $d_1 = ${d1.toFixed(4)}$, $d_2 = ${d2.toFixed(4)}$, $N(${t === 'call' ? '' : '-'}d_1) = ${Nd1}$, $N(${t === 'call' ? '' : '-'}d_2) = ${Nd2}$, $e^{-rT} = ${disc}$.`, answer: { kind: 'num', value: price, tol: 0.01 }, solution: [t === 'call' ? '$C = S\\,N(d_1) - K e^{-rT} N(d_2)$' : '$P = K e^{-rT} N(-d_2) - S\\,N(-d_1)$', t === 'call' ? `$= ${S} \\times ${Nd1} - ${K} \\times ${disc} \\times ${Nd2} = ${price.toFixed(4)}$` : `$= ${K} \\times ${disc} \\times ${Nd2} - ${S} \\times ${Nd1} = ${price.toFixed(4)}$`, `($d_1 = \\frac{\\ln(S/K) + (r + \\sigma^2/2)T}{\\sigma\\sqrt T}$, $d_2 = d_1 - \\sigma\\sqrt T$.)`], rationale: 'The call is the discounted expected payoff under the risk-neutral measure: $N(d_2)$ is the risk-neutral probability of finishing in the money and $N(d_1)$ is the call delta.' };
    }
    case 'parity': {
      const T = rng.pick([0.25, 0.5, 1]), r = rng.pick([0.02, 0.04, 0.05]), sig = rng.pick([0.2, 0.3]);
      const c = Math.round(bsm({ S, K, T, r, q: 0, sigma: sig, type: 'call' }).price * 100) / 100;
      const disc = Math.round(Math.exp(-r * T) * 10000) / 10000;
      const p = c - S + K * disc;
      const askPut = rng.bool();
      const pp = Math.round(p * 100) / 100;
      return { ...base, prompt: askPut ? `European options, no dividends: $S = ${S}$, $K = ${K}$, $e^{-rT} = ${disc}$. The call trades at \\$${c.toFixed(2)}. What must the **put** be worth?` : `European options, no dividends: $S = ${S}$, $K = ${K}$, $e^{-rT} = ${disc}$. The put trades at \\$${pp.toFixed(2)}. What must the **call** be worth?`, answer: { kind: 'num', value: askPut ? p : pp + S - K * disc, tol: 0.01 }, solution: ['$C - P = S - K e^{-rT}$', askPut ? `$P = C - S + K e^{-rT} = ${c} - ${S} + ${K} \\times ${disc} = ${p.toFixed(4)}$` : `$C = P + S - K e^{-rT} = ${pp} + ${S} - ${K} \\times ${disc} = ${(pp + S - K * disc).toFixed(4)}$`], rationale: 'A long call plus a short put (same strike and expiry) is synthetic stock financed by borrowing the strike. If the prices broke parity, a conversion or reversal would lock in a riskless profit — which is why market makers keep them aligned.' };
    }
    case 'hedge': {
      const n = rng.int(1, 20), d = Math.round(rng.next() * 90 + 5) / 100, side = rng.pick([1, -1]);
      const shares = -side * n * 100 * (t === 'call' ? d : -d);
      return { ...base, prompt: `You are **${side > 0 ? 'long' : 'short'} ${n}** ${t} contracts with delta ${t === 'call' ? d.toFixed(2) : (-d).toFixed(2)} each. How many shares must you trade to be delta-neutral? (Positive = buy, negative = sell.)`, answer: { kind: 'num', value: shares, tol: 0.5 }, solution: [`Position delta = ${side > 0 ? '+' : '−'}${n} × 100 × ${t === 'call' ? d.toFixed(2) : (-d).toFixed(2)} = ${(-shares).toFixed(0)} shares.`, `Trade the opposite: ${shares > 0 ? 'buy' : 'sell'} ${Math.abs(shares).toFixed(0)} shares.`], rationale: 'Delta-neutral hedging removes the first-order directional exposure so that what is left is gamma, theta and vega — the basis of trading volatility rather than direction (Passarelli).' };
    }
    case 'leverage': {
      const T = 0.5, sig = 0.3, Kc = Math.round(S / 5) * 5;
      const c = Math.round(bsm({ S, K: Kc, T, r: 0.02, q: 0, sigma: sig, type: 'call' }).price * 100) / 100;
      const move = rng.pick([0.05, 0.1, 0.15, 0.2]);
      const ST = +(S * (1 + move)).toFixed(2);
      const optRet = (Math.max(ST - Kc, 0) - c) / c;
      return { ...base, prompt: `The stock is at \\$${S.toFixed(2)}. A \\$${Kc} call costs \\$${c.toFixed(2)}. At expiry the stock is at \\$${ST}. What is the **percentage return** on the call (enter e.g. 45 for 45%)?`, answer: { kind: 'num', value: optRet * 100, tol: 0.5 }, solution: [`Call value at expiry = max(${ST} − ${Kc}, 0) = ${Math.max(ST - Kc, 0).toFixed(2)}.`, `Return = (${Math.max(ST - Kc, 0).toFixed(2)} − ${c.toFixed(2)}) / ${c.toFixed(2)} = ${(optRet * 100).toFixed(1)}%.`, `The stock returned ${(move * 100).toFixed(0)}%.`], rationale: 'Options give leverage: a small move in the stock is a large percentage move in the option — in both directions. Cohen and Overby both warn not to let that leverage tempt you into trading more contracts than the shares you would normally hold.' };
    }
  }
  throw new Error(`unknown question type ${type}`);
}

/** parse and check an answer; accepts "unlimited" for unbounded results and comma decimals */
export function checkOQ(q: OQ, raw: string | number): boolean {
  if (q.answer.kind === 'choice') return raw === q.answer.correct;
  const s = String(raw).trim().toLowerCase().replace(',', '.').replace('−', '-').replace('$', '').replace('%', '');
  if (q.answer.unlimited) return ['unlimited', 'inf', 'infinity', '∞', 'sınırsız', 'sinirsiz', 'unlimited.', 'uncapped'].includes(s);
  const v = Number(s);
  return Number.isFinite(v) && Math.abs(v - q.answer.value) <= q.answer.tol + 1e-9;
}

export const answerText = (q: OQ): string => (q.answer.kind === 'choice' ? q.answer.choices[q.answer.correct] : q.answer.unlimited ? 'unlimited' : q.answer.value.toFixed(Math.abs(q.answer.value) >= 100 ? 2 : 4).replace(/0+$/, '').replace(/\.$/, ''));
