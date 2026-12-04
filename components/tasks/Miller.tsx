"use client";

import { useState } from "react";
import { inPlane, millerTasks, type V3 } from "@/lib/tasks";
import { bar, Cell } from "../Cell";
import { useT } from "../LangProvider";
import { Reveal, useNumber, Versions } from "./common";

const len = (v: V3) => Math.hypot(...v), dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angle = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len(a) / len(b)))) * 180) / Math.PI;
const signed = (n: number) => (n < 0 ? `(−${-n})` : String(n));

/** Program 2: 25 zadaní smerov a rovín. Riešenie sa počíta, kresba je v bunke. */
export default function Miller() {
  const { t: all } = useT(), t = all.tasks, f = useNumber();
  const [v, setV] = useState(0), [k, setK] = useState(0), [open, setOpen] = useState(false);
  const { dirs, planes, last } = millerTasks[v], found = inPlane(last), Z: V3 = [0, 0, 1];
  const deg = (x: number) => { const all = Math.round(x * 60), d = Math.floor(all / 60); return `${d}° ${String(all - d * 60).padStart(2, "0")}′`; };
  const square = (a: V3) => a.map((n) => `${signed(n)}²`).join(" + "), root = (a: V3) => dot(a, a);
  return (
    <>
      <div className="plot-tools"><Versions count={millerTasks.length} value={v} onPick={(i) => { setV(i); setK(0); setOpen(false); }} /></div>
      <ol className="task-list">
        <li>{t.dirs}: {dirs.map((d, i) => <span key={i}>{i > 0 && ", "}[{bar(d)}]</span>)}</li>
        <li>{t.planes}: {planes.map((d, i) => <span key={i}>{i > 0 && ", "}({bar(d)})</span>)}</li>
        <li>{t.parallels}: ({bar(last)})</li>
      </ol>
      <Reveal open={open} set={setOpen}>
        <div className="choice">{[...dirs, ...planes].map((d, i) => <button key={i} type="button" aria-pressed={k === i} onClick={() => setK(i)}><span>{i < 3 ? "[" : "("}{bar(d)}{i < 3 ? "]" : ")"}</span></button>)}</div>
        <Cell key={`${v}-${k}`} spec={k < 3 ? { u: dirs[k] } : { h: planes[k - 3] }} />
        <ol>
          <li>
            {dirs.map((d, i) => <span key={i} className="row">|[{bar(d)}]| = √({square(d)}) = √{root(d)} = <b>{f(len(d), 3)}</b></span>)}
            <span className="row">cos φ = {f(dot(dirs[0], dirs[2])).replace("-", "−")} / √({root(dirs[0])} · {root(dirs[2])}), φ = <b>{deg(angle(dirs[0], dirs[2]))}</b></span>
          </li>
          <li>{planes.map((p, i) => <span key={i} className="row">({bar(p)}), (001): cos φ = {f(p[2]).replace("-", "−")} / √{root(p)}, φ = <b>{deg(angle(p, Z))}</b></span>)}</li>
          <li>{found.map((u, i) => <span key={i} className="row">[{bar(u)}]: {u.map((n, j) => `${signed(n)} · ${signed(last[j])}`).join(" + ")} = 0</span>)}<span className="row">{t.anyOther}</span></li>
        </ol>
      </Reveal>
    </>
  );
}
