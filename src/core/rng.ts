/**
 * Deterministic, seedable PRNG (mulberry32). Every exercise generator takes an Rng,
 * so any round can be replayed exactly from its seed (useful for mistake review,
 * daily challenges shared across devices, and reproducible tests).
 */
export class Rng {
  private state: number;
  readonly seed: number;

  constructor(seed: number = Rng.freshSeed()) {
    this.seed = seed >>> 0;
    this.state = this.seed;
  }

  static freshSeed(): number {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      return crypto.getRandomValues(new Uint32Array(1))[0];
    }
    return Math.floor(Math.random() * 2 ** 32);
  }

  /** Seed derived from a calendar date — identical daily challenge on every device. */
  static dailySeed(date: Date = new Date(), salt = 0): number {
    const key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    return hash32(`${key}:${salt}`);
  }

  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [min, max] inclusive. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** Integer with exactly n digits (n >= 1). */
  digits(n: number): number {
    if (n <= 1) return this.int(1, 9);
    return this.int(10 ** (n - 1), 10 ** n - 1);
  }

  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  bool(p = 0.5): boolean {
    return this.next() < p;
  }

  shuffle<T>(arr: readonly T[]): T[] {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  sample<T>(arr: readonly T[], k: number): T[] {
    return this.shuffle(arr).slice(0, k);
  }

  /** Standard normal via Box–Muller. */
  normal(mean = 0, sd = 1): number {
    let u = 0;
    while (u === 0) u = this.next();
    const v = this.next();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
}

export function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
