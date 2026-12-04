/**
 * Malý kalkulátor výrazov pre grafy: "x^2*exp(-x)", "2x sin(x)", "abs(x-1)/(x+1)".
 * Vlastný preto, aby sa dal bezpečne vyhodnotiť aj predpis, ktorý napíše používateľ.
 */
export type Vars = Record<string, number>;
export type Fn = (v: Vars) => number;

const odd = (f: (x: number) => number) => (x: number) => (x < 0 ? -f(-x) : f(x));
const FN: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tg: Math.tan, tan: Math.tan, cotg: (x) => 1 / Math.tan(x),
  arcsin: Math.asin, arccos: Math.acos, arctg: Math.atan, arccotg: (x) => Math.PI / 2 - Math.atan(x),
  sinh: Math.sinh, cosh: Math.cosh, tgh: Math.tanh,
  exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, cbrt: odd(Math.cbrt), abs: Math.abs, sgn: Math.sign, floor: Math.floor,
};
const CONST: Vars = { pi: Math.PI, e: Math.E };

/** Vyhodí chybu, keď sa výraz nedá prečítať. vars sú povolené premenné. */
export function compile(text: string, vars: string[] = ["x"]): Fn {
  const s = text.toLowerCase().replace(/\s+/g, " ").replace(/·/g, "*").replace(/π/g, "pi").replace(/,/g, ".");
  let i = 0;
  const fail = () => { throw new Error(`nečitateľný výraz: ${text}`); };
  const peek = () => { while (s[i] === " ") i++; return s[i]; };
  const eat = (c: string) => peek() === c && (i++, true);

  function sum(): Fn {
    let a = product();
    for (;;) {
      if (eat("+")) { const l = a, r = product(); a = (v) => l(v) + r(v); }
      else if (eat("-")) { const l = a, r = product(); a = (v) => l(v) - r(v); }
      else return a;
    }
  }
  function product(): Fn {
    let a = unary();
    for (;;) {
      if (eat("*")) { const l = a, r = unary(); a = (v) => l(v) * r(v); }
      else if (eat("/")) { const l = a, r = unary(); a = (v) => l(v) / r(v); }
      else if (/[a-z0-9.(]/.test(peek() ?? "")) { const l = a, r = power(); a = (v) => l(v) * r(v); } // 2x, x sin(x)
      else return a;
    }
  }
  function unary(): Fn {
    if (eat("-")) { const a = unary(); return (v) => -a(v); }
    if (eat("+")) return unary();
    return power();
  }
  function power(): Fn {
    const a = atom();
    if (!eat("^")) return a;
    const b = unary(); // x^-2 aj x^2^3
    return (v) => a(v) ** b(v);
  }
  function atom(): Fn {
    if (eat("(")) { const a = sum(); if (!eat(")")) fail(); return a; }
    peek();
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i))?.[0];
    if (num) { i += num.length; const n = Number(num); return () => n; }
    const word = /^[a-z]+/.exec(s.slice(i))?.[0];
    if (!word) return fail() as never;
    if (FN[word]) {
      i += word.length;
      if (!eat("(")) fail();
      const a = sum(), f = FN[word];
      if (!eat(")")) fail();
      return (v) => f(a(v));
    }
    // "pix" je pi krát x
    const name = [...vars, ...Object.keys(CONST)].sort((a, b) => b.length - a.length).find((n) => word.startsWith(n));
    if (!name) return fail() as never;
    i += name.length;
    return vars.includes(name) ? (v) => v[name] : () => CONST[name];
  }
  const f = sum();
  if (peek() !== undefined) fail();
  return f;
}

/** Číslo zapísané výrazom, napríklad "pi/2" alebo "-1/3". */
export const constant = (text: string) => {
  const n = compile(text, [])({});
  if (!Number.isFinite(n)) throw new Error(`nie je to číslo: ${text}`);
  return n;
};

export const slope = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

/** Simpsonovo pravidlo, na popisky v grafe presnosť bohato stačí. */
export function integral(f: (x: number) => number, a: number, b: number, n = 400) {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let k = 1; k < n; k++) s += f(a + k * h) * (k % 2 ? 4 : 2);
  return (s * h) / 3;
}
