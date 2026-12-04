"use client";

import "mafs/core.css";
import { Coordinates, Mafs, MovablePoint, usePaneContext, useTransformContext, vec } from "mafs";
import { useId, useMemo, useState } from "react";
import { compile, integral, slope } from "@/lib/expr";
import type { Color, PlotSpec } from "@/lib/plot";
import { useT } from "./LangProvider";

type F = (x: number) => number;
type P = [number, number];
const ink = (c: Color) => `var(--p-${c})`;

/** Krivka rozdelená tam, kde funkcia nie je definovaná alebo skáče, aby sa nekreslili falošné zvislé čiary. */
function pieces(f: F, a: number, b: number, height: number): P[][] {
  const N = 700, out: P[][] = [];
  let run: P[] = [];
  const end = () => { if (run.length > 1) out.push(run); run = []; };
  // okraj definičného oboru sa nájde polením, aby napríklad odmocnina začínala presne v krajnom bode
  const edge = (bad: number, good: number): P => {
    for (let i = 0; i < 40; i++) { const m = (bad + good) / 2; if (Number.isFinite(f(m))) good = m; else bad = m; }
    return [good, f(good)];
  };
  let px = a, py = f(a);
  if (Number.isFinite(py)) run.push([px, py]);
  for (let k = 1; k <= N; k++) {
    const x = a + ((b - a) * k) / N, y = f(x), was = Number.isFinite(py), is = Number.isFinite(y);
    if (was && !is) { run.push(edge(x, px)); end(); }
    else if (!was && is) run.push(edge(px, x), [x, y]);
    else if (is) {
      const jump = Math.abs(y - py);
      if (jump > height / 40) {
        // pri spojitej strmej krivke sa skok delením zmenší, pri nespojitosti nie
        let l = px, r = x, fl = py, fr = y;
        for (let i = 0; i < 30; i++) { const m = (l + r) / 2, fm = f(m); if (Math.abs(fm - fl) > Math.abs(fr - fm)) { r = m; fr = fm; } else { l = m; fl = fm; } }
        if (!(Math.abs(fr - fl) < jump / 2)) { if (Number.isFinite(fl)) run.push([l, fl]); end(); if (Number.isFinite(fr)) run.push([r, fr]); }
      }
      run.push([x, y]);
    }
    px = x; py = y;
  }
  end();
  return out;
}

function usePath() {
  const { viewTransform } = useTransformContext();
  return (pts: P[], close = false) => {
    const d = pts.map((p) => { const [x, y] = vec.transform(p, viewTransform); return `${x.toFixed(1)} ${Math.max(-4000, Math.min(4000, y)).toFixed(1)}`; });
    return d.length ? `M${d.join("L")}${close ? "Z" : ""}` : "";
  };
}

function Curve({ f, color, dash, from, to, thin }: { f: F; color: Color; dash?: boolean; from?: number; to?: number; thin?: boolean }) {
  const { xPaneRange: x, yPaneRange: y } = usePaneContext();
  const path = usePath(), a = Math.max(x[0], from ?? -Infinity), b = Math.min(x[1], to ?? Infinity);
  if (a >= b) return null;
  return <path d={pieces(f, a, b, y[1] - y[0]).map((r) => path(r)).join("")} fill="none" strokeWidth={thin ? 1.5 : 2.6} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash ? "7 6" : undefined} style={{ stroke: ink(color) }} />;
}

function Area({ f, g, from, to, color }: { f: F; g: F; from: number; to: number; color: Color }) {
  const path = usePath(), N = 160;
  if (from === to) return null;
  const xs = Array.from({ length: N + 1 }, (_, k) => from + ((to - from) * k) / N), ok = (h: F, x: number) => (Number.isFinite(h(x)) ? h(x) : 0);
  return <path d={path([...xs.map((x): P => [x, ok(f, x)]), ...xs.reverse().map((x): P => [x, ok(g, x)])], true)} style={{ fill: ink(color), fillOpacity: .2, stroke: "none" }} />;
}

