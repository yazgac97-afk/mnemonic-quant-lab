/**
 * "Trade and memory" (Dec 2026): a few orders are shown (side, quantity, price), then hidden; first a calculation
 * about them, then a recall question. Calculation and recall are scored separately. Deterministic from the seed.
 */
import { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';

export interface Order { side: 'buy' | 'sell'; qty: number; price: number }
export interface TRRound {
  orders: Order[];
  showMs: number;
  calc: { q: L; answer: number; tol: number };
  recall: { q: L; answer: number };
}

export function makeRound(seed: number, level = 1): TRRound {
  const rng = new Rng(seed >>> 0);
  const n = level >= 3 ? 4 : 3;
  const base = rng.int(20, 180);
  const orders: Order[] = Array.from({ length: n }, () => ({ side: rng.pick(['buy', 'sell'] as const), qty: rng.int(1, 9) * (level >= 2 ? 50 : 10), price: +(base + rng.int(-20, 20) / 4).toFixed(2) }));
  const i = rng.int(0, n - 1), j = (i + 1 + rng.int(0, n - 2)) % n;
  const kind = rng.int(0, 2);
  const no = (k: number) => k + 1;
  let calc: TRRound['calc'];
  if (kind === 0) calc = { q: Lf('Notional of order {0} (quantity × price)?', '{0}. emrin tutarı (adet × fiyat)?', no(i)), answer: +(orders[i].qty * orders[i].price).toFixed(2), tol: 0.01 };
  else if (kind === 1) {
    const net = orders.reduce((a, o) => a + (o.side === 'buy' ? o.qty : -o.qty), 0);
    calc = { q: L('Net position after all orders (buys +, sells −)?', 'Tüm emirlerden sonra net pozisyon (alış +, satış −)?'), answer: net, tol: 0 };
  } else calc = { q: Lf('Price difference: order {0} minus order {1}?', 'Fiyat farkı: {0}. emir eksi {1}. emir?', no(i), no(j)), answer: +(orders[i].price - orders[j].price).toFixed(2), tol: 0.001 };
  const r = rng.int(0, n - 1), askQty = rng.bool();
  const recall = askQty ? { q: Lf('Recall: quantity of order {0}?', 'Hatırla: {0}. emrin adedi?', no(r)), answer: orders[r].qty } : { q: Lf('Recall: price of order {0}?', 'Hatırla: {0}. emrin fiyatı?', no(r)), answer: orders[r].price };
  return { orders, showMs: (level >= 3 ? 7 : 9) * 1000, calc, recall };
}

export const near = (given: string, want: number, tol: number) => { const v = Number(given.replace(',', '.').trim()); return given.trim() !== '' && Number.isFinite(v) && Math.abs(v - want) <= tol + 1e-9; };
