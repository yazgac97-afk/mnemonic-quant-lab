/** fills {{expression}} placeholders of a sheet with values computed by the calculator engine */
import { calculate, fmt } from '../../core/calc';

const ENV = { angle: 'rad' as const, ans: 0, vars: {} };
export function evalPlaceholder(expr: string): number { return calculate(expr, ENV).value; }
export function fill(text: string): string {
  return text.replace(/\{\{([^}]+?)\}\}/g, (_, body: string) => {
    const m = /^(.*?)(?::(%1|%|,|\d))?$/.exec(body.trim())!;
    const v = evalPlaceholder(m[1]);
    const f = m[2];
    // percent formats give the number only: write the % sign yourself (\% inside maths, % in text)
    if (f === '%') return (v * 100).toFixed(2);
    if (f === '%1') return (v * 100).toFixed(1);
    if (f === ',') return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (f && /\d/.test(f)) return v.toFixed(+f);
    return fmt(v);
  });
}
/** every placeholder in a string (tests) */
export const placeholders = (text: string) => [...text.matchAll(/\{\{([^}]+?)\}\}/g)].map((m) => m[1].trim().replace(/:(%1|%|,|\d)$/, ''));