function Line({ a, b, color, dash }: { a: P; b: P; color: Color; dash?: boolean }) {
  return <path d={usePath()([a, b])} fill="none" strokeWidth={dash ? 1.5 : 2.2} strokeDasharray={dash ? "6 5" : undefined} style={{ stroke: ink(color) }} />;
}

function Dot({ at, color, open, label, r = 5 }: { at: P; color: Color; open?: boolean; label?: string; r?: number }) {
  const { viewTransform } = useTransformContext(), [x, y] = vec.transform(at, viewTransform);
  return (
    <>
      <circle cx={x} cy={y} r={r} strokeWidth={2.2} style={{ stroke: ink(color), fill: open ? "var(--bg)" : ink(color) }} />
      {label && <text x={x + 9} y={y - 10} className="mafs-shadow" fontSize={15} style={{ fill: ink(color) }}>{label}</text>}
    </>
  );
}

/** Krok mriežky 1, 2 alebo 5 krát mocnina desiatich, aby popiskov nebolo priveľa. */
const step = (size: number, max: number) => {
  const p = 10 ** Math.floor(Math.log10(size / max));
  return [1, 2, 5, 10].map((k) => k * p).find((s) => size / s <= max) ?? p * 10;
};
const piLabel = (x: number) => {
  const k = Math.round((x / Math.PI) * 12), g = (a: number, b: number): number => (b ? g(b, a % b) : Math.abs(a)), d = g(k, 12) || 1, n = k / d, m = 12 / d;
  return k === 0 ? "0" : `${n === 1 ? "" : n === -1 ? "−" : String(n).replace("-", "−")}π${m === 1 ? "" : `/${m}`}`;
};

