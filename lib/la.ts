/** Presné počítanie so zlomkami a postupy z prednášok Lineárnej algebry krok za krokom. Kreslí ich components/tasks/Elimination.tsx. */
export type Q = { n: number; d: number };
export type M = Q[][];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const q = (n: number, d = 1): Q => { const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); return { n: n / g || 0, d: d / g }; };
export const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const neg = (a: Q) => q(-a.n, a.d);
export const inv = (a: Q) => q(a.d, a.n);
const ONE = q(1), ZERO = q(0);

/** "1/2", "-3" alebo "0,5" na zlomok, pri chybe null. */
export function parseQ(text: string): Q | null {
  const s = text.trim().replace("−", "-").replace(",", ".");
  const f = s.match(/^(-?\d{1,2})\/(\d{1,2})$/);
  if (f) return Number(f[2]) ? q(Number(f[1]), Number(f[2])) : null;
  return /^-?\d{1,2}(\.\d)?$/.test(s) ? q(Math.round(Number(s) * 10), 10) : null;
}

export const matrix = (rows: number[][]): M => rows.map((r) => r.map((v) => q(v)));
export const identity = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));
export const transpose = (a: M): M => a[0].map((_, j) => a.map((r) => r[j]));
export const times = (a: M, b: M): M => a.map((r) => b[0].map((_, j) => r.reduce((s, v, k) => add(s, mul(v, b[k][j])), ZERO)));
const copy = (a: M): M => a.map((r) => [...r]);
const join = (a: M, b: M): M => a.map((r, i) => [...r, ...b[i]]);

/** Úprava riadku i: a·ri + b·rj, výmena alebo násobenie. `col` sú stĺpce. */
export type Op = { i: number; j?: number; a?: Q; b?: Q; swap?: boolean; col?: boolean };
/** Stav matice a úpravy, ktoré z nej urobia ďalší stav. */
export type Step = { m: M; bar: number; ops: Op[]; pivot?: [number, number]; part?: "back" | "L" };

function apply(m: M, op: Op) {
  const { i, j = i, a = ONE, b } = op;
  if (op.col) {
    for (const r of m) if (op.swap) [r[i], r[j]] = [r[j], r[i]]; else r[i] = add(mul(a, r[i]), b ? mul(b, r[j]) : ZERO);
  } else if (op.swap) [m[i], m[j]] = [m[j], m[i]];
  else m[i] = m[i].map((v, k) => add(mul(a, v), b ? mul(b, m[j][k]) : ZERO));
}

class Steps {
  list: Step[] = [];
  constructor(public m: M, public bar: number) {}
  do(ops: Op[], pivot?: [number, number], part?: Step["part"]) {
    if (!ops.length) return;
    this.list.push({ m: copy(this.m), bar: this.bar, ops, pivot, part });
    for (const o of ops) apply(this.m, o);
  }
  end() { this.list.push({ m: copy(this.m), bar: this.bar, ops: [] }); return this.list; }
}

/** Vynulovanie prvku bez zlomkov: a·ri + b·rj, kde a > 0 a čísla sú čo najmenšie. */
function combine(m: M, i: number, j: number, c: number): Op {
  const p = m[j][c], v = m[i][c], r = q(v.n * p.d, v.d * p.n);
  return { i, j, a: q(r.d), b: q(-r.n) };
}
const isOne = (v: Q) => v.n === 1 && v.d === 1;
export const isZero = (v: Q) => v.n === 0;

/** Riadok, ktorý sa oplatí dať hore: jednotka, potom mínus jednotka, inak prvý nenulový. */
function best(m: M, from: number, c: number) {
  const rows = m.map((_, i) => i).filter((i) => i >= from && !isZero(m[i][c]));
  if (!rows.length) return -1;
  return rows.find((i) => isOne(m[i][c])) ?? rows.find((i) => isOne(neg(m[i][c]))) ?? rows[0];
}

