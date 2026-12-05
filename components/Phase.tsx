"use client";

import { useEffect, useId, useRef, useState } from "react";
import { borders, cooling, type Diagram, diagrams, outline, type PhaseSpec, phases, structure, tagsOf } from "@/lib/phase";
import { useT } from "./LangProvider";

const INK: Record<string, string> = { L: "red", α: "blue", A: "blue", β: "amber", B: "amber", γ: "green", "Fe₃C": "amber", G: "gray", δ: "gray", ε: "violet", "AₘBₙ": "gray" };
const ink = (p: string) => `var(--p-${INK[p] ?? "gray"})`;

const H = 400, m = { l: 46, r: 14, t: 14, b: 40 };

/** Rozmery, stupnice a kreslenie čiar spoločné pre diagram aj slepý diagram. */
function useChart(d: Diagram) {
  const { lang, t: all } = useT(), t = all.phase, [W, setW] = useState(540), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  const [x0, x1] = d.x, [y0, y1] = d.y;
  const X = (v: number) => m.l + ((v - x0) / (x1 - x0)) * (W - m.l - m.r), Y = (v: number) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);
  const f = (v: number, n = d.digits) => { const s = v.toFixed(n); return lang === "en" ? s : s.replace(".", ","); };
  const path = (pts: number[][], close = false) => `M${pts.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join("L")}${close ? "Z" : ""}`;
  const ticks = (a: number, b: number, s: number) => Array.from({ length: Math.floor((b - a) / s + 1e-9) + 1 }, (_, i) => a + i * s);
  const xs = ticks(x0, x1, d.dx * (W < 420 && (x1 - x0) / d.dx > 7 ? 2 : 1)), ys = ticks(y0, y1, d.dy);
  return { t, W, box, X, Y, f, path, xs, ys };
}

/** Mriežka, osi, oblasti fáz a hranice. */
function Base({ d, c, plain }: { d: Diagram; c: ReturnType<typeof useChart>; plain?: boolean }) {
  const { t, W, X, Y, f, path, xs, ys } = c, [x0, x1] = d.x, [y0, y1] = d.y, id = useId();
  return (
    <>
      {xs.map((v) => <g key={v}><path d={`M${X(v)} ${m.t}V${H - m.b}`} className="grid" />{!(v === x0 || Math.abs(v - x1) < d.dx * .4) && <text x={X(v)} y={H - m.b + 17} textAnchor="middle">{f(v, d.dx < 1 ? 1 : 0)}</text>}</g>)}
      {ys.map((v) => <g key={v}><path d={`M${m.l} ${Y(v)}H${W - m.r}`} className="grid" /><text x={m.l - 7} y={Y(v) + 4} textAnchor="end">{f(v, 0)}</text></g>)}
      {!plain && d.pieces.map((p, i) => p.from < y1 && p.to > y0 && <path key={i} d={path(outline(d, p).map(([a, b]) => [Math.min(a, x1), b]), true)} style={{ fill: ink(p.p), fillOpacity: .13 }} />)}
      <clipPath id={id}><rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {borders(d).map((b, i) => <path key={i} d={path(b)} className="edge" />)}
        {d.reactions.map((r) => <path key={r.T} d={path([[r.from, r.T], [Math.min(r.to, x1), r.T]])} className="edge" />)}
      </g>
      <rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} className="frame" />
      <text x={m.l} y={H - m.b + 18} textAnchor="middle" className="el">{d.a}</text>
      <text x={W - m.r} y={H - m.b + 18} textAnchor={d.b.length > 2 ? "end" : "middle"} className="el">{d.b}</text>
      <text x={(m.l + W - m.r) / 2} y={H - 5} textAnchor="middle">{t.of(d.of)}{W > 400 ? ` (${t.mass})` : ""}</text>
      <text x={m.l + 5} y={m.t + 14}>°C</text>
    </>
  );
}

export function Phase({ spec }: { spec: PhaseSpec }) {
  return spec.fill ? <Fill spec={spec} fill={spec.fill} /> : <Live spec={spec} />;
}