export default function PlotView({ spec }: { spec: PlotSpec }) {
  const { lang, t: all } = useT(), t = all.plot, uid = useId(), { mode, at, param } = spec;
  const [p, setP] = useState(param?.start ?? 0);
  const [x0, setX0] = useState(mode === "upto" ? (at[0] + spec.x[1]) / 2 : at[0] ?? 0);
  const [n, setN] = useState(mode === "riemann" ? 6 : 1);
  const [h, setH] = useState(1.5);
  const [eps, setEps] = useState((spec.y[1] - spec.y[0]) / 8);
  const [text, setText] = useState(spec.f[0]?.e ?? "");
  const [show, setShow] = useState<string[]>([]);

  const fmt = (v: number, d = 3) => {
    if (!Number.isFinite(v)) return "?";
    const s = String(Number(v.toFixed(d))).replace("-", "−");
    return lang === "en" ? s : s.replace(".", ",");
  };
  const fns = useMemo(() => {
    const vars = param ? ["x", param.name] : ["x"];
    const make = (e: string): F => { const c = compile(e, vars); return (x) => c(param ? { x, [param.name]: p } : { x }); };
    return { curves: spec.f.map((c) => make(c.e)), areas: spec.areas.map((a) => [make(a.e), make(a.g)] as const) };
  }, [spec, param, p]);
  const seq = useMemo(() => { if (!spec.seq) return null; const c = compile(spec.seq, ["n"]); return (k: number) => c({ n: k }); }, [spec]);
  const own = useMemo(() => { try { const c = compile(text); return ((x) => c({ x })) as F; } catch { return null; } }, [text]);

  const free = mode === "free", f: F = (free ? own : fns.curves[0]) ?? (() => NaN);
  // os na okraji sa odsunie dnu, aby boli vidno čísla pri nej
  const room = ([a, b]: P, d: number): P => [a === 0 ? -(b - a) * d : a, b];
  const [xa, xb] = room(spec.x, .03), [ya, yb] = room(spec.y, .1), w = xb - xa, unit = step(yb - ya, 8), xUnit = spec.pi ? (w > 14 ? Math.PI : w > 5 ? Math.PI / 2 : Math.PI / 4) : step(w, 9);
  // popisok pri okraji by sa orezal; pri voľnom grafe sa okraj posúva, tam ostávajú všetky
  const cut = (v: number, a: number, b: number, d: number) => Math.abs(v) < 1e-9 || (!free && (v - a < (b - a) * d || b - v < (b - a) * d));
  const number = (v: number) => fmt(v, 4);
  const at0: P = [x0, f(x0)], k = slope(f, x0);
  const range = (label: React.ReactNode, value: number, set: (v: number) => void, min: number, max: number, s: number, shown = fmt(value, 2)) => (
    <label className="plot-range">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={s} value={value} onChange={(e) => set(Number(e.target.value))} />
      <b className="num">{shown}</b>
    </label>
  );

  let inside: React.ReactNode = null, tools: React.ReactNode = null;
  if (mode === "tangent") {
    const line: F = (x) => at0[1] + k * (x - x0);
    inside = <><Curve f={line} color="red" /><Dot at={at0} color="red" /></>;
    tools = <>{range(<>x<sub>0</sub></>, x0, setX0, xa, xb, w / 200)}<output>{t.slope}: f′(x₀) = <b className="num">{fmt(k, 2)}</b></output></>;
  } else if (mode === "secant") {
    const b: P = [x0 + h, f(x0 + h)], s = (b[1] - at0[1]) / h;
    inside = <><Curve f={(x) => at0[1] + k * (x - x0)} color="gray" dash /><Curve f={(x) => at0[1] + s * (x - x0)} color="red" /><Dot at={at0} color="red" /><Dot at={b} color="red" /></>;
    tools = <>{range("h", h, setH, .01, 1.5, .01)}<output>{t.secant}: <b className="num">{fmt(s, 3)}</b>, {t.tangent}: <b className="num">{fmt(k, 3)}</b></output></>;
  } else if (mode === "riemann") {
    const [a, b] = at, d = (b - a) / n;
    let lower = 0, upper = 0;
    const bars = Array.from({ length: n }, (_, i) => {
      const l = a + i * d, ys = Array.from({ length: 13 }, (_, j) => f(l + (d * j) / 12)), lo = Math.min(...ys), hi = Math.max(...ys);
      lower += lo * d; upper += hi * d;
      return <g key={i}><Bar a={l} b={l + d} y={hi} color="red" /><Bar a={l} b={l + d} y={lo} color="blue" /></g>;
    });
    inside = bars;
    tools = <>{range(t.parts, n, setN, 1, 60, 1, String(n))}<output>{t.lower}: <b className="num">{fmt(lower)}</b>, {t.integral}: <b className="num">{fmt(integral(f, a, b))}</b>, {t.upper}: <b className="num">{fmt(upper)}</b></output></>;
  } else if (mode === "upto") {
    inside = <><Area f={f} g={() => 0} from={at[0]} to={x0} color="blue" /><Line a={[x0, 0]} b={at0} color="blue" dash /></>;
    tools = <>{range("x", x0, setX0, xa, xb, w / 200)}<output>{t.upto}: F(x) = <b className="num">{fmt(integral(f, at[0], x0), 2)}</b></output></>;
  } else if (mode === "taylor") {
    inside = <><Curve f={(x) => spec.coef.slice(0, n + 1).reduceRight((s, c) => s * (x - at[0]) + c, 0)} color="red" /><Dot at={[at[0], f(at[0])]} color="red" /></>;
    tools = range(t.order, n, setN, 0, spec.coef.length - 1, 1, String(n));
  } else if (mode === "limit" && seq) {
    const L = at[0], last = Math.floor(xb), out = Array.from({ length: 4000 }, (_, i) => i + 1).findLast((i) => !(Math.abs(seq(i) - L) < eps)) ?? 0;
    inside = <><Band a={L - eps} b={L + eps} color="green" /><Line a={[xa, L]} b={[xb, L]} color="green" dash />{out < last && out > 0 && <Line a={[out + .5, ya]} b={[out + .5, yb]} color="gray" dash />}</>;
    tools = <>{range("ε", eps, setEps, (yb - ya) / 100, (yb - ya) / 4, (yb - ya) / 400)}<output>{t.from} n = <b className="num">{out + 1}</b></output></>;
  } else if (mode === "limit") {
    const [c, L] = at;
    let d = 0;
    const s = w / 4000, fits = (x: number) => Math.abs(f(x) - L) < eps;
    while (d < w / 2 && fits(c + d + s) && fits(c - d - s)) d += s;
    inside = <><Band a={L - eps} b={L + eps} color="green" /><Area f={() => yb} g={() => ya} from={c - d} to={c + d} color="amber" /><Dot at={[c, L]} color="blue" open /></>;
    tools = <>{range("ε", eps, setEps, (yb - ya) / 60, (yb - ya) / 4, (yb - ya) / 400)}<output>{t.delta}: δ = <b className="num">{fmt(d, 2)}</b></output></>;
  } else if (free) {
    const second: F = (x) => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6;
    inside = <>{show.includes("f′") && <Curve f={(x) => slope(f, x)} color="red" />}{show.includes("f″") && <Curve f={second} color="green" />}</>;
    tools = (
      <>
        <div className="field"><label htmlFor={uid}>f(x) =</label><input id={uid} value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-invalid={!own} aria-describedby={`${uid}-rada`} />
          <p id={`${uid}-rada`} className={own ? "mut" : "error"}>{own ? t.freeHint : t.freeBad}</p></div>
        <div className="choice">{["f′", "f″"].map((s) => <button key={s} type="button" aria-pressed={show.includes(s)} onClick={() => setShow((v) => (v.includes(s) ? v.filter((y) => y !== s) : [...v, s]))}><i className="swatch" style={{ background: s === "f′" ? "var(--p-red)" : "var(--p-green)" }} />{s}</button>)}</div>
      </>
    );
  }
  const drag = mode === "tangent" || mode === "upto";
  return (
    <>
      <Mafs height={360} pan={free} zoom={free ? { min: .05, max: 20 } : false} preserveAspectRatio={false} viewBox={{ x: [xa, xb], y: [ya, yb], padding: 0 }}>
        <Coordinates.Cartesian
          xAxis={{ lines: xUnit, labels: (v) => (cut(v, xa, xb, .025) ? "" : spec.pi ? piLabel(v) : number(v)) }}
          yAxis={{ lines: unit, labels: (v) => (cut(v, ya, yb, .03) ? "" : number(v)) }}
        />
        {spec.areas.map((a, i) => <Area key={i} f={fns.areas[i][0]} g={fns.areas[i][1]} from={a.from} to={a.to} color={a.color} />)}
        {mode !== "riemann" ? null : inside}
        {spec.lines.map((v) => <Line key={v} a={[v, ya]} b={[v, yb]} color="gray" dash />)}
        {free ? <Curve f={f} color="blue" /> : spec.f.map((c, i) => <Curve key={i} f={fns.curves[i]} color={c.color} dash={c.dash} from={c.from} to={c.to} />)}
        {mode === "riemann" ? null : inside}
        {seq && Array.from({ length: Math.max(0, Math.floor(xb)) }, (_, i) => i + 1).map((i) => <Dot key={i} at={[i, seq(i)]} color={mode === "limit" && Math.abs(seq(i) - at[0]) >= eps ? "red" : "blue"} r={4} />)}
        {spec.points.map((d, i) => <Dot key={i} at={[d.x, d.y]} color={d.color} open={d.open} label={d.label} />)}
        {drag && Number.isFinite(at0[1]) && <MovablePoint point={at0} color={ink("red")} onMove={([x]) => setX0(x)} constrain={([x]) => { const c = Math.max(xa, Math.min(xb, x)); return [c, f(c)]; }} />}
      </Mafs>
      {(tools || param) && <div className="plot-tools">{param && range(param.name, p, setP, param.from, param.to, (param.to - param.from) / 100)}{tools}</div>}
    </>
  );
}

function Bar({ a, b, y, color }: { a: number; b: number; y: number; color: Color }) {
  return <path d={usePath()([[a, 0], [a, y], [b, y], [b, 0]], true)} strokeWidth={1} style={{ fill: ink(color), fillOpacity: .18, stroke: ink(color), strokeOpacity: .6 }} />;
}
function Band({ a, b, color }: { a: number; b: number; color: Color }) {
  const { xPaneRange: x } = usePaneContext();
  return <path d={usePath()([[x[0], a], [x[0], b], [x[1], b], [x[1], a]], true)} style={{ fill: ink(color), fillOpacity: .16, stroke: "none" }} />;
}