/** Dopredná redukcia na schodový tvar, vráti stĺpce vedúcich prvkov. */
function echelon(s: Steps, cols: number) {
  const pivots: number[] = [];
  for (let c = 0; c < cols && pivots.length < s.m.length; c++) {
    const r = pivots.length, k = best(s.m, r, c);
    if (k < 0) continue;
    if (k !== r) s.do([{ i: r, j: k, swap: true }]);
    s.do(s.m.map((_, i) => i).filter((i) => i > r && !isZero(s.m[i][c])).map((i) => combine(s.m, i, r, c)), [r, c]);
    pivots.push(c);
  }
  return pivots;
}

export type SystemResult = { steps: Step[]; hA: number; hAb: number; n: number; x?: Q[]; free: { v: Q[]; at: number }[] };

/** Sústava [A|b]: dopredná redukcia a spätná substitúcia. Voľné neznáme sú parametre. */
export function solveSystem(ab: M): SystemResult {
  const n = ab[0].length - 1, s = new Steps(copy(ab), n), pivots = echelon(s, n), hA = pivots.length;
  const hAb = s.m.slice(hA).some((r) => !isZero(r[n])) ? hA + 1 : hA, steps = s.end();
  if (hAb > hA) return { steps, hA, hAb, n, free: [] };
  const back = (rhs: boolean, set: number) => {
    const x: Q[] = Array.from({ length: n }, (_, i) => (i === set ? ONE : ZERO));
    for (let r = hA - 1; r >= 0; r--) {
      const c = pivots[r];
      let v = rhs ? s.m[r][n] : ZERO;
      for (let j = c + 1; j < n; j++) v = add(v, neg(mul(s.m[r][j], x[j])));
      x[c] = mul(v, inv(s.m[r][c]));
    }
    return x;
  };
  return { steps, hA, hAb, n, x: back(true, -1), free: x0(n, pivots).map((i) => ({ at: i, v: back(false, i) })) };
}
const x0 = (n: number, pivots: number[]) => Array.from({ length: n }, (_, i) => i).filter((i) => !pivots.includes(i));

/** [A|I] na [I|A⁻¹]: najprv nuly pod diagonálou, potom nad ňou, nakoniec delenie. */
export function invert(a: M): { steps: Step[]; inverse?: M } {
  const n = a.length, s = new Steps(join(a, identity(n)), n);
  if (echelon(s, n).length < n) return { steps: s.end() };
  for (let c = n - 1; c > 0; c--) s.do(s.m.map((_, i) => i).filter((i) => i < c && !isZero(s.m[i][c])).map((i) => combine(s.m, i, c, c)), [c, c], "back");
  s.do(s.m.map((r, i) => ({ i, a: inv(r[i]) })).filter((o) => !isOne(o.a)), undefined, "back");
  return { steps: s.end(), inverse: s.m.map((r) => r.slice(n)) };
}

/** AP = LU podľa prednášky: [A|I] na [U|L̃], výmeny len medzi stĺpcami, potom [L̃|I] na [I|L]. */
export function lu(a: M): { steps: Step[]; U?: M; Lt?: M; L?: M; P?: M } {
  const n = a.length, s = new Steps(join(a, identity(n)), n), P = identity(n);
  for (let c = 0; c < n; c++) {
    if (isZero(s.m[c][c])) {
      const k = s.m[c].findIndex((v, j) => j > c && j < n && !isZero(v));
      if (k < 0) return { steps: s.end() };
      const op: Op = { i: c, j: k, swap: true, col: true };
      s.do([op]); apply(P, op);
    }
    s.do(s.m.map((_, i) => i).filter((i) => i > c && !isZero(s.m[i][c])).map((i) => combine(s.m, i, c, c)), [c, c]);
  }
  const first = s.end(), U = s.m.map((r) => r.slice(0, n)), Lt = s.m.map((r) => r.slice(n)), t = new Steps(join(Lt, identity(n)), n);
  for (let c = 0; c < n; c++) {
    if (!isOne(t.m[c][c])) t.do([{ i: c, a: inv(t.m[c][c]) }], [c, c], "L");
    t.do(t.m.map((_, i) => i).filter((i) => i > c && !isZero(t.m[i][c])).map((i) => ({ i, j: c, a: ONE, b: neg(t.m[i][c]) })), [c, c], "L");
  }
  const second = t.end().map((x) => ({ ...x, part: "L" as const }));
  return { steps: [...first, ...second], U, Lt, L: t.m.map((r) => r.slice(n)), P };
}