/** Rovnovážny diagram s ťahateľným bodom, pákovým pravidlom a krivkou chladnutia. Pri data-bare sa opis ukáže až tlačidlom. */
function Live({ spec }: { spec: PhaseSpec }) {
  const d = diagrams[spec.d], chart = useChart(d), { t, W, box, X, Y, f, path, ys } = chart;
  const [c, setC] = useState(spec.c), [T, setTemp] = useState(spec.t), [parts, setParts] = useState(!!spec.parts), [open, setOpen] = useState(!spec.bare);
  const svg = useRef<SVGSVGElement>(null), [x0, x1] = d.x, [y0, y1] = d.y;
  const name = (p: string) => (p === "L" ? t.L : p === "G" ? t.G : p), list = (p: string[]) => p.map(name).join(" + ");
  const tag = (s: string) => s.split("+").map((p) => t.short[p] ?? name(p)).join(" + ");
  const now = phases(d, c, T), steps = cooling(d, c), stepC = (x1 - x0) / (d.digits === 3 ? 440 : d.digits === 2 ? 700 : d.model && d.digits === 1 ? 1000 : 200), cs = `${f(c, d.digits)} ${t.of(d.of)}`;
  const move = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect(), k = W / r.width;
    const nx = x0 + (((e.clientX - r.left) * k - m.l) / (W - m.l - m.r)) * (x1 - x0), ny = y0 + ((H - m.b - (e.clientY - r.top) * k) / (H - m.t - m.b)) * (y1 - y0);
    setC(Math.min(x1, Math.max(x0, Math.round(nx / stepC) * stepC))); setTemp(Math.min(y1, Math.max(y0, Math.round(ny))));
  };
  const room = structure(c);

  return (
    <figure className="plot phase">
      <div className={open ? "phase-grid" : "phase-grid bare"}>
        <div ref={box}>
          <svg ref={svg} className="phase-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${d.a}, ${d.b || d.of}. ${t.hint}`}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => { if (e.buttons) move(e); }}>
            <Base d={d} c={chart} plain={!open} />
            {open && (parts ? d.parts! : tagsOf(d)).map(([a, b, s, ax, ay]) => {
              const w = tag(s), small = W < 420;
              return <g key={s + a}>{ax !== undefined && ay !== undefined && <path d={`M${X(ax).toFixed(1)} ${Y(ay).toFixed(1)}L${(X(a) - w.length * 4 - 4).toFixed(1)} ${(Y(b) - 5).toFixed(1)}`} className="lead" />}<text x={X(a)} y={Y(b)} textAnchor="middle" className="tag" fontSize={small && w.length > 7 ? 10 : 14}>{parts && w.length > 12 ? w.split(" + ").map((u, i) => <tspan key={i} x={X(a)} dy={i ? 15 : 0}>{i ? `+ ${u}` : u}</tspan>) : w}</text></g>;
            })}
            <path d={`M${X(c)} ${m.t}V${H - m.b}`} className="alloy" />
            {open && now.length === 2 && <path d={path([[Math.max(now[0].c, x0), T], [Math.min(now[1].c, x1), T]])} className="tie" />}
            {open && now.length === 2 && now.map((p) => p.c <= x1 && <circle key={p.p} cx={X(p.c)} cy={Y(T)} r={5} style={{ fill: ink(p.p) }} />)}
            <circle cx={X(c)} cy={Y(T)} r={8} className="dot" />
          </svg>
        </div>
        {open && <Cooling steps={steps} Y={Y} H={H} m={m} label={t.curveOf(cs)} title={t.curve} time={t.time} list={list} ys={ys} f={f} T={T} />}
      </div>
      <div className="plot-tools">
        <label className="plot-range"><span>{t.comp}</span><input type="range" min={x0} max={x1} step={stepC} value={c} onChange={(e) => setC(Number(e.target.value))} /><b className="num">{f(c)} %</b></label>
        <label className="plot-range"><span>{t.temp}</span><input type="range" min={y0} max={y1} step={1} value={T} onChange={(e) => setTemp(Number(e.target.value))} /><b className="num">{f(T, 0)} °C</b></label>
        {d.parts && <div className="choice">{[false, true].map((v) => <button key={String(v)} type="button" aria-pressed={parts === v} onClick={() => setParts(v)}>{v ? t.partsView : t.phasesView}</button>)}</div>}
      </div>
      {spec.bare && <p className="task-go"><button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t.hide : t.show}</button></p>}
      {open && <div className="phase-out">
        <p><b>{list(now.map((p) => p.p))}</b>, {now.length === 1 ? t.one : t.two}</p>
        {now.length === 2 && <div className="phase-bar" aria-hidden>{now.map((p) => <i key={p.p} style={{ width: `${p.w * 100}%`, background: ink(p.p) }} />)}</div>}
        {now.length === 2 && <ul>{now.map((p) => <li key={p.p}><i style={{ background: ink(p.p) }} />{name(p.p)}: {t.share} <b className="num">{f(p.w * 100, 1)} %</b>, {t.has} <span className="num">{f(p.c, Math.max(1, d.digits))} {t.of(d.of)}</span></li>)}</ul>}
        {parts && <p>{t.structure}: {room.map((r, i) => <span key={r.k}>{i > 0 && ", "}{t.parts[r.k]} <b className="num">{f(r.w * 100, 1)} %</b></span>)}</p>}
        {spec.bare && <><p>{t.reactions}:</p><ol className="phase-re">{[...d.reactions].sort((a, b) => b.T - a.T).map((r) => <li key={r.T}><b className="num">{f(r.T, 0)} °C</b> {t.kinds[r.kind]}: {list(r.eq[0])} → {list(r.eq[1])}</li>)}</ol></>}
        {d.model && <p className="mut">{t.model}</p>}
      </div>}
      {spec.caption && <figcaption dangerouslySetInnerHTML={{ __html: spec.caption }} />}
    </figure>
  );
}

