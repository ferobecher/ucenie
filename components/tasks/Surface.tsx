"use client";

import { useState } from "react";
import { kind } from "@/lib/la";
import { useT } from "../LangProvider";
import { useNumber, useWidth } from "./common";

const forms: [string, number[]][] = [["x² + xy + y²", [1, 0.5, 1]], ["−x² + xy − y²", [-1, 0.5, -1]], ["(x − y)²", [1, -1, 1]], ["−(x − y)²", [-1, 1, -1]], ["x² − y²", [1, 0, -1]], ["2xy", [0, 1, 0]]];
const N = 14, R = 1.5, size = (2 * R) / N;

/** Graf kvadratickej formy dvoch premenných: miska, žľab alebo sedlo. */
export function Surface() {
  const { t } = useT(), w = t.la, f = useNumber(), [box, width] = useWidth(500);
  const [v, setV] = useState(forms[0][1]), [deg, setDeg] = useState(35), [a, b, c] = v;
  const W = Math.min(width, 500), H = W * 0.86, u = W / 4.6, s = (deg * Math.PI) / 180;
  const Q = (x: number, y: number) => a * x * x + 2 * b * x * y + c * y * y, top = Math.max(3, ...[-R, 0, R].flatMap((x) => [-R, 0, R].map((y) => Math.abs(Q(x, y)))));
  const point = (x: number, y: number) => {
    const i = x * Math.cos(s) - y * Math.sin(s), j = x * Math.sin(s) + y * Math.cos(s);
    return `${(W / 2 + i * u).toFixed(1)},${(H / 2 + j * u * 0.4 - (Q(x, y) / top) * H * 0.27).toFixed(1)}`;
  };
  const tiles = Array.from({ length: N * N }, (_, k) => {
    const x = -R + size * Math.floor(k / N), y = -R + size * (k % N), X = x + size, Y = y + size;
    return { k, far: (x + X) * Math.sin(s) + (y + Y) * Math.cos(s), z: Q((x + X) / 2, (y + Y) / 2), p: [point(x, y), point(X, y), point(X, Y), point(x, Y)].join(" ") };
  }).sort((p, r) => p.far - r.far);
  const D = Math.sqrt((a - c) ** 2 + 4 * b * b), l = [(a + c + D) / 2, (a + c - D) / 2].map((x) => (Math.abs(x) < 1e-9 ? 0 : x));
  const pick = forms.findIndex(([, p]) => p.every((x, i) => x === v[i]));
  return (
    <>
      <div className="plot-tools">
        <label className="plot-range"><span>{w.form}</span>
          <select value={pick} onChange={(e) => setV(forms[Number(e.target.value)][1])}>{pick < 0 && <option value={-1}>{w.own}</option>}{forms.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select>
        </label>
      </div>
      <div className="la-cols">
        <div ref={box}><svg className="task-map" style={{ maxWidth: 500, marginInline: "auto" }} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={w.surfaceAlt}>
          {tiles.map((g) => <polygon key={g.k} className={g.z > 1e-9 ? "tile up" : g.z < -1e-9 ? "tile down" : "tile"} points={g.p} />)}
          <circle className="hit" r={5} cx={W / 2} cy={H / 2} />
        </svg></div>
        <div className="la-side">
          {["a", "b", "c"].map((n, i) => (
            <label className="plot-range" key={n}><span>{n} = {f(v[i], 1)}</span><input type="range" min={-1.5} max={1.5} step={0.1} value={v[i]} onChange={(e) => setV(v.map((x, j) => (j === i ? Math.round(Number(e.target.value) * 10) / 10 : x)))} /></label>
          ))}
          <label className="plot-range"><span>{w.view}</span><input type="range" min={0} max={180} value={deg} onChange={(e) => setDeg(Number(e.target.value))} /></label>
          <p>Q(x, y) = ax² + 2bxy + cy²<br />λ₁ = {f(l[0], 2)}, λ₂ = {f(l[1], 2)}</p>
          <p className="res" aria-live="polite">{w.kinds[kind(l.filter((x) => x > 0).length, l.filter((x) => x < 0).length, 2)]}</p>
        </div>
      </div>
    </>
  );
}
