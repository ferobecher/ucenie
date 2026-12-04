"use client";

import { useEffect, useRef, useState } from "react";
import { wire } from "@/lib/la";
import { useT } from "../LangProvider";
import { useNumber, useWidth } from "./common";

/** Zmenšenie, otočenie a posunutie z úvodnej prednášky. Štvrté zobrazenie je matica stonky. */
const rules = [{ k: 0.85, f: -0.05, s: 1.5 }, { k: 0.3, f: 1, s: 1.5 }, { k: 0.25, f: -1, s: 0.5 }];

/** Papraď: v každom kroku sa náhodne vyberie jedno zo štyroch zobrazení a použije sa na posledný bod. */
export function Fern() {
  const { t } = useT(), w = t.la, canvas = useRef<HTMLCanvasElement>(null), [box, width] = useWidth(420);
  const [power, setPower] = useState(3.7), [on, setOn] = useState([true, true, true, true]);
  const count = Math.round(10 ** power / 100) * 100, W = Math.min(width, 400), H = Math.round(W * 1.12);
  useEffect(() => {
    const el = canvas.current!;
    const paint = () => {
      const r = Math.min(2, devicePixelRatio || 1), c = el.getContext("2d")!, u = H / 10.6, dot = count > 20000 ? 0.8 : 1.4;
      el.width = W * r; el.height = H * r;
      c.scale(r, r);
      c.fillStyle = getComputedStyle(el).color;
      let x = 0.5, y = 0.5, seed = 7;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < count; i++) {
        const p = random(), n = p < 0.85 ? 0 : p < 0.92 ? 1 : p < 0.99 ? 2 : 3;
        if (!on[n]) continue;
        if (n === 3) { x = 0; y *= 0.15; }
        else { const { k, f, s } = rules[n], next = k * (x * Math.cos(f) - y * Math.sin(f)); y = k * (x * Math.sin(f) + y * Math.cos(f)) + s; x = next; }
        c.fillRect(W / 2 + (x - 0.4) * u, H - 12 - y * u, dot, dot);
      }
    };
    paint();
    const theme = new MutationObserver(paint), dark = matchMedia("(prefers-color-scheme: dark)");
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    dark.addEventListener("change", paint);
    return () => { theme.disconnect(); dark.removeEventListener("change", paint); };
  }, [count, on, W, H]);
  return (
    <div className="la-cols">
      <div ref={box}><canvas ref={canvas} className="fern" style={{ width: W, height: H }} role="img" aria-label={w.fernAlt} /></div>
      <div className="la-side">
        <label className="plot-range"><span>{w.points}: {count}</span><input type="range" min={2} max={5} step={0.1} value={power} onChange={(e) => setPower(Number(e.target.value))} /></label>
        {w.fern.map((n, i) => <label key={i} className="check"><input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((v, j) => (j === i ? !v : v)))} /> {n}</label>)}
      </div>
    </div>
  );
}

/** Priehyb drôtu: viac dielikov znamená väčšiu sústavu a presnejšiu krivku. */
export function Wire() {
  const { t } = useT(), w = t.la, f = useNumber(), [box, width] = useWidth();
  const [n, setN] = useState(6), [g, setG] = useState(2.78), r = wire(n, 12, g / 100), W = width, H = 210, X = (i: number) => 24 + ((W - 48) * i) / n, Y = (u: number) => 26 + u * 108;
  return (
    <>
      <div className="plot-tools">
        <label className="plot-range"><span>{w.parts}: {n}</span><input type="range" min={2} max={24} value={n} onChange={(e) => setN(Number(e.target.value))} /></label>
        <label className="plot-range"><span>G/P = {f(g / 100, 4)}</span><input type="range" min={1} max={8} step={0.01} value={g} onChange={(e) => setG(Number(e.target.value))} /></label>
      </div>
      <div ref={box}><svg className="task-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={w.wireAlt}>
        {[0, n].map((i) => <line key={i} className="pole" x1={X(i)} x2={X(i)} y1={20} y2={H} />)}
        <line className="mark" x1={X(0)} x2={X(n)} y1={Y(0)} y2={Y(0)} />
        {r.u.map((u, i) => i > 0 && i < n && <g key={i}><line className="mark" x1={X(i)} x2={X(i)} y1={Y(0)} y2={Y(u)} />{n <= 8 && <text x={X(i)} y={Y(u) + 20} textAnchor="middle">u{String.fromCharCode(8320 + i)}</text>}</g>)}
        <polyline className="line" points={r.u.map((u, i) => `${X(i)},${Y(u)}`).join(" ")} />
        {r.u.map((u, i) => <circle key={i} className="end" r={n > 14 ? 3 : 4.5} cx={X(i)} cy={Y(u)} />)}
      </svg></div>
      <div className="task-out">
        <p>−u<sub>i−1</sub> + 2u<sub>i</sub> − u<sub>i+1</sub> = h²·G/P = {f(r.c, 4)}, {w.equations(n - 1)}</p>
        {n <= 8 && <p>u = ({r.u.slice(1, -1).map((u) => f(u, 4)).join("; ")}) m</p>}
        <p className="res">{w.wireLength}: {f(r.length, 4)} m</p>
      </div>
    </>
  );
}
