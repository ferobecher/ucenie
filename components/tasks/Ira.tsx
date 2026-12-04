"use client";

import { useState } from "react";
import { ira, timeAt } from "@/lib/tasks";
import { useT } from "../LangProvider";
import { useNumber, useWidth } from "./common";

const H = 400, m = { l: 46, r: 14, t: 16, b: 42 }, lo = Math.log10(.3), hi = 5;

/** Diagram IRA: prudké ochladenie na zvolenú teplotu, výdrž a dochladenie. */
export default function Ira() {
  const { t: all } = useT(), t = all.tasks.ira, f = useNumber(), [box, W] = useWidth();
  const [T, setT] = useState(600), [log, setLog] = useState(2.5);
  const X = (s: number) => m.l + ((Math.log10(s) - lo) / (hi - lo)) * (W - m.l - m.r), Y = (v: number) => H - m.b - (v / 800) * (H - m.t - m.b);
  const hold = 10 ** log, a = timeAt(ira.start, T), b = timeAt(ira.end, T), path = (c: number[][]) => `M${c.map(([v, s]) => `${X(s).toFixed(1)} ${Y(v).toFixed(1)}`).join("L")}`;
  const share = !a || !b ? 0 : Math.max(0, Math.min(1, (Math.log10(hold) - Math.log10(a)) / (Math.log10(b) - Math.log10(a))));
  const kind = T >= 538 ? "pearlite" : T >= 350 ? "upper" : T >= ira.Ms ? "lower" : "martensite";
  const when = (s: number) => (s < 60 ? `${f(s, s < 10 ? 1 : 0)} s` : s < 3600 ? `${f(s / 60, 0)} min` : `${f(s / 3600, 1)} h`);
  const out = T < ira.Ms ? t.below : share <= 0 ? t.none : share >= 1 ? t.all(t.kinds[kind]) : t.part(t.kinds[kind]);
  const stop = Math.max(hold, .45);
  return (
    <>
      <div ref={box}>
        <svg className="task-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.alt}>
          {[0, 100, 200, 300, 400, 500, 600, 700, 800].map((v) => <g key={v}><path d={`M${m.l} ${Y(v)}H${W - m.r}`} className="grid" /><text x={m.l - 7} y={Y(v) + 4} textAnchor="end">{v}</text></g>)}
          {[0, 1, 2, 3, 4, 5].map((e) => <g key={e}><path d={`M${X(10 ** e)} ${m.t}V${H - m.b}`} className="grid" /><text x={X(10 ** e)} y={H - m.b + 18} textAnchor={e === 5 ? "end" : "middle"}>10{["⁰", "¹", "²", "³", "⁴", "⁵"][e]}</text></g>)}
          <path d={`M${m.l} ${m.t}V${H - m.b}H${W - m.r}`} className="frame" />
          <text x={(W + m.l) / 2} y={H - 4} textAnchor="middle">{t.time}</text><text x={m.l + 5} y={m.t + 12}>°C</text>
          {([["A₁", ira.A1], ["Ms", ira.Ms], ["Mf", ira.Mf]] as const).map(([n, v]) => <g key={n}><path d={`M${m.l} ${Y(v)}H${W - m.r}`} className="mark" /><text x={W - m.r - 4} y={Y(v) - 6} textAnchor="end" className="tag">{n}</text></g>)}
          <path d={path(ira.start)} className="line" /><path d={path(ira.end)} className="line second" />
          <text x={X(1)} y={Y(330)} textAnchor="start" className="tag" style={{ fill: "var(--p-blue)" }}>{t.start}</text><text x={X(1500)} y={Y(330)} className="tag" style={{ fill: "var(--p-green)" }}>{t.end}</text>
          <path d={`M${X(.32)} ${Y(780)}L${X(.45)} ${Y(T)}H${X(stop)}L${X(Math.min(stop * 2, 10 ** hi))} ${Y(20)}`} className="guide" />
          <circle cx={X(stop)} cy={Y(T)} r={6} className="grip" />
        </svg>
      </div>
      <div className="plot-tools">
        <label className="plot-range"><span>{t.temp}</span><input type="range" min={100} max={700} step={5} value={T} onChange={(e) => setT(Number(e.target.value))} /><b className="num">{T} °C</b></label>
        <label className="plot-range"><span>{t.hold}</span><input type="range" min={-.3} max={4.9} step={.05} value={log} onChange={(e) => setLog(Number(e.target.value))} /><b className="num">{when(hold)}</b></label>
      </div>
      <div className="task-out" aria-live="polite">
        <p><b>{out}</b></p>
        {a && b && <p className="mut">{t.between(when(a), when(b))}</p>}
      </div>
    </>
  );
}
