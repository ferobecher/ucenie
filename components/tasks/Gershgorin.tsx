"use client";

import { useState } from "react";
import { eigenvalues, type C } from "@/lib/la";
import { useT } from "../LangProvider";
import { Reveal, Versions, useNumber, useWidth } from "./common";

const real = (m: number[][]): C[][] => m.map((r) => r.map((v): C => [v, 0]));
/** Zo vzorovej skúšky, z prednášky a zo zbierky. */
const given: C[][][] = [
  real([[2, 3, 2, 5], [3, 0, -3, 2], [2, -3, 2, 3], [5, 2, 3, 0]]),
  [[[2, 0], [0, 1], [0, 0]], [[1, 0], [3, 0], [1, 0]], [[1, 0], [0, 1], [4, 0]]],
  real([[5, 1, -1], [1, 12, 0], [-1, 0, 2]]),
  real([[10, 0, -1], [0, 0, 1], [-1, 1, 5]]),
  real([[1, 2, -1], [3, 5, -3], [1, -2, -11]]),
];

/** Geršgorinove kruhy a skutočné vlastné čísla v nich. */
export function Gershgorin() {
  const { t } = useT(), w = t.la, f = useNumber(), [pick, setPick] = useState(0), [open, setOpen] = useState(false), a = given[pick];
  const n = (v: number) => f(v, Math.abs(v - Math.round(v)) > 1e-6 ? 2 : 0);
  const cx = ([p, i]: C) => {
    if (Math.abs(i) < 1e-6) return n(p);
    const im = `${Math.abs(Math.abs(i) - 1) < 1e-6 ? "" : n(Math.abs(i))}i`;
    return Math.abs(p) < 1e-6 ? `${i < 0 ? "−" : ""}${im}` : `${n(p)} ${i < 0 ? "−" : "+"} ${im}`;
  };
  return (
    <>
      <div className="plot-tools"><Versions count={given.length} value={pick} onPick={(i) => { setPick(i); setOpen(false); }} /></div>
      <div className="mxs">A = <table className="mx"><tbody>{a.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className={i === j ? "pivot" : undefined}>{cx(v)}</td>)}</tr>)}</tbody></table></div>
      <Reveal open={open} set={setOpen}><Discs a={a} n={n} cx={cx} alt={w.gershAlt} /></Reveal>
    </>
  );
}

function Discs({ a, n, cx, alt }: { a: C[][]; n: (v: number) => string; cx: (z: C) => string; alt: string }) {
  const { t } = useT(), w = t.la, [box, width] = useWidth();
  const discs = a.map((r, i) => ({ c: r[i], r: r.reduce((s, v, j) => (j === i ? s : s + Math.hypot(...v)), 0) })), values = eigenvalues(a).sort((p, q) => p[0] - q[0]);
  const lo = Math.min(0, ...discs.map((d) => d.c[0] - d.r)) - 1, hi = Math.max(0, ...discs.map((d) => d.c[0] + d.r)) + 1, top = Math.max(...discs.map((d) => Math.abs(d.c[1]) + d.r)) + 0.6;
  const W = width, u = Math.min(W / (hi - lo), 400 / (2 * top)), H = 2 * top * u, X = (x: number) => W / 2 + (x - (lo + hi) / 2) * u, Y = (y: number) => H / 2 - y * u, every = u < 14 ? 5 : u < 28 ? 2 : 1;
  const symmetric = a.every((r, i) => r.every((v, j) => v[1] === 0 && a[j][i][0] === v[0])), inside = discs.some((d) => Math.hypot(...d.c) <= d.r);
  return (
    <>
      <div ref={box}><svg className="task-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
        {discs.map((d, i) => <circle key={i} className="disc" cx={X(d.c[0])} cy={Y(d.c[1])} r={d.r * u} />)}
        <line className="axis" x1={0} x2={W} y1={Y(0)} y2={Y(0)} /><line className="axis" x1={X(0)} x2={X(0)} y1={0} y2={H} />
        {Array.from({ length: 80 }, (_, i) => i - 40).filter((i) => i && i % every === 0 && X(i) > 12 && X(i) < W - 26).map((i) => <g key={i}><line className="axis" x1={X(i)} x2={X(i)} y1={Y(0) - 4} y2={Y(0) + 4} /><text x={X(i)} y={Y(0) + 19} textAnchor="middle">{n(i)}</text></g>)}
        <text x={W - 4} y={Y(0) - 8} textAnchor="end">Re</text><text x={X(0) + 6} y={14}>Im</text>
        {discs.map((d, i) => <circle key={i} className="end" cx={X(d.c[0])} cy={Y(d.c[1])} r={3.5} />)}
        {values.map((z, i) => <circle key={i} className="hit" cx={X(z[0])} cy={Y(z[1])} r={6} />)}
      </svg></div>
      <ul className="task-list">{discs.map((d, i) => <li key={i}>S<sub>{i + 1}</sub>: {w.center} {cx(d.c)}, {w.radius} {n(d.r)}{symmetric && `, ⟨${n(d.c[0] - d.r)}; ${n(d.c[0] + d.r)}⟩`}</li>)}</ul>
      <p>{w.gershNote} {values.map(cx).join("; ")}.</p>
      <p className="res">{inside ? w.gershIn : w.gershOut}{symmetric && ` ${w.gershSym}`}</p>
    </>
  );
}
