"use client";

import { useRef } from "react";
import { useWidth } from "./common";

export type V = [number, number];
export type Grip = { p: V; set: (p: V) => void; label: string; cls?: string; /** false: bez prichytenia na štvrtiny */ snap?: boolean };
type Draw = { X: (x: number) => number; Y: (y: number) => number; line: (a: V, b: V) => { x1: number; y1: number; x2: number; y2: number } };

/** Rovina so súradnicami od −R do R. Body v `grips` sa dajú ťahať myšou, prstom aj šípkami. */
export function Board({ R, alt, grips, max = 500, children }: { R: number; alt: string; grips: Grip[]; max?: number; children: (d: Draw) => React.ReactNode }) {
  const [box, width] = useWidth(max), svg = useRef<SVGSVGElement>(null);
  const W = Math.min(width, max), u = W / (2 * R), X = (x: number) => W / 2 + x * u, Y = (y: number) => W / 2 - y * u;
  const line = (a: V, b: V) => ({ x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]) });
  const top = Math.floor(R), ticks = Array.from({ length: 2 * top + 1 }, (_, i) => i - top);
  const put = (g: Grip, p: V) => g.set(g.snap === false ? p : (p.map((v) => Math.max(0.25 - R, Math.min(R - 0.25, Math.round(v * 4) / 4))) as V));
  const drag = (g: Grip, e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    put(g, [((e.clientX - r.left) / r.width - 0.5) * 2 * R, (0.5 - (e.clientY - r.top) / r.height) * 2 * R]);
  };
  const key = (g: Grip, e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, V>)[e.key];
    if (!d) return;
    e.preventDefault();
    put(g, [g.p[0] + d[0] * 0.25, g.p[1] + d[1] * 0.25]);
  };
  return (
    <div ref={box}>
      <svg ref={svg} className="task-map board" style={{ maxWidth: max }} viewBox={`0 0 ${W} ${W}`} role="group" aria-label={alt}>
        <defs>{["blue", "green", "red", "mut"].map((c) => <marker key={c} id={`tip-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" className={`tip-${c}`} /></marker>)}</defs>
        {ticks.map((i) => <g key={i}><line className="grid" {...line([i, -R], [i, R])} /><line className="grid" {...line([-R, i], [R, i])} /></g>)}
        <line {...line([-R, 0], [R, 0])} className="axis" /><line {...line([0, -R], [0, R])} className="axis" />
        {[1, -1].map((i) => <g key={i}><text x={X(i)} y={Y(0) + 15} textAnchor="middle">{i < 0 ? "−1" : 1}</text><text x={X(0) - 5} y={Y(i) + 4} textAnchor="end">{i < 0 ? "−1" : 1}</text></g>)}
        {children({ X, Y, line })}
        {grips.map((g) => (
          <g key={g.label} className="pull" tabIndex={0} role="slider" aria-label={g.label} aria-valuenow={g.p[0]} aria-valuetext={`(${g.p.map((v) => +v.toFixed(2)).join("; ")})`}
            onKeyDown={(e) => key(g, e)} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(g, e); }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(g, e); }}>
            <circle cx={X(g.p[0])} cy={Y(g.p[1])} r={22} fill="transparent" />
            <circle cx={X(g.p[0])} cy={Y(g.p[1])} r={7} className={`knob ${g.cls ?? ""}`} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Šípka z počiatku (alebo z bodu `from`) s menovkou za hrotom. */
export function Arrow({ d, to, from = [0, 0], cls = "blue", name }: { d: Draw; to: V; from?: V; cls?: string; name?: string }) {
  const x = d.X(to[0]), y = d.Y(to[1]), dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy) || 1;
  return (
    <g>
      {l > 0.02 && <line {...d.line(from, to)} className={`arrow ${cls}`} markerEnd={`url(#tip-${cls})`} />}
      {name && <text className="tag" x={x + (dx / l) * 13} y={y - (dy / l) * 18 + 5} textAnchor={dx / l > 0.5 ? "start" : dx / l < -0.5 ? "end" : "middle"}>{name}</text>}
    </g>
  );
}