/** Slepý diagram: ku každému číslu sa vyberie názov oblasti školskými značkami. */
function Fill({ spec, fill }: { spec: PhaseSpec; fill: "phases" | "parts" }) {
  const d = diagrams[spec.d], chart = useChart(d), { t, W, box, X, Y, path } = chart, spots = d.fill![fill]!;
  const [pick, setPick] = useState<string[]>(spots.map(() => "")), [done, setDone] = useState(false);
  const options = [...new Set(spots.map((s) => s[2]))].sort((a, b) => a.length - b.length || a.localeCompare(b)), ok = pick.filter((p, i) => p === spots[i][2]).length;
  return (
    <figure className="plot phase">
      <div ref={box}>
        <svg className="phase-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.fillHint}>
          <Base d={d} c={chart} plain />
          {fill === "parts" && [[.765, 400, 727], [2.14, 400, 1147], [4.3, 400, 1147]].map(([x, a, b]) => <path key={x} d={path([[x, a], [x, b]])} className="alloy" />)}
          {spots.map(([x, y, s], i) => (
            <g key={i}>
              <circle cx={X(x)} cy={Y(y)} r={12} className={done ? (pick[i] === s ? "spot ok" : "spot bad") : pick[i] ? "spot on" : "spot"} />
              <text x={X(x)} y={Y(y) + 5} textAnchor="middle" className="el">{i + 1}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="fill-grid">
        {spots.map(([, , s], i) => (
          <label key={i} className={done ? (pick[i] === s ? "ok" : "bad") : ""}>
            <b className="num">{i + 1}</b>
            <select value={pick[i]} onChange={(e) => { setPick(pick.map((p, j) => (j === i ? e.target.value : p))); setDone(false); }}>
              <option value="">?</option>
              {options.map((o) => <option key={o}>{o}</option>)}
            </select>
            {done && pick[i] !== s && <span>{s}</span>}
          </label>
        ))}
      </div>
      <p className="task-go">
        <button type="button" className="btn" onClick={() => setDone(true)}>{t.check}</button>
        {done && <span role="status">{t.score(ok, spots.length)}</span>}
        {done && <button type="button" className="btn ghost" onClick={() => { setPick(spots.map(() => "")); setDone(false); }}>{t.again}</button>}
      </p>
      {spec.caption && <figcaption dangerouslySetInnerHTML={{ __html: spec.caption }} />}
    </figure>
  );
}

type CoolingProps = { steps: ReturnType<typeof cooling>; Y: (v: number) => number; H: number; m: { t: number; b: number }; label: string; title: string; time: string; list: (p: string[]) => string; ys: number[]; f: (v: number, n?: number) => string; T: number };

/** Pri vzniku novej fázy sa uvoľňuje teplo: krivka je vydutá na druhú stranu a reakcia je vodorovná prodleva. */
function Cooling({ steps, Y, H, m, label, title, time, list, ys, f, T }: CoolingProps) {
  const W = 290, l = 40, r = 10, total = steps.reduce((s, x) => s + len(x), 0), k = (W - l - r - 86) / total;
  function len(s: (typeof steps)[number]) { return s.kind === "hold" ? 60 : (Y(s.lo) - Y(s.hi)) * (s.kind === "grow" ? .75 : .42) + 4; }
  let x = l, last = -99;
  const out = steps.map((s, i) => {
    const w = len(s) * k, a = [x, Y(s.hi)], b = [x + w, Y(s.lo)], bend = s.kind === "grow" ? [a[0] + w * .72, a[1] + (b[1] - a[1]) * .28] : [a[0] + w * .28, a[1] + (b[1] - a[1]) * .72];
    x += w;
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], text = s.kind === "cool" ? list(s.from) : `${list(s.from)} → ${list(s.to)}`;
    let y = mid[1] + (s.kind === "hold" ? -7 : 2);
    if (y - last < 16) y = last + 16;
    last = y;
    return (
      <g key={i}>
        <path d={s.kind === "hold" ? `M${a}L${b}` : `M${a}Q${bend} ${b}`} className={`cool ${s.kind}`} />
        {i > 0 && <path d={`M${l} ${a[1]}H${a[0]}`} className="alloy" />}
        <text x={Math.min(Math.max(a[0], b[0]) + 8, W - r - text.length * 7.8)} y={y} className={s.kind === "cool" ? "" : "tag"} fontSize={13}>{text}</text>
      </g>
    );
  });
  return (
    <svg className="phase-cool" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}: ${steps.map((s) => `${f(s.hi, 0)} °C ${s.kind === "cool" ? list(s.from) : `${list(s.from)} → ${list(s.to)}`}`).join(", ")}`}>
      {ys.map((v) => <text key={v} x={l - 6} y={Y(v) + 4} textAnchor="end">{f(v, 0)}</text>)}
      <path d={`M${l} ${m.t}V${H - m.b}H${W - r}`} className="frame" />
      {out}
      <path d={`M${l} ${Y(T)}H${W - r}`} className="alloy" style={{ stroke: "var(--blue)" }} />
      <text x={(W + l) / 2} y={H - m.b + 18} textAnchor="middle">{time}</text>
      <text x={W - r} y={m.t + 12} textAnchor="end" className="el">{title}</text>
    </svg>
  );
}
