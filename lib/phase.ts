/**
 * Rovnovážne diagramy: <figure class="phase" data-d="pb-sn" data-c="50" data-t="200"><figcaption>Popis</figcaption></figure>
 * Fáza je oblasť medzi ľavou a pravou hranicou zloženia v závislosti od teploty. Všetko ostatné
 * (dvojfázové oblasti, pákové pravidlo, krivka chladnutia) sa z toho vypočíta. Opis je v content/GRAFY.md.
 */

import { program3 } from "./program3";

/** Body [teplota, zloženie] od najnižšej teploty. Tretie číslo 1 znamená zlom krivky. */
type Curve = number | number[][];
type Piece = { p: string; l: Curve; r: Curve; from: number; to: number };
type Kind = "eutectic" | "peritectic" | "eutectoid" | "peritectoid" | "modification";
export type Reaction = { T: number; from: number; to: number; kind: Kind; eq: [string[], string[]] };
export type Tag = [number, number, string] | [number, number, string, number, number];
export type Diagram = {
  a: string; b: string;
  /** Prvok, ktorého hmotnostné percentá sú na osi. */
  of: string;
  x: [number, number]; y: [number, number]; dx: number; dy: number; digits: number;
  pieces: Piece[]; reactions: Reaction[];
  /** Popisky oblastí: zloženie, teplota, text. Text z dvoch fáz sa píše a+b. */
  /** [x, y, text] alebo [x, y, text, ax, ay]: pri úzkej oblasti vedie od textu čiara do bodu (ax, ay). */
  tags: Tag[];
  /** Popisky v štruktúrnom opise (len železo-uhlík). Kľúče sú v slovníku phase.parts. */
  parts?: Tag[];
  /** Hodnoty sú vymyslené, dôležitý je tvar. */
  model?: boolean;
  /** Zliatina zo zadania, ktorou diagram začína. */
  alloy?: number;
  /** Slepý diagram na doplnenie: polia so školskými značkami, fázový a štruktúrny opis. */
  fill?: { phases: [number, number, string][]; parts?: [number, number, string][] };
};

const at = (c: Curve, T: number): number => {
  if (typeof c === "number") return c;
  const n = c.length;
  if (T <= c[0][0]) return c[0][1];
  if (T >= c[n - 1][0]) return c[n - 1][1];
  const i = c.findIndex((p) => p[0] > T) - 1, h = (k: number) => c[k + 1][0] - c[k][0], s = (k: number) => (c[k + 1][1] - c[k][1]) / h(k);
  // monotónny kubický spline: medzi bodmi neprekmitne, na zlome má každá strana vlastný sklon
  const m = (k: number, side: number) => {
    if (k === 0 || k === n - 1 || c[k][2]) {
      const a = side > 0 ? k : k - 1, next = a + side, end = side > 0 ? a + 1 : a;
      if (next < 0 || next > n - 2 || c[end][2]) return s(a);
      const v = (3 * s(a) - s(next)) / 2;
      return v * s(a) <= 0 ? 0 : Math.abs(v) > 3 * Math.abs(s(a)) ? 3 * s(a) : v;
    }
    const p = s(k - 1), q = s(k);
    return p * q <= 0 ? 0 : (2 * p * q) / (p + q);
  };
  const d = h(i), u = (T - c[i][0]) / d, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * c[i][1] + (u3 - 2 * u2 + u) * d * m(i, 1) + (-2 * u3 + 3 * u2) * c[i + 1][1] + (u3 - u2) * d * m(i + 1, -1);
};

export type Part = { p: string; c: number; w: number };
const row = (d: Diagram, T: number) =>
  d.pieces.filter((p) => p.from <= T && T <= p.to).map((p) => ({ p: p.p, l: at(p.l, T), r: at(p.r, T) })).sort((a, b) => a.l + a.r - b.l - b.r);

/** Fázy pri danom zložení a teplote: zloženie každej a jej hmotnostný podiel podľa pákového pravidla. */
export function phases(d: Diagram, c: number, T: number): Part[] {
  const r = row(d, T), e = (d.x[1] - d.x[0]) * 1e-7, one = r.find((p) => p.l - e <= c && c <= p.r + e);
  if (one) return [{ p: one.p, c, w: 1 }];
  const i = r.findIndex((p) => p.l > c), L = r[i - 1], R = r[i];
  if (!L || !R) return [];
  return [{ p: L.p, c: L.r, w: (R.l - c) / (R.l - L.r) }, { p: R.p, c: R.l, w: (c - L.r) / (R.l - L.r) }];
}

