import { compile, constant } from "./expr";

/**
 * Graf v kapitole: <figure class="plot" data-x="-2..3" data-y="-1..4" data-f="x^2 | blue"><figcaption>Popis</figcaption></figure>
 * Všetky možnosti sú opísané v content/GRAFY.md. Chybný predpis zhodí build.
 */
export type Color = "blue" | "red" | "green" | "amber" | "gray";
export type Curve = { e: string; color: Color; dash?: boolean; from?: number; to?: number; label?: string };
export type Mode = "tangent" | "secant" | "riemann" | "upto" | "taylor" | "limit" | "free";
export type PlotSpec = {
  x: [number, number];
  y: [number, number];
  /** Popisky osi x v násobkoch π. */
  pi?: boolean;
  f: Curve[];
  /** Plocha medzi dvoma krivkami. */
  areas: { e: string; g: string; from: number; to: number; color: Color }[];
  points: { x: number; y: number; label?: string; open?: boolean; color: Color }[];
  /** Zvislé čiarkované čiary. */
  lines: number[];
  /** Postupnosť: výraz v premennej n. */
  seq?: string;
  mode?: Mode;
  at: number[];
  /** Koeficienty Taylorovho polynómu. */
  coef: number[];
  param?: { name: string; from: number; to: number; start: number };
  caption?: string;
};

const COLORS = ["blue", "red", "green", "amber", "gray"];
const MODES = ["tangent", "secant", "riemann", "upto", "taylor", "limit", "free"];
const list = (s: string | undefined, sep = ";") => (s ?? "").split(sep).map((x) => x.trim()).filter(Boolean);
const range = (s: string): [number, number] => {
  const [a, b, rest] = s.split("..");
  if (b === undefined || rest !== undefined) throw new Error(`rozsah má tvar od..do: ${s}`);
  const r: [number, number] = [constant(a), constant(b)];
  if (r[0] >= r[1]) throw new Error(`rozsah je naopak: ${s}`);
  return r;
};

export function parsePlot(get: (name: string) => string | undefined): PlotSpec {
  const options = (parts: string[]) => {
    const o: { color?: Color; dash?: boolean; open?: boolean; range?: [number, number]; rest: string[] } = { rest: [] };
    for (const p of parts) {
      if (COLORS.includes(p)) o.color = p as Color;
      else if (p === "dash") o.dash = true;
      else if (p === "open") o.open = true;
      else if (/^[^@]+\.\.[^@]+$/.test(p)) o.range = range(p);
      else o.rest.push(p);
    }
    return o;
  };
  let param: PlotSpec["param"];
  const raw = get("param");
  if (raw) {
    const m = /^([a-z])\s*:\s*(.+)=(.+)$/.exec(raw.trim());
    if (!m) throw new Error(`param má tvar a: -3..3 = 1: ${raw}`);
    const [from, to] = range(m[2]);
    param = { name: m[1], from, to, start: constant(m[3]) };
  }
  const vars = param ? ["x", param.name] : ["x"];
  const check = (e: string) => { compile(e, vars); return e; };
  const need = (k: string) => { const v = get(k); if (!v) throw new Error(`chýba data-${k}`); return v; };
  const auto: Color[] = ["blue", "red", "green", "amber"];

  const spec: PlotSpec = {
    x: range(need("x")), y: range(need("y")), pi: get("pi") !== undefined, param,
    f: list(get("f")).map((c, i) => {
      const [e, ...parts] = list(c, "|"), o = options(parts);
      return { e: check(e), color: o.color ?? auto[i % 4], dash: o.dash, from: o.range?.[0], to: o.range?.[1], label: o.rest[0] };
    }),
    areas: list(get("area")).map((c) => {
      const parts = list(c, "|"), o = options(parts);
      if (!o.range || !o.rest[0]) throw new Error(`plocha má tvar f | g | od..do: ${c}`);
      return { e: check(o.rest[0]), g: check(o.rest[1] ?? "0"), from: o.range[0], to: o.range[1], color: o.color ?? "blue" };
    }),
    points: list(get("p")).map((c) => {
      const [xy, ...parts] = list(c, "|"), o = options(parts), [x, y] = xy.split(",").map(constant);
      if (y === undefined) throw new Error(`bod má tvar x,y: ${c}`);
      return { x, y, label: o.rest[0], open: o.open, color: o.color ?? "red" };
    }),
    lines: list(get("v")).map(constant),
    at: list(get("at"), ",").map(constant),
    coef: list(get("coef"), ",").map(constant),
  };
  const seq = get("seq"), mode = get("mode");
  if (seq) { compile(seq, ["n"]); spec.seq = seq; }
  if (mode) {
    if (!MODES.includes(mode)) throw new Error(`neznámy data-mode: ${mode}`);
    spec.mode = mode as Mode;
    const needed = { tangent: 1, secant: 1, riemann: 2, upto: 1, taylor: 1, limit: spec.seq ? 1 : 2, free: 0 }[spec.mode];
    if (spec.at.length !== needed) throw new Error(`režim ${mode} potrebuje v data-at počet čísel: ${needed}`);
    if (mode === "taylor" && !spec.coef.length) throw new Error("chýba data-coef");
    if (!spec.seq && !spec.f.length) throw new Error("chýba data-f");
  }
  return spec;
}
