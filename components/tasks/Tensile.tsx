"use client";

import { useState } from "react";
import { tensile } from "@/lib/tasks";
import { useT } from "../LangProvider";
import { Reveal, useNumber, useWidth, Versions } from "./common";

const D0 = 4, L0 = 20, S0 = (Math.PI * D0 ** 2) / 4, H = 380, m = { l: 52, r: 14, t: 26, b: 42 };

/** Program 1: ťahový diagram s rovnobežkou na odčítanie trvalého predĺženia. */
export default function Tensile() {
  const { t: all } = useT(), t = all.tasks, f = useNumber(), [box, W] = useWidth();
  const [v, setV] = useState(0), [s, setS] = useState(1), [open, setOpen] = useState(false);
  const a = tensile[v], end = a.p.at(-1)!, dL = end[0] - end[1] / a.k, hit = Math.abs(s - dL) < .035;
  const xm = v === 5 ? 3 : 6, ym = 10000, X = (x: number) => m.l + (x / xm) * (W - m.l - m.r), Y = (y: number) => H - m.b - (y / ym) * (H - m.t - m.b);
  const pick = (i: number) => { setV(i); setS(1); setOpen(false); };
  const Su = (Math.PI * a.du ** 2) / 4, best = Math.max(...a.p.map((p) => p[1])), at = a.p.find((p) => p[1] === best)!;
  const Re = (F: number) => f(F / S0), top = Math.min(ym, (xm - s) * a.k, a.Fm * 1.08);
  return (
    <>
      <div className="plot-tools">
        <Versions count={tensile.length} value={v} onPick={pick} />
        <output>d<sub>0</sub> = 4 mm, L<sub>0</sub> = 20 mm, d<sub>u</sub> = {f(a.du, 1)} mm, F<sub>eH</sub> = {a.FeH} N, F<sub>eL</sub> = {a.FeL} N, F<sub>m</sub> = {a.Fm} N</output>
      </div>
      <div ref={box}>
        <svg className="task-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.tensileAlt(v + 1)}>
          {Array.from({ length: 11 }, (_, i) => i * 1000).map((y) => <g key={y}><path d={`M${m.l} ${Y(y)}H${W - m.r}`} className="grid" />{y % 2000 === 0 && <text x={m.l - 7} y={Y(y) + 4} textAnchor="end">{y}</text>}</g>)}
          {Array.from({ length: xm * 2 + 1 }, (_, i) => i / 2).map((x) => <g key={x}><path d={`M${X(x)} ${m.t}V${H - m.b}`} className="grid" />{x % 1 === 0 && <text x={X(x)} y={H - m.b + 17} textAnchor="middle">{x}</text>}</g>)}
          <path d={`M${m.l} ${m.t}V${H - m.b}H${W - m.r}`} className="frame" />
          <text x={m.l - 40} y={15}>F [N]</text><text x={(W + m.l) / 2} y={H - 6} textAnchor="middle">{t.elongation} [mm]</text>
          <path d={`M${a.p.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("L")}`} className="line" />
          <path d={`M${X(s)} ${Y(0)}L${X(s + top / a.k)} ${Y(top)}`} className={hit ? "guide ok" : "guide"} />
          <circle cx={X(end[0])} cy={Y(end[1])} r={5} className="end" />
          <circle cx={X(s)} cy={Y(0)} r={6} className={hit ? "grip ok" : "grip"} />
          {open && <>
            <path d={`M${m.l} ${Y(a.Fm)}H${X(at[0])}`} className="mark" /><text x={X(at[0]) + 4} y={Y(a.Fm) - 8} className="tag">Fm</text>
            <path d={`M${m.l} ${Y(a.FeH)}H${X(a.FeH / a.k)}`} className="mark" /><text x={X(a.FeH / a.k) + 8} y={Y(a.FeL) + 22} className="tag">FeH, FeL</text>
            <path d={`M${X(0)} ${Y(0) - 10}H${X(dL)}`} className="span" /><text x={X(dL / 2)} y={Y(0) - 18} textAnchor="middle" className="tag">ΔL</text>
          </>}
        </svg>
      </div>
      <div className="plot-tools">
        <label className="plot-range"><span>{t.parallel}</span><input type="range" min={0} max={xm - .4} step={.01} value={s} onChange={(e) => setS(Number(e.target.value))} /><b className="num">{f(s, 2)} mm</b></label>
        <output role="status">{hit ? t.hit : t.miss}</output>
      </div>
      <Reveal open={open} set={setOpen}>
        <ol>
          <li>S<sub>0</sub> = π · 4² / 4 = {f(S0, 2)} mm², S<sub>u</sub> = π · {f(a.du, 1)}² / 4 = {f(Su, 2)} mm²</li>
          <li>R<sub>eH</sub> = {a.FeH} / {f(S0, 2)} = <b>{Re(a.FeH)} MPa</b>, R<sub>eL</sub> = {a.FeL} / {f(S0, 2)} = <b>{Re(a.FeL)} MPa</b>, R<sub>m</sub> = {a.Fm} / {f(S0, 2)} = <b>{Re(a.Fm)} MPa</b></li>
          <li>ΔL = {f(dL, 2)} mm, L<sub>u</sub> = {f(L0 + dL, 2)} mm, A = {f(dL, 2)} / 20 · 100 = <b>{f((dL / L0) * 100, 1)} %</b></li>
          <li>Z = (1 − {f(a.du, 1)}² / 4²) · 100 = <b>{f((1 - (a.du / D0) ** 2) * 100, 1)} %</b></li>
        </ol>
        <p className="mut">{t.tensileNote}</p>
      </Reveal>
    </>
  );
}
