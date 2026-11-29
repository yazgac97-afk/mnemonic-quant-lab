/**
 * Multi-stage challenges. Each stage's expected answer is computed twice: from the correct earlier
 * values and from YOUR earlier answers, so a carried-forward error is recognised instead of being
 * penalised again at every later stage.
 */
import type { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';
import type { ExhibitData } from '../math/types';

export interface Stage { prompt: L; unit: 'TRY' | 'pct' | 'plain'; tol: number; how: L[]; calc: (prev: number[]) => number }
export interface Challenge { id: string; level: number; scenario: L; exhibit: ExhibitData; stages: Stage[] }
export type StageVerdict = 'correct' | 'carried' | 'wrong';

export function grade(stages: Stage[], answers: number[]): { verdicts: StageVerdict[]; truth: number[] } {
  const truth: number[] = [];
  stages.forEach((s) => truth.push(s.calc(truth)));
  const verdicts = stages.map((s, i) => {
    const a = answers[i];
    if (!Number.isFinite(a)) return 'wrong';
    if (Math.abs(a - truth[i]) <= s.tol) return 'correct';
    const fromYours = s.calc(answers.slice(0, i));
    return i > 0 && answers.slice(0, i).some((x, k) => Math.abs(x - truth[k]) > stages[k].tol) && Math.abs(a - fromYours) <= s.tol ? 'carried' : 'wrong';
  });
  return { verdicts, truth };
}

/** Futures transaction: basis → holding-period return → annualised → costs → net result. Level sets number complexity and cost structure. */
export function futuresChallenge(r: Rng, level: number): Challenge {
  const lv = Math.max(1, Math.min(20, level));
  const dec = lv <= 5 ? 0 : 2;
  const S = dec ? r.int(2000, 40000) / 100 : r.int(20, 400);
  const d = r.pick(lv <= 5 ? [30, 73, 146, 365] : [17, 29, 43, 61, 88, 121]);
  const y = r.int(15, 55);
  const Fp = dec ? +(S * (1 + (y / 100) * d / 365)).toFixed(2) : Math.round(S * (1 + (y / 100) * d / 365));
  const mult = r.pick([1, 10, 100]), qty = r.int(1, lv <= 10 ? 20 : 200);
  const comm = lv <= 5 ? r.pick([1, 2, 5]) : +(r.int(10, 150) / 100).toFixed(2); // TRY per contract per side
  const bp = lv >= 11 ? r.pick([0.5, 1, 1.5, 2]) : 0; // exchange fee in bp of futures notional per side
  const rows: (number | L)[][] = [[L('Spot', 'Spot'), S], [L('Futures', 'Vadeli'), Fp], [L('Days to maturity', 'Vadeye gün'), d], [L('Contract multiplier', 'Kontrat çarpanı'), mult], [L('Contracts', 'Kontrat sayısı'), qty], [L('Commission per contract per side (TRY)', 'Taraf başına kontrat komisyonu (TRY)'), comm]];
  if (bp) rows.push([L('Exchange fee per side (bp of futures notional)', 'Taraf başına borsa ücreti (vadeli nominalin bp’si)'), bp]);
  const costs = 2 * qty * comm + 2 * (bp / 10000) * Fp * mult * qty;
  return {
    id: 'stage:futures', level: lv,
    scenario: L('You buy spot and sell the futures for the same quantity (cash-and-carry), hold to maturity and ignore dividends and funding. SIMULATED DATA.', 'Aynı miktar için spot alıp vadeliyi satıyorsunuz (nakit ve taşıma), vadeye kadar tutuyorsunuz; temettü ve fonlama yok sayılıyor. SİMÜLE VERİ.'),
    exhibit: { kind: 'table', head: [L('Item', 'Kalem'), L('Value', 'Değer')], rows, decimals: 2 },
    stages: [
      { prompt: L('Stage 1 — Basis (futures − spot), per unit', 'Aşama 1 — Baz (vadeli − spot), birim başına'), unit: 'plain', tol: 0.005, how: [Lf('{0} − {1}', '{0} − {1}', Fp, S)], calc: () => +(Fp - S).toFixed(10) },
      { prompt: L('Stage 2 — Holding-period return of the carry, in percent of spot', 'Aşama 2 — Taşımanın elde tutma getirisi, spotun yüzdesi olarak'), unit: 'pct', tol: 0.01, how: [L('Basis ÷ spot × 100', 'Baz ÷ spot × 100')], calc: (p) => (p[0] / S) * 100 },
      { prompt: L('Stage 3 — Annualised, simple ACT/365, in percent', 'Aşama 3 — Yıllıklandırılmış, basit ACT/365, yüzde'), unit: 'pct', tol: 0.02, how: [Lf('Stage 2 × 365/{0}', 'Aşama 2 × 365/{0}', d)], calc: (p) => (p[1] * 365) / d },
      { prompt: L('Stage 4 — Total transaction costs for entry and exit, in TRY', 'Aşama 4 — Giriş ve çıkış için toplam işlem maliyeti, TRY'), unit: 'TRY', tol: 0.01, how: bp ? [Lf('2 × {0} × {1} commission', '2 × {0} × {1} komisyon', qty, comm), Lf('+ 2 × {0} bp × {1} × {2} × {3}', '+ 2 × {0} bp × {1} × {2} × {3}', bp, Fp, mult, qty)] : [Lf('2 sides × {0} contracts × {1}', '2 taraf × {0} kontrat × {1}', qty, comm)], calc: () => costs },
      { prompt: L('Stage 5 — Net result in TRY (basis × multiplier × contracts − costs)', 'Aşama 5 — Net sonuç, TRY (baz × çarpan × kontrat − maliyet)'), unit: 'TRY', tol: 0.01, how: [Lf('Stage 1 × {0} × {1} − Stage 4', 'Aşama 1 × {0} × {1} − Aşama 4', mult, qty)], calc: (p) => p[0] * mult * qty - p[3] },
    ],
  };
}

/** Interview follow-up chain: a dice game, then its variance, then a follow-up with a re-roll option. */
export function diceChain(r: Rng, level: number): Challenge {
  const lv = Math.max(1, Math.min(20, level));
  const faces = lv <= 6 ? 6 : lv <= 13 ? r.pick([6, 8]) : r.pick([8, 10, 12]);
  const fee = lv <= 6 ? r.int(2, 4) : +(r.int(20, 60) / 10).toFixed(1);
  const n = faces, mean = (n + 1) / 2, ex2 = ((n + 1) * (2 * n + 1)) / 6;
  return {
    id: 'stage:dice', level: lv,
    scenario: Lf('Interview: you may pay {0} TRY to roll a fair {1}-sided die (faces 1…{1}) and receive the face value in TRY.', 'Mülakat: hilesiz {1} yüzlü bir zarı (yüzler 1…{1}) atmak için {0} TRY ödeyip yüz değerini TRY olarak alabilirsiniz.', fee, n),
    exhibit: { kind: 'table', head: [L('Item', 'Kalem'), L('Value', 'Değer')], rows: [[L('Faces', 'Yüz sayısı'), n], [L('Fee per roll (TRY)', 'Atış başı ücret (TRY)'), fee]], decimals: 2 },
    stages: [
      { prompt: L('Q1 — Expected profit of one roll (TRY)', 'S1 — Bir atışın beklenen kârı (TRY)'), unit: 'TRY', tol: 0.005, how: [Lf('E[X] = ({0} + 1)/2 − fee', 'E[X] = ({0} + 1)/2 − ücret', n)], calc: () => mean - fee },
      { prompt: L('Q2 — Follow-up: variance of the payoff of one roll', 'S2 — Takip: bir atışın getirisinin varyansı'), unit: 'plain', tol: 0.005, how: [L('Var = E[X²] − E[X]² = (n²−1)/12', 'Var = E[X²] − E[X]² = (n²−1)/12')], calc: () => ex2 - mean * mean },
      { prompt: L('Q3 — Follow-up: you may now re-roll once (free) after seeing the first face and keep the second. Expected face value under the optimal rule?', 'S3 — Takip: ilk yüzü gördükten sonra bir kez (ücretsiz) tekrar atıp ikinciyi tutabilirsiniz. Optimal kuralla beklenen yüz değeri?'), unit: 'plain', tol: 0.005, how: [L('Keep a face only if it beats E[X]; otherwise re-roll', 'Yüzü yalnız E[X]’i geçerse tut; aksi halde tekrar at')], calc: () => { let s = 0; for (let x = 1; x <= n; x++) s += x > mean ? x : mean; return s / n; } },
      { prompt: L('Q4 — Follow-up: the most you should pay for the game with the free re-roll (break-even fee, TRY)', 'S4 — Takip: ücretsiz tekrar hakkıyla oyun için ödenecek en yüksek tutar (başabaş ücret, TRY)'), unit: 'TRY', tol: 0.005, how: [L('Break-even fee = Q3', 'Başabaş ücret = S3')], calc: (p) => p[2] },
    ],
  };
}

/** Interview follow-up chain on FX: forward → implied yield → hedged return. */
export function fxChain(r: Rng, level: number): Challenge {
  const lv = Math.max(1, Math.min(20, level));
  const S = lv <= 6 ? r.int(30, 45) : r.int(3000, 4500) / 100, rt = r.int(25, 55), ru = r.int(3, 6), d = r.pick(lv <= 6 ? [90, 180, 360] : [30, 61, 91, 182]);
  return {
    id: 'stage:fx', level: lv,
    scenario: L('Interview: USDTRY (TRY per USD). Simple interest; TRY ACT/365, USD ACT/360. SIMULATED DATA.', 'Mülakat: USDTRY (USD başına TRY). Basit faiz; TRY ACT/365, USD ACT/360. SİMÜLE VERİ.'),
    exhibit: { kind: 'table', head: [L('Item', 'Kalem'), L('Value', 'Değer')], rows: [[L('Spot USDTRY', 'Spot USDTRY'), S], [L('TRY rate %', 'TRY faizi %'), rt], [L('USD rate %', 'USD faizi %'), ru], [L('Days', 'Gün'), d]], decimals: 2 },
    stages: [
      { prompt: L('Q1 — Fair forward USDTRY', 'S1 — Adil vadeli USDTRY'), unit: 'plain', tol: 0.0005, how: [Lf('S × (1 + r_TRY × {0}/365) / (1 + r_USD × {0}/360)', 'S × (1 + r_TRY × {0}/365) / (1 + r_USD × {0}/360)', d)], calc: () => (S * (1 + (rt / 100) * d / 365)) / (1 + (ru / 100) * d / 360) },
      { prompt: L('Q2 — Follow-up: forward points (forward − spot) × 10 000', 'S2 — Takip: vadeli puanlar (vadeli − spot) × 10 000'), unit: 'plain', tol: 5, how: [L('(Q1 − spot) × 10 000', '(S1 − spot) × 10 000')], calc: (p) => (p[0] - S) * 10000 },
      { prompt: L('Q3 — Follow-up: if the quoted forward is 1% above your Q1, what TRY rate does it imply (simple ACT/365, %)?', 'S3 — Takip: kote edilen vadeli S1’inizin %1 üstündeyse hangi TRY faizini ima eder (basit ACT/365, %)?'), unit: 'pct', tol: 0.02, how: [L('((F/S)(1 + r_USD × d/360) − 1) × 365/d', '((F/S)(1 + r_USD × d/360) − 1) × 365/d')], calc: (p) => (((p[0] * 1.01) / S) * (1 + (ru / 100) * d / 360) - 1) * (365 / d) * 100 },
    ],
  };
}
export const CHALLENGES = { futures: futuresChallenge, dice: diceChain, fx: fxChain };
export type ChallengeKind = keyof typeof CHALLENGES;