/** Úsek krivky chladnutia. hold je prodleva, grow znamená, že jedna fáza vzniká na úkor druhej. */
export type Step = { hi: number; lo: number; kind: "cool" | "grow" | "hold"; from: string[]; to: string[]; reaction?: Reaction };

export function cooling(d: Diagram, c: number): Step[] {
  const key = (T: number) => phases(d, c, T).map((p) => p.p), same = (a: string[], b: string[]) => a.join() === b.join();
  const [y0, y1] = d.y, N = 900, cuts: { T: number; up: string[]; down: string[] }[] = [];
  let hi = y1 - 1e-6, up = key(hi);
  for (let k = 1; k <= N; k++) {
    const lo = y1 - ((y1 - y0) * k) / N + (k === N ? 1e-6 : 1.3e-5), down = key(lo);
    if (!same(up, down)) {
      let a = hi, b = lo;
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (same(key(m), up)) a = m; else b = m; }
      cuts.push({ T: (a + b) / 2, up, down: key(b - (y1 - y0) * 1e-5) });
    }
    hi = lo; up = down;
  }
  const out: Step[] = [];
  let top = y1, prev: string[] = key(y1 - 1e-6), held = false;
  const run = (lo: number, now: string[], next: string[] | null) => {
    if (now.length === 1) out.push({ hi: top, lo, kind: "cool", from: now, to: now });
    else {
      const old = !held && out.length ? out.at(-1)!.from[0] : null, goal = next?.length === 1 ? next[0] : null;
      // nová fáza vzniká zo starej; po reakcii len vtedy, keď ostala tavenina alebo druhá fáza úplne zanikne
      const start = old && now.includes(old) ? old : now.includes("L") ? "L" : goal ? now.find((p) => p !== goal)! : null;
      if (start) out.push({ hi: top, lo, kind: "grow", from: [start], to: now.filter((p) => p !== start) });
      else out.push({ hi: top, lo, kind: "cool", from: now, to: now });
    }
  };
  for (const cut of cuts) {
    run(cut.T, prev, cut.down);
    const r = d.reactions.find((x) => Math.abs(x.T - cut.T) < (y1 - y0) * 1e-3 && x.from < c && c < x.to);
    held = !!r || (cut.up.length === 1 && cut.down.length === 1);
    if (held) out.push({ hi: cut.T, lo: cut.T, kind: "hold", from: r?.eq[0] ?? cut.up, to: r?.eq[1] ?? cut.down, reaction: r });
    top = cut.T; prev = cut.down;
  }
  run(y0, prev, null);
  return out;
}

/** Hranice na kreslenie: lomené čiary [zloženie, teplota] bez okrajov diagramu. */
export function borders(d: Diagram): number[][][] {
  const out: number[][][] = [], N = 60;
  for (const p of d.pieces) {
    const a = Math.max(p.from, d.y[0]), b = Math.min(p.to, d.y[1]);
    for (const c of p.l === p.r ? [p.l] : [p.l, p.r]) {
      let line: number[][] = [];
      const end = () => { if (line.length > 1) out.push(line); line = []; };
      const mid = typeof c === "number" ? [] : c.map((q) => q[0]).filter((T) => T > a && T < b);
      const Ts = [...Array.from({ length: N + 1 }, (_, i) => a + ((b - a) * i) / N), ...mid].sort((x, y) => x - y);
      Ts.forEach((T, i) => {
        const x = at(c, T), edge = (v: number) => v <= d.x[0] + 1e-9 || v >= d.x[1] - 1e-9;
        if (!edge(x)) line.push([x, T]);
        else {
          if (line.length) line.push([x, T]);
          end();
          if (i + 1 < Ts.length && !edge(at(c, Ts[i + 1]))) line.push([x, T]);
        }
      });
      end();
    }
  }
  return out;
}

export const outline = (d: Diagram, p: Piece): number[][] => {
  const a = Math.max(p.from, d.y[0]), b = Math.min(p.to, d.y[1]), Ts = Array.from({ length: 61 }, (_, i) => a + ((b - a) * i) / 60);
  return [...Ts.map((T) => [at(p.l, T), T]), ...Ts.reverse().map((T) => [at(p.r, T), T])];
};