/** Determinant: len výmeny riadkov (menia znamienko) a pripočítanie násobku iného riadka (nemení nič). */
export function determinant(a: M): { steps: Step[]; det: Q; swaps: number; diag: Q[] } {
  const n = a.length, s = new Steps(copy(a), n);
  let swaps = 0;
  for (let c = 0; c < n; c++) {
    const k = best(s.m, c, c);
    if (k < 0) return { steps: s.end(), det: ZERO, swaps, diag: s.m.map((r, i) => r[i]) };
    if (k !== c) { s.do([{ i: c, j: k, swap: true }]); swaps++; }
    s.do(s.m.map((_, i) => i).filter((i) => i > c && !isZero(s.m[i][c])).map((i) => ({ i, j: c, a: ONE, b: neg(mul(s.m[i][c], inv(s.m[c][c]))) })), [c, c]);
  }
  const diag = s.m.map((r, i) => r[i]);
  return { steps: s.end(), det: diag.reduce(mul, q(swaps % 2 ? -1 : 1)), swaps, diag };
}

export type Kind = "pd" | "nd" | "psd" | "nsd" | "ind" | "zero";
export const kind = (plus: number, minus: number, n: number): Kind =>
  plus && minus ? "ind" : plus === n ? "pd" : minus === n ? "nd" : plus ? "psd" : minus ? "nsd" : "zero";

/** Symetrická matica na diagonálnu kongruenciami: rovnaká úprava riadkov a hneď stĺpcov. Vpravo vzniká T, TATᵀ = D. */
export function congruence(a: M): { steps: Step[]; D: M; T: M; plus: number; minus: number; kind: Kind } {
  const n = a.length, s = new Steps(join(a, identity(n)), n);
  const both = (ops: Op[], pivot?: [number, number]) => s.do([...ops, ...ops.map((o) => ({ ...o, col: true }))], pivot);
  for (let c = 0; c < n; c++) {
    if (isZero(s.m[c][c])) {
      const d = s.m.findIndex((r, i) => i > c && !isZero(r[i])), o = s.m[c].findIndex((v, j) => j > c && j < n && !isZero(v));
      if (o < 0) continue;
      // nula na diagonále: výmena s nenulovým diagonálnym prvkom, inak pripočítanie riadka
      if (d >= 0) both([{ i: c, j: d, swap: true }]); else both([{ i: c, j: o, a: ONE, b: ONE }]);
    }
    both(s.m.map((_, i) => i).filter((i) => i > c && !isZero(s.m[i][c])).map((i) => ({ i, j: c, a: ONE, b: neg(mul(s.m[i][c], inv(s.m[c][c]))) })), [c, c]);
  }
  const D = s.m.map((r) => r.slice(0, n)), plus = D.filter((r, i) => r[i].n > 0).length, minus = D.filter((r, i) => r[i].n < 0).length;
  return { steps: s.end(), D, T: s.m.map((r) => r.slice(n)), plus, minus, kind: kind(plus, minus, n) };
}

