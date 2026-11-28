/**
 * Safe arithmetic expression parser & evaluator (no eval). Proper precedence:
 *   unary minus < ^ (right-assoc) ; * / ; + -  ; implicit multiplication "2x", "2(3+4)".
 * Supports variables, constants (pi, e) and functions. Used by:
 *   - user-defined formulas in the Formula Vault,
 *   - independent verification of AI-generated exercises (the LLM must supply an
 *     expression; the app evaluates it deterministically and never trusts LLM arithmetic).
 */
export type Expr =
  | { k: 'num'; v: number }
  | { k: 'var'; name: string }
  | { k: 'neg'; a: Expr }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Expr; b: Expr }
  | { k: 'call'; fn: string; args: Expr[] };

const FUNCS: Record<string, (...x: number[]) => number> = {
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  ln: Math.log,
  log: Math.log10,
  log10: Math.log10,
  log2: Math.log2,
  exp: Math.exp,
  abs: Math.abs,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  min: Math.min,
  max: Math.max,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  N: normCdf,
  phi: normPdf,
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

export class ExprError extends Error {}

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string };

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\*\*/g, '^');
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
      if (!m) throw new ExprError(`Bad number at ${i}`);
      out.push({ t: 'num', v: parseFloat(m[0]) });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z_0-9]*/.exec(s.slice(i))!;
      out.push({ t: 'id', v: m[0] });
      i += m[0].length;
      continue;
    }
    if ('+-*/^(),%'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
      continue;
    }
    throw new ExprError(`Unexpected character '${c}'`);
  }
  return out;
}

export function parseExpr(src: string): Expr {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v;

  function expr(): Expr {
    let a = term();
    while (isOp('+') || isOp('-')) {
      const op = (toks[p++] as { v: '+' | '-' }).v;
      a = { k: 'bin', op, a, b: term() };
    }
    return a;
  }
  function startsFactor(): boolean {
    const t = peek();
    return !!t && (t.t === 'num' || t.t === 'id' || (t.t === 'op' && t.v === '('));
  }
  function term(): Expr {
    let a = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = (toks[p++] as { v: '*' | '/' }).v;
        a = { k: 'bin', op, a, b: unary() };
      } else if (startsFactor()) {
        a = { k: 'bin', op: '*', a, b: power() }; // implicit multiplication
      } else break;
    }
    return a;
  }
  function unary(): Expr {
    if (isOp('-')) {
      p++;
      return { k: 'neg', a: unary() };
    }
    if (isOp('+')) {
      p++;
      return unary();
    }
    return power();
  }
  function power(): Expr {
    const base = postfix();
    if (isOp('^')) {
      p++;
      return { k: 'bin', op: '^', a: base, b: unary() }; // right-assoc, allows 2^-1
    }
    return base;
  }
  function postfix(): Expr {
    let a = primary();
    while (isOp('%')) {
      p++;
      a = { k: 'bin', op: '/', a, b: { k: 'num', v: 100 } };
    }
    return a;
  }
  function primary(): Expr {
    const t = toks[p++];
    if (!t) throw new ExprError('Unexpected end of expression');
    if (t.t === 'num') return { k: 'num', v: t.v };
    if (t.t === 'id') {
      if (isOp('(')) {
        p++;
        const args: Expr[] = [];
        if (!isOp(')')) {
          args.push(expr());
          while (isOp(',')) {
            p++;
            args.push(expr());
          }
        }
        if (!isOp(')')) throw new ExprError(`Missing ')' after ${t.v}(`);
        p++;
        if (!(t.v in FUNCS)) throw new ExprError(`Unknown function ${t.v}`);
        return { k: 'call', fn: t.v, args };
      }
      return { k: 'var', name: t.v };
    }
    if (t.v === '(') {
      const e = expr();
      if (!isOp(')')) throw new ExprError("Missing ')'");
      p++;
      return e;
    }
    throw new ExprError(`Unexpected '${t.v}'`);
  }

  const e = expr();
  if (p < toks.length) throw new ExprError(`Unexpected token '${(toks[p] as { v: unknown }).v}'`);
  return e;
}

export function evalExpr(e: Expr, vars: Record<string, number> = {}): number {
  switch (e.k) {
    case 'num':
      return e.v;
    case 'var':
      if (e.name in vars) return vars[e.name];
      if (e.name in CONSTS) return CONSTS[e.name];
      throw new ExprError(`Unbound variable ${e.name}`);
    case 'neg':
      return -evalExpr(e.a, vars);
    case 'call':
      return FUNCS[e.fn](...e.args.map((a) => evalExpr(a, vars)));
    case 'bin': {
      const a = evalExpr(e.a, vars);
      const b = evalExpr(e.b, vars);
      switch (e.op) {
        case '+':
          return a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          if (b === 0) throw new ExprError('Division by zero');
          return a / b;
        case '^':
          return Math.pow(a, b);
      }
    }
  }
}

export function freeVars(e: Expr, acc = new Set<string>()): Set<string> {
  if (e.k === 'var' && !(e.name in CONSTS)) acc.add(e.name);
  if (e.k === 'neg') freeVars(e.a, acc);
  if (e.k === 'bin') {
    freeVars(e.a, acc);
    freeVars(e.b, acc);
  }
  if (e.k === 'call') e.args.forEach((a) => freeVars(a, acc));
  return acc;
}

export function evaluate(src: string, vars: Record<string, number> = {}): number {
  return evalExpr(parseExpr(src), vars);
}

// --- Normal distribution (shared with finance engine) -----------------------------
export function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}
/**
 * Φ(x) to double precision (|err| ≲ 1e-14): Hart (1968) algorithm 5666 as given by G. West,
 * "Better approximations to cumulative normal functions" (2005). Replaces the v0.2 erfc
 * approximation (|err| < 1.2e-7), which was adequate for prices but too coarse for Greeks.
 */
export function normCdf(x: number): number {
  if (Number.isNaN(x)) return NaN;
  const a = Math.abs(x);
  let c: number;
  if (a > 37) c = 0;
  else {
    const e = Math.exp(-(a * a) / 2);
    if (a < 7.07106781186547) {
      let b = 3.52624965998911e-2 * a + 0.700383064443688;
      b = b * a + 6.37396220353165;
      b = b * a + 33.912866078383;
      b = b * a + 112.079291497871;
      b = b * a + 221.213596169931;
      b = b * a + 220.206867912376;
      c = e * b;
      b = 8.83883476483184e-2 * a + 1.75566716318264;
      b = b * a + 16.064177579207;
      b = b * a + 86.7807322029461;
      b = b * a + 296.564248779674;
      b = b * a + 637.333633378831;
      b = b * a + 793.826512519948;
      b = b * a + 440.413735824752;
      c /= b;
    } else {
      let b = a + 0.65;
      b = a + 4 / b;
      b = a + 3 / b;
      b = a + 2 / b;
      b = a + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return x > 0 ? 1 - c : c;
}