const tagCache = new Map<Diagram, Diagram["tags"]>();
/** Popisky oblastí: ručné z diagramu, inak miesto, kde má oblasť najviac voľného priestoru. */
export function tagsOf(d: Diagram): Diagram["tags"] {
  if (d.tags.length) return d.tags;
  if (tagCache.has(d)) return tagCache.get(d)!;
  const N = 72, X = (i: number) => d.x[0] + ((i + .5) / N) * (d.x[1] - d.x[0]), Y = (j: number) => d.y[0] + ((j + .5) / N) * (d.y[1] - d.y[0]);
  const key = Array.from({ length: N }, (_, j) => Array.from({ length: N }, (_, i) => phases(d, X(i), Y(j)).map((p) => p.p).sort((a, b) => Number(b === "L") - Number(a === "L")).join("+")));
  const seen = key.map((r) => r.map(() => false)), out: Diagram["tags"] = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (seen[j][i] || !key[j][i]) continue;
    const k = key[j][i], area: [number, number][] = [[i, j]], wide = k.includes("+") ? (k.length > 5 ? 3.4 : 2.2) : 1.1;
    seen[j][i] = true;
    for (const [a, b] of area) for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (key[v]?.[u] === k && !seen[v][u]) { seen[v][u] = true; area.push([u, v]); }
    let best = [-1, 0, 0];
    for (const [a, b] of area) {
      let m = 0;
      const fits = (m: number) => { for (let v = -m; v <= m; v++) for (let u = -Math.round(m * wide); u <= Math.round(m * wide); u++) if (key[b + v]?.[a + u] !== k) return false; return true; };
      while (fits(m + 1)) m++;
      if (m > best[0]) best = [m, a, b];
    }
    if (best[0] > 0) out.push([X(best[1]), Y(best[2]), k]);
  }
  tagCache.set(d, out);
  return out;
}

export const FE = { alpha: .02, eutectoid: .765, gamma: 2.14, eutectic: 4.3, cementite: 6.687 };

/** Štruktúrne zložky pri izbovej teplote (výpočet tesne pod 727 °C), kľúče sú v slovníku phase.parts. */
export function structure(c: number): { k: string; w: number }[] {
  const { alpha, eutectoid: S, gamma, eutectic: E, cementite: K } = FE, all = (k: string) => [{ k, w: 1 }];
  if (c <= alpha) return all("ferrite");
  if (c < S) return [{ k: "ferrite", w: (S - c) / (S - alpha) }, { k: "pearlite", w: (c - alpha) / (S - alpha) }];
  if (c === S) return all("pearlite");
  if (c <= gamma) return [{ k: "cementite2", w: (c - S) / (K - S) }, { k: "pearlite", w: (K - c) / (K - S) }];
  if (c < E) {
    // proeutektický austenit sa rozpadne na sekundárny cementit a perlit
    const pro = (E - c) / (E - gamma), second = (gamma - S) / (K - S);
    return [{ k: "pearlite", w: pro * (1 - second) }, { k: "cementite2", w: pro * second }, { k: "ledeburite", w: 1 - pro }];
  }
  if (c === E) return all("ledeburite");
  return [{ k: "cementite1", w: (c - E) / (K - E) }, { k: "ledeburite", w: (K - c) / (K - E) }];
}

const lens = { l: [[1000, 100], [1080, 62], [1200, 0]], s: [[1000, 100], [1080, 40], [1200, 0]] };
const C = "AₘBₙ";
const FeTop: Piece[] = [
  { p: "δ", l: 0, r: [[1392, 0], [1499, .1, 1], [1536, 0]], from: 1392, to: 1536 },
];
const peritecticFe: Reaction = { T: 1499, from: .1, to: .51, kind: "peritectic", eq: [["L", "δ"], ["γ"]] };

