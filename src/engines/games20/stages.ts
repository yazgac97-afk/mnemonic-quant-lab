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
