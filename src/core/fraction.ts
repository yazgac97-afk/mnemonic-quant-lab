/**
 * Exact rational arithmetic on BigInt. Used to compute ground-truth answers for every
 * exact Quick Math question, so no answer is ever subject to floating-point drift
 * (e.g. 0.1 + 0.2, 1.15 × 3, 7/8 → 0.875 are all exact here).
 */
export class Fraction {
  readonly n: bigint;
  readonly d: bigint;

  constructor(n: bigint | number, d: bigint | number = 1n) {
    let nn = typeof n === 'number' ? Fraction.toBig(n) : n;
    let dd = typeof d === 'number' ? Fraction.toBig(d) : d;
    if (dd === 0n) throw new RangeError('Fraction: zero denominator');
    if (dd < 0n) {
      nn = -nn;
      dd = -dd;
    }
    const g = gcd(abs(nn), dd);
    this.n = g === 0n ? 0n : nn / g;
    this.d = g === 0n ? 1n : dd / g;
  }

  private static toBig(x: number): bigint {
    if (!Number.isInteger(x)) throw new RangeError(`Fraction: ${x} is not an integer; use Fraction.parse`);
    return BigInt(x);
  }

  /** Parse "12", "-3.25", "7/8", "1.5e3", "12%" (→ 0.12). Returns null if invalid. */
  static parse(raw: string): Fraction | null {
    let s = raw.trim().replace(/,/g, '.').replace(/\s+/g, '').replace(/−/g, '-');
    if (!s) return null;
    let scale = new Fraction(1n);
    if (s.endsWith('%')) {
      s = s.slice(0, -1);
      scale = new Fraction(1n, 100n);
    } else if (s.toLowerCase().endsWith('bp')) {
      s = s.slice(0, -2);
      scale = new Fraction(1n, 10000n);
    }
    if (s.includes('/')) {
      const [a, b] = s.split('/');
      const fa = Fraction.parse(a);
      const fb = Fraction.parse(b);
      if (!fa || !fb || fb.isZero()) return null;
      return fa.div(fb).mul(scale);
    }
    const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);
    if (!m || (m[2] === '' && (m[3] ?? '') === '')) return null;
    const sign = m[1] === '-' ? -1n : 1n;
    const intPart = m[2] || '0';
    const frac = m[3] ?? '';
    const exp = m[4] ? parseInt(m[4], 10) : 0;
    let num = BigInt(intPart + frac) * sign;
    let den = 10n ** BigInt(frac.length);
    if (exp > 0) num *= 10n ** BigInt(exp);
    if (exp < 0) den *= 10n ** BigInt(-exp);
    return new Fraction(num, den).mul(scale);
  }

  static from(x: number | string | Fraction): Fraction {
    if (x instanceof Fraction) return x;
    if (typeof x === 'number') {
      if (Number.isInteger(x)) return new Fraction(BigInt(x));
      const f = Fraction.parse(String(x));
      if (!f) throw new RangeError(`Fraction.from: cannot parse ${x}`);
      return f;
    }
    const f = Fraction.parse(x);
    if (!f) throw new RangeError(`Fraction.from: cannot parse ${x}`);
    return f;
  }

  add(o: Fraction | number): Fraction {
    const b = Fraction.from(o);
    return new Fraction(this.n * b.d + b.n * this.d, this.d * b.d);
  }
  sub(o: Fraction | number): Fraction {
    const b = Fraction.from(o);
    return new Fraction(this.n * b.d - b.n * this.d, this.d * b.d);
  }
  mul(o: Fraction | number): Fraction {
    const b = Fraction.from(o);
    return new Fraction(this.n * b.n, this.d * b.d);
  }
  div(o: Fraction | number): Fraction {
    const b = Fraction.from(o);
    if (b.n === 0n) throw new RangeError('Fraction: division by zero');
    return new Fraction(this.n * b.d, this.d * b.n);
  }
  pow(k: number): Fraction {
    if (!Number.isInteger(k)) throw new RangeError('Fraction.pow: integer exponent only');
    if (k < 0) return new Fraction(this.d, this.n).pow(-k);
    return new Fraction(this.n ** BigInt(k), this.d ** BigInt(k));
  }
  neg(): Fraction {
    return new Fraction(-this.n, this.d);
  }
  isZero(): boolean {
    return this.n === 0n;
  }
  isInteger(): boolean {
    return this.d === 1n;
  }
  eq(o: Fraction): boolean {
    return this.n === o.n && this.d === o.d;
  }
  cmp(o: Fraction): number {
    const l = this.n * o.d;
    const r = o.n * this.d;
    return l < r ? -1 : l > r ? 1 : 0;
  }
  toNumber(): number {
    return Number(this.n) / Number(this.d);
  }

  /** True if the decimal expansion terminates (denominator only has factors 2 and 5). */
  terminates(): boolean {
    let d = this.d;
    while (d % 2n === 0n) d /= 2n;
    while (d % 5n === 0n) d /= 5n;
    return d === 1n;
  }

  /** Exact decimal string if terminating, else rounded to `places`. */
  toDecimalString(places = 6): string {
    const neg = this.n < 0n;
    const n = abs(this.n);
    const whole = n / this.d;
    let rem = n % this.d;
    let digits = '';
    const max = this.terminates() ? 40 : places + 1;
    for (let i = 0; i < max && rem !== 0n; i++) {
      rem *= 10n;
      digits += (rem / this.d).toString();
      rem %= this.d;
    }
    if (!this.terminates()) {
      // round half-up at `places`
      const keep = digits.slice(0, places);
      const next = parseInt(digits[places] ?? '0', 10);
      let res = new Fraction(BigInt(whole.toString() + keep), 10n ** BigInt(keep.length));
      if (next >= 5) res = res.add(new Fraction(1n, 10n ** BigInt(keep.length)));
      const s = res.toDecimalString(places);
      return (neg ? '-' : '') + s;
    }
    const out = digits ? `${whole}.${digits}` : `${whole}`;
    return (neg && out !== '0' ? '-' : '') + out;
  }

  toString(): string {
    return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`;
  }
}

function abs(x: bigint): bigint {
  return x < 0n ? -x : x;
}
export function gcd(a: bigint, b: bigint): bigint {
  while (b) [a, b] = [b, a % b];
  return a;
}