/** Zadania do výberu: zo vzorových skúšok, cvičení a listov úloh. */
export const given = {
  system: [
    [[-2, 6, 1, -5, -8], [0, 2, 1, 0, 3], [1, -2, -1, 2, 0], [0, 1, 1, 0, 4]],
    [[2, 0, 6, 1, 7], [1, 2, 7, -1, 5], [0, 3, 6, 1, 6], [0, 2, 4, 0, 3]],
    [[1, 0, 0, 2, 0], [-3, 2, 0, -4, -2], [2, -3, 2, 9, -1], [2, -2, 1, 6, 0]],
    [[-2, 1, -5, -11, 8], [0, 1, 1, 1, 0], [-1, 2, -1, -4, 4], [-1, 1, -2, -5, 4]],
    [[-2, 2, -1, 5, 7], [-3, 1, -2, -1, 2], [-3, 4, -3, 10, 13], [-2, 1, -1, 1, 3]],
  ],
  inverse: [
    [[1, 1, 2], [-1, 0, -1], [-2, 0, -3]],
    [[2, 1], [5, 3]],
    [[2, -1, 0], [-1, 2, -1], [0, -1, 2]],
    [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
  ],
  lu: [
    [[2, -1, 1], [2, -2, 2], [-10, 7, -8]],
    [[1, 1, 1], [1, 1, 0], [1, 2, 0]],
    [[0, -1, 2], [-1, 2, -1], [2, -1, 0]],
    [[2, -1, 0], [-1, 2, -1], [0, -1, 2]],
  ],
  det: [
    [[0, 3, 1, 1], [0, 1, -1, 0], [-1, -1, 3, 0], [3, 2, -1, 3]],
    [[1, 0, 2, 1], [-1, 0, 0, 3], [-1, 3, 0, 1], [0, 1, 2, 0]],
    [[0, 0, 2], [3, 2, 0], [2, 2, 3]],
    [[1, 1, 1, 1], [1, 2, 1, 4], [1, 3, 1, 1], [1, -1, 2, 0]],
  ],
  congruence: [
    [[4, -3, 4], [-3, -3, 3], [4, 3, -2]],
    [[0, 3, 5], [3, -5, -5], [5, -5, -3]],
    [[0, 1, 0], [1, 0, 1], [0, 1, 0]],
    [[1, 2, 0], [2, 5, 1], [0, 1, 1]],
    [[1, -1, 0], [-1, 6, -3], [0, -3, 3]],
    [[-1, 0, 1], [0, -1, 1], [1, 1, -3]],
  ],
} satisfies Record<string, number[][][]>;
export type Mode = keyof typeof given;

/** Komplexné čísla pre Geršgorinove kruhy. */
export type C = [number, number];
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]], cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]], cdiv = (a: C, b: C): C => { const d = b[0] ** 2 + b[1] ** 2; return cmul(a, [b[0] / d, -b[1] / d]); };

/** Vlastné čísla malej matice: charakteristický polynóm (Faddejev-Leverrier) a jeho korene (Durand-Kerner). */
export function eigenvalues(a: C[][]): C[] {
  const n = a.length, coef: C[] = [[1, 0]];
  let b: C[][] = a.map((r) => r.map((): C => [0, 0]));
  for (let k = 1; k <= n; k++) {
    for (let i = 0; i < n; i++) b[i][i] = cadd(b[i][i], coef[k - 1]);
    b = a.map((r) => r.map((_, j) => r.reduce<C>((s, v, l) => cadd(s, cmul(v, b[l][j])), [0, 0])));
    const tr = b.reduce<C>((s, r, i) => cadd(s, r[i]), [0, 0]);
    coef.push([-tr[0] / k, -tr[1] / k]);
  }
  const R = 1 + Math.max(...coef.map((c) => Math.hypot(...c)));
  let z: C[] = a.map((_, i) => [R * 0.5 * Math.cos(0.4 + (2 * Math.PI * i) / n), R * 0.5 * Math.sin(0.4 + (2 * Math.PI * i) / n)]);
  for (let it = 0; it < 500; it++) z = z.map((x, i) => {
    const p = coef.reduce<C>((s, c) => cadd(cmul(s, x), c), [0, 0]), w = z.reduce<C>((s, y, j) => (j === i ? s : cmul(s, csub(x, y))), [1, 0]);
    return w[0] || w[1] ? csub(x, cdiv(p, w)) : x;
  });
  return z;
}

/** Priehyb drôtu z úvodnej prednášky: n dielikov na rozpätí L, −u(i−1) + 2u(i) − u(i+1) = h²·g, kde g = G/P. */
export function wire(n: number, L: number, g: number) {
  const h = L / n, c = h * h * g, u = Array.from({ length: n + 1 }, (_, i) => (c * i * (n - i)) / 2);
  return { h, c, u, length: u.slice(1).reduce((s, v, i) => s + Math.hypot(h, v - u[i]), 0) };
}