export const diagrams: Record<string, Diagram> = {
  ...program3,
  "ni-cu": {
    a: "Ni", b: "Cu", of: "Cu", x: [0, 100], y: [1000, 1500], dx: 10, dy: 100, digits: 0,
    pieces: [
      { p: "L", l: [[1083, 100], [1200, 77], [1300, 54], [1400, 26], [1453, 0]], r: 100, from: 1083, to: 9999 },
      { p: "α", l: 0, r: [[1083, 100], [1100, 91], [1200, 60], [1300, 35], [1400, 13], [1453, 0]], from: 0, to: 1453 },
    ],
    reactions: [], tags: [[66, 1420, "L"], [52, 1268, "α+L"], [26, 1140, "α"]],
  },
  "pb-sn": {
    a: "Pb", b: "Sn", of: "Sn", x: [0, 100], y: [0, 400], dx: 10, dy: 50, digits: 1,
    pieces: [
      { p: "L", l: [[183, 62], [220, 50], [265, 31], [300, 16], [327, 0]], r: [[183, 62], [200, 71], [218, 83], [232, 100]], from: 183, to: 9999 },
      { p: "α", l: 0, r: [[0, 2.6], [20, 3], [50, 4.2], [100, 7], [150, 12], [183, 18, 1], [220, 15], [270, 9], [327, 0]], from: 0, to: 327 },
      { p: "β", l: [[0, 100], [100, 99.5], [183, 97.5, 1], [232, 100]], r: 100, from: 0, to: 232 },
    ],
    reactions: [{ T: 183, from: 18, to: 97.5, kind: "eutectic", eq: [["L"], ["α", "β"]] }],
    tags: [[58, 320, "L"], [29, 222, "α+L"], [86, 198, "β+L"], [6.5, 190, "α"], [50, 90, "α+β"]],
  },
  "eutektikum-bez-rozpustnosti": {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1000], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: [[500, 45], [700, 30], [900, 0]], r: [[500, 45], [600, 70], [700, 100]], from: 500, to: 9999 },
      { p: "A", l: 0, r: 0, from: 0, to: 900 }, { p: "B", l: 100, r: 100, from: 0, to: 700 },
    ],
    reactions: [{ T: 500, from: 0, to: 100, kind: "eutectic", eq: [["L"], ["A", "B"]] }],
    tags: [[60, 850, "L"], [17, 620, "L+A"], [80, 560, "L+B"], [48, 350, "A+B"]],
  },
  "pt-re": {
    a: "Pt", b: "Re", of: "Re", x: [0, 100], y: [800, 3400], dx: 10, dy: 400, digits: 0,
    pieces: [
      { p: "L", l: 0, r: [[1769, 0], [2000, 14], [2200, 25], [2450, 42, 1], [2600, 47], [2800, 58.5], [3000, 76], [3180, 100]], from: 1769, to: 9999 },
      { p: "α", l: [[1769, 0], [2000, 20], [2200, 33], [2450, 46]], r: [[800, 39], [1600, 39.5], [2000, 41.5], [2450, 46]], from: 0, to: 2450 },
      { p: "β", l: [[800, 59.5], [1600, 59], [2000, 57.5], [2450, 54, 1], [2600, 67.5], [2800, 80], [3000, 91], [3180, 100]], r: 100, from: 0, to: 3180 },
    ],
    reactions: [{ T: 2450, from: 42, to: 54, kind: "peritectic", eq: [["L", "β"], ["α"]] }],
    tags: [[28, 2850, "L"], [68, 2750, "L+β"], [13, 2240, "L+α"], [18, 1450, "α"], [49, 1450, "α+β"], [82, 1600, "β"]],
  },
  peritektikum: {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1200], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: [[400, 100], [550, 86], [700, 70, 1], [900, 42], [1100, 0]], r: 100, from: 400, to: 9999 },
      { p: "α", l: 0, r: [[200, 8], [500, 13], [700, 20, 1], [900, 13], [1100, 0]], from: 0, to: 1100 },
      { p: "β", l: [[200, 42], [500, 43], [700, 45]], r: [[400, 100], [550, 68], [700, 45]], from: 0, to: 700 },
    ],
    reactions: [{ T: 700, from: 20, to: 70, kind: "peritectic", eq: [["L", "α"], ["β"]] }],
    tags: [[68, 1000, "L"], [27, 850, "L+α"], [76, 590, "L+β"], [7, 620, "α"], [27, 420, "α+β"], [78, 330, "β"]],
  },
  eutektoid: {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1300], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: lens.l, r: 100, from: 1000, to: 9999 },
      { p: "γ", l: [[500, 45], [650, 26], [800, 0]], r: [[500, 45, 1], [600, 74], [700, 100, 1], [1000, 100, 1], [1080, 40], [1200, 0]], from: 500, to: 1200 },
      { p: "α", l: 0, r: [[200, 3], [350, 6], [500, 13, 1], [650, 9], [800, 0]], from: 0, to: 800 },
      { p: "β", l: [[200, 97], [350, 95], [500, 90, 1], [600, 94], [700, 100]], r: 100, from: 0, to: 700 },
    ],
    reactions: [{ T: 500, from: 13, to: 90, kind: "eutectoid", eq: [["γ"], ["α", "β"]] }],
    tags: [[70, 1210, "L"], [50, 1080, "L+γ"], [50, 820, "γ"], [20, 600, "α+γ"], [83, 570, "γ+β"], [5, 560, "α"], [96, 500, "β"], [48, 340, "α+β"]],
  },
  peritektoid: {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1300], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: lens.l, r: 100, from: 1000, to: 9999 },
      { p: "γ", l: [[400, 100], [520, 88], [650, 70, 1], [800, 42], [900, 0]], r: [[1000, 100, 1], [1080, 40], [1200, 0]], from: 400, to: 1200 },
      { p: "α", l: 0, r: [[200, 8], [450, 13], [650, 20, 1], [800, 13], [900, 0]], from: 0, to: 900 },
      { p: "β", l: [[200, 42], [450, 43], [650, 45]], r: [[400, 100], [520, 68], [650, 45]], from: 0, to: 650 },
    ],
    reactions: [{ T: 650, from: 20, to: 70, kind: "peritectoid", eq: [["γ", "α"], ["β"]] }],
    tags: [[70, 1210, "L"], [50, 1080, "L+γ"], [66, 860, "γ"], [30, 735, "α+γ"], [75, 560, "γ+β"], [8, 600, "α"], [27, 400, "α+β"], [78, 330, "β"]],
  },
  "faza-peritekticka": {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1200], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: [[450, 78], [650, 72], [850, 60, 1], [1000, 35], [1100, 0]], r: [[450, 78], [530, 88], [600, 100]], from: 450, to: 9999 },
      { p: "α", l: 0, r: [[200, 6], [500, 9], [850, 15, 1], [1000, 10], [1100, 0]], from: 0, to: 1100 },
      { p: "γ", l: [[200, 30], [500, 33], [850, 38]], r: [[200, 42], [450, 50, 1], [650, 47], [850, 38]], from: 0, to: 850 },
      { p: "β", l: [[200, 98], [450, 93, 1], [600, 100]], r: 100, from: 0, to: 600 },
    ],
    reactions: [{ T: 850, from: 15, to: 60, kind: "peritectic", eq: [["L", "α"], ["γ"]] }, { T: 450, from: 50, to: 93, kind: "eutectic", eq: [["L"], ["γ", "β"]] }],
    tags: [[70, 1030, "L"], [24, 930, "L+α"], [60, 600, "L+γ"], [7, 700, "α"], [20, 500, "α+γ"], [39, 480, "γ"], [89, 490, "L+β"], [70, 320, "γ+β"]],
  },
  "zlucenina-peritekticka": {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1200], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: [[450, 78], [650, 72], [850, 60, 1], [1000, 35], [1100, 0]], r: [[450, 78], [530, 88], [600, 100]], from: 450, to: 9999 },
      { p: "α", l: 0, r: [[200, 6], [500, 9], [850, 15, 1], [1000, 10], [1100, 0]], from: 0, to: 1100 },
      { p: C, l: 38, r: 38, from: 0, to: 850 },
      { p: "β", l: [[200, 98], [450, 93, 1], [600, 100]], r: 100, from: 0, to: 600 },
    ],
    reactions: [{ T: 850, from: 15, to: 60, kind: "peritectic", eq: [["L", "α"], [C]] }, { T: 450, from: 38, to: 93, kind: "eutectic", eq: [["L"], [C, "β"]] }],
    tags: [[70, 1030, "L"], [24, 930, "L+α"], [54, 620, `L+${C}`], [7, 700, "α"], [23, 520, `α+${C}`], [89, 490, "L+β"], [66, 320, `${C}+β`]],
  },
  "faza-v-maxime": {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1100], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: 0, r: 100, from: 900, to: 9999 },
      { p: "L", l: [[500, 25], [640, 16], [750, 0]], r: [[500, 25], [720, 33], [900, 50]], from: 500, to: 900 },
      { p: "L", l: [[450, 78], [700, 68], [900, 50]], r: [[450, 78], [620, 88], [800, 100]], from: 450, to: 900 },
      { p: "α", l: 0, r: [[200, 3], [500, 9, 1], [750, 0]], from: 0, to: 750 },
      { p: "γ", l: [[200, 46], [500, 42, 1], [720, 44], [900, 50]], r: [[200, 54], [450, 59, 1], [700, 57], [900, 50]], from: 0, to: 900 },
      { p: "β", l: [[200, 98], [450, 92, 1], [800, 100]], r: 100, from: 0, to: 800 },
    ],
    reactions: [{ T: 500, from: 9, to: 42, kind: "eutectic", eq: [["L"], ["α", "γ"]] }, { T: 450, from: 59, to: 92, kind: "eutectic", eq: [["L"], ["γ", "β"]] }],
    tags: [[50, 1020, "L"], [35, 600, "L+γ"], [65, 560, "L+γ"], [50, 600, "γ"], [13, 545, "L+α"], [89, 560, "L+β"], [25, 350, "α+γ"], [75, 320, "γ+β"]],
  },
  "zlucenina-v-maxime": {
    a: "A", b: "B", of: "B", x: [0, 100], y: [200, 1100], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: 0, r: 100, from: 900, to: 9999 },
      { p: "L", l: [[500, 25], [640, 16], [750, 0]], r: [[500, 25], [720, 33], [900, 50]], from: 500, to: 900 },
      { p: "L", l: [[450, 78], [700, 68], [900, 50]], r: [[450, 78], [620, 88], [800, 100]], from: 450, to: 900 },
      { p: "α", l: 0, r: [[200, 3], [500, 9, 1], [750, 0]], from: 0, to: 750 },
      { p: C, l: 50, r: 50, from: 0, to: 900 },
      { p: "β", l: [[200, 98], [450, 92, 1], [800, 100]], r: 100, from: 0, to: 800 },
    ],
    reactions: [{ T: 500, from: 9, to: 50, kind: "eutectic", eq: [["L"], ["α", C]] }, { T: 450, from: 50, to: 92, kind: "eutectic", eq: [["L"], [C, "β"]] }],
    tags: [[50, 1020, "L"], [39, 580, `L+${C}`], [63, 560, `L+${C}`], [13, 545, "L+α"], [89, 560, "L+β"], [27, 350, `α+${C}`], [74, 320, `${C}+β`]],
  },
  zlozity: {
    a: "A", b: "B", of: "B", x: [0, 100], y: [400, 1400], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: [[720, 78], [860, 74], [980, 65, 1], [1120, 42], [1200, 0]], r: [[720, 78], [840, 81, 1], [920, 90], [960, 100]], from: 720, to: 9999 },
      { p: "α", l: [[600, 39], [690, 34], [780, 27, 1], [850, 14], [900, 0]], r: [[600, 39], [800, 41], [980, 44, 1], [1120, 33], [1200, 0]], from: 600, to: 1200 },
      { p: "β", l: 0, r: [[400, 2], [600, 5], [780, 10, 1], [900, 0]], from: 0, to: 900 },
      { p: `(${C})₂`, l: 19, r: 19, from: 520, to: 780 }, { p: `(${C})₁`, l: 19, r: 19, from: 0, to: 520 },
      { p: "ε", l: [[400, 54], [600, 49, 1], [800, 51], [980, 55]], r: [[400, 57], [720, 64, 1], [860, 61], [980, 55]], from: 0, to: 980 },
      { p: "δ", l: [[400, 96], [560, 92], [720, 87, 1], [840, 89]], r: [[760, 100], [800, 93], [840, 89]], from: 0, to: 840 },
      { p: "γ", l: [[760, 100], [800, 95.5], [840, 93, 1], [960, 100]], r: 100, from: 760, to: 960 },
    ],
    reactions: [
      { T: 980, from: 44, to: 65, kind: "peritectic", eq: [["L", "α"], ["ε"]] },
      { T: 840, from: 81, to: 93, kind: "peritectic", eq: [["L", "γ"], ["δ"]] },
      { T: 780, from: 10, to: 27, kind: "peritectoid", eq: [["α", "β"], [`(${C})₂`]] },
      { T: 720, from: 64, to: 87, kind: "eutectic", eq: [["L"], ["ε", "δ"]] },
      { T: 600, from: 19, to: 49, kind: "eutectoid", eq: [["α"], [`(${C})₂`, "ε"]] },
      { T: 520, from: 3.6, to: 51, kind: "modification", eq: [[`(${C})₂`], [`(${C})₁`]] },
    ],
    tags: [[68, 1230, "L"], [45, 1060, "L+α"], [22, 980, "α"], [4, 620, "β"], [11, 838, "α+β"], [47, 790, "α+ε"], [56, 690, "ε"], [66, 830, "L+ε"], [26, 660, "α+…"], [76, 560, "ε+δ"], [97, 560, "δ"], [98, 860, "γ"], [89, 900, "L+γ"]],
  },
  uloha: {
    a: "A", b: "B", of: "B", x: [0, 100], y: [400, 1400], dx: 10, dy: 100, digits: 0, model: true,
    pieces: [
      { p: "L", l: [[640, 33], [900, 25], [1150, 14, 1], [1220, 0]], r: [[640, 33], [760, 36], [840, 44, 1], [920, 47], [990, 54, 1], [1100, 73], [1180, 100]], from: 640, to: 9999 },
      { p: "A", l: 0, r: 0, from: 0, to: 1220 },
      { p: "X", l: 8, r: 8, from: 0, to: 1150 },
      { p: "γ", l: [[400, 57], [520, 54], [640, 48, 1], [760, 51], [840, 57]], r: [[400, 63], [640, 61], [840, 57]], from: 0, to: 840 },
      { p: "Y", l: 67, r: 67, from: 0, to: 990 },
      { p: "δ", l: [[400, 78], [540, 79], [680, 83]], r: [[570, 100], [620, 89], [680, 83]], from: 0, to: 680 },
      { p: "β", l: [[570, 100], [620, 96], [680, 92, 1], [840, 88], [990, 85, 1], [1100, 94], [1180, 100]], r: 100, from: 570, to: 1180 },
    ],
    reactions: [
      { T: 1150, from: 0, to: 14, kind: "peritectic", eq: [["L", "A"], ["X"]] },
      { T: 990, from: 54, to: 85, kind: "peritectic", eq: [["L", "β"], ["Y"]] },
      { T: 840, from: 44, to: 67, kind: "peritectic", eq: [["L", "Y"], ["γ"]] },
      { T: 680, from: 67, to: 92, kind: "peritectoid", eq: [["Y", "β"], ["δ"]] },
      { T: 640, from: 8, to: 48, kind: "eutectic", eq: [["L"], ["X", "γ"]] },
    ],
    tags: [],
  },
  "fe-c": {
    a: "Fe", b: "Fe₃C", of: "C", x: [0, 6.687], y: [400, 1600], dx: 1, dy: 200, digits: 2,
    pieces: [
      { p: "L", l: [[1147, 4.3], [1250, 3.4], [1380, 2.05], [1499, .51, 1], [1536, 0]], r: [[1147, 4.3], [1220, 4.85], [1300, 5.6], [1370, 6.687]], from: 1147, to: 9999 },
      ...FeTop,
      { p: "γ", l: [[727, .765], [800, .36], [911, 0, 1], [1392, 0, 1], [1499, .16]], r: [[727, .765], [900, 1.25], [1147, 2.14, 1], [1300, 1.2], [1400, .65], [1499, .16]], from: 727, to: 1499 },
      { p: "α", l: 0, r: [[400, .002], [600, .008], [727, .02, 1], [911, 0]], from: 0, to: 911 },
      { p: "Fe₃C", l: 6.687, r: 6.687, from: 0, to: 1370 },
    ],
    reactions: [
      peritecticFe,
      { T: 1147, from: 2.14, to: 6.687, kind: "eutectic", eq: [["L"], ["γ", "Fe₃C"]] },
      { T: 727, from: .02, to: 6.687, kind: "eutectoid", eq: [["γ"], ["α", "Fe₃C"]] },
    ],
    tags: [[3.7, 1470, "L"], [2.15, 1230, "L+γ"], [5.75, 1205, "L+Fe₃C"], [.65, 1080, "γ"], [3.6, 930, "γ+Fe₃C"], [3.4, 580, "α+Fe₃C"], [.27, 762, "α+γ"], [.55, 480, "α", .006, 520]],
    parts: [[3.7, 1470, "L"], [2.15, 1230, "L+γ"], [5.75, 1205, "L+cementite1"], [.65, 1080, "γ"], [1.5, 860, "γ+cementite2"], [3.15, 1000, "γ+ledeburite0"], [5.5, 1000, "cementite1+ledeburite0"], [.27, 762, "α+γ"], [.4, 660, "ferrite+pearlite"], [1.45, 560, "pearlite+cementite2"], [3.2, 660, "pearlite+ledeburite"], [5.5, 560, "cementite1+ledeburite"], [.7, 450, "ferrite", .006, 500]],
    fill: {
      phases: [[3.7, 1480, "T"], [2.1, 1235, "T+A"], [5.75, 1210, "T+Cem"], [.7, 1080, "A"], [3.6, 930, "A+Cem"], [.25, 775, "F+A"], [3.4, 560, "F+Cem"]],
      parts: [[3.7, 1480, "T"], [2.1, 1235, "T+A"], [5.75, 1210, "T+CemI"], [.7, 1080, "A"], [1.55, 850, "A+CemII"], [3.2, 960, "A+L"], [4.3, 1060, "L"], [5.5, 960, "CemI+L"], [.25, 775, "F+A"], [.37, 620, "F+P"], [.765, 480, "P"], [1.5, 620, "P+CemII"], [3.2, 620, "P+Ltr"], [4.3, 480, "Ltr"], [5.5, 620, "CemI+Ltr"]],
    },
  },
  "fe-c-ocel": {
    a: "Fe", b: "", of: "C", x: [0, 2.2], y: [500, 1600], dx: .2, dy: 100, digits: 3, pieces: [], reactions: [],
    tags: [[1.5, 1500, "L"], [1.2, 1370, "L+γ"], [.8, 1080, "γ"], [1.75, 880, "γ+Fe₃C"], [1.2, 610, "α+Fe₃C"], [.22, 775, "α+γ"], [.19, 1522, "L+δ"], [.2, 560, "α", .004, 600]],
    parts: [[1.5, 1500, "L"], [1.2, 1370, "L+γ"], [.8, 1080, "γ"], [1.75, 880, "γ+cementite2"], [.36, 610, "ferrite+pearlite"], [1.45, 610, "pearlite+cementite2"], [.22, 775, "α+γ"], [.22, 540, "ferrite", .004, 580]],
  },
  "fe-c-peritektikum": {
    a: "Fe", b: "", of: "C", x: [0, .7], y: [1350, 1580], dx: .1, dy: 50, digits: 2, pieces: [], reactions: [peritecticFe],
    tags: [[.45, 1560, "L"], [.2, 1513, "L+δ"], [.022, 1480, "δ"], [.077, 1468, "δ+γ"], [.25, 1405, "γ"], [.5, 1470, "L+γ"]],
    fill: { phases: [[.45, 1560, "T"], [.2, 1513, "T+δF"], [.025, 1480, "δF"], [.083, 1462, "δF+A"], [.25, 1405, "A"], [.5, 1470, "T+A"]] },
  },
  "fe-grafit": {
    a: "Fe", b: "", of: "C", x: [0, 6], y: [400, 1600], dx: 1, dy: 200, digits: 2,
    pieces: [
      { p: "L", l: [[1153, 4.26], [1250, 3.4], [1380, 2.05], [1499, .51, 1], [1536, 0]], r: [[1153, 4.26], [1600, 5.41]], from: 1153, to: 9999 },
      ...FeTop,
      { p: "γ", l: [[738, .69], [800, .36], [911, 0, 1], [1392, 0, 1], [1499, .16]], r: [[738, .69], [900, 1.17], [1153, 2.11, 1], [1300, 1.2], [1400, .65], [1499, .16]], from: 738, to: 1499 },
      { p: "α", l: 0, r: [[400, .002], [600, .008], [738, .02, 1], [911, 0]], from: 0, to: 911 },
      { p: "G", l: 100, r: 100, from: 0, to: 9999 },
    ],
    reactions: [
      peritecticFe,
      { T: 1153, from: 2.11, to: 100, kind: "eutectic", eq: [["L"], ["γ", "G"]] },
      { T: 738, from: .02, to: 100, kind: "eutectoid", eq: [["γ"], ["α", "G"]] },
    ],
    tags: [[3.4, 1480, "L"], [2.15, 1230, "L+γ"], [5.3, 1300, "L+G"], [.65, 1080, "γ"], [3.6, 930, "γ+G"], [3.4, 580, "α+G"], [.27, 765, "α+γ"], [.5, 480, "α", .006, 520]],
  },
};
for (const k of ["fe-c-ocel", "fe-c-peritektikum"]) diagrams[k].pieces = diagrams["fe-c"].pieces;
diagrams["fe-c-ocel"].reactions = diagrams["fe-c"].reactions;

export type PhaseSpec = { d: string; c: number; t: number; parts?: boolean; bare?: boolean; fill?: "phases" | "parts"; caption?: string };

export function parsePhase(get: (name: string) => string | undefined): PhaseSpec {
  const id = get("d") ?? "", d = diagrams[id];
  if (!d) throw new Error(`neznámy diagram data-d="${id}"`);
  const c = Number(get("c")), t = Number(get("t"));
  if (!(c >= d.x[0] && c <= d.x[1] && t >= d.y[0] && t <= d.y[1])) throw new Error(`${id}: data-c alebo data-t je mimo diagramu`);
  const fill = get("fill") as PhaseSpec["fill"];
  if (fill !== undefined && !d.fill?.[fill]) throw new Error(`${id}: diagram nemá polia na doplnenie "${fill}"`);
  return { d: id, c, t, parts: get("parts") !== undefined && !!d.parts, bare: get("bare") !== undefined, fill };
}
