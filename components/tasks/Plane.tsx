"use client";

import { useState } from "react";
import { useT } from "../LangProvider";
import { Arrow, Board, type V } from "./Board";
import { useNumber } from "./common";

type A = [number, number, number, number];
const presets: A[] = [[1.5, 0.5, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [0, 1, 1, 0], [-1, 0, 0, -1], [Math.sqrt(3) / 2, -0.5, 0.5, Math.sqrt(3) / 2], [1.5, 0, 0, 1.5], [1, 1, 0, 1], [1, 0, 0, 0], [1, 2, 0.5, 1]];
const image = (a: A, [x, y]: V): V => [a[0] * x + a[1] * y, a[2] * x + a[3] * y];
const square: V[] = [[0, 0], [1, 0], [1, 1], [0, 1]], letter: V[] = [[0.3, 0.2], [0.3, 0.8], [0.7, 0.8], [0.3, 0.8], [0.3, 0.5], [0.6, 0.5]];

/** Čo urobí matica 2 × 2 s rovinou: mriežka, jednotkový štvorec a jeden vektor. */
export function Plane() {
  const { t } = useT(), w = t.la, f = useNumber();
  const [a, setA] = useState<A>(presets[0]), [pick, setPick] = useState(0), [x, setX] = useState<V>([-1, 1.5]);
  const det = a[0] * a[3] - a[1] * a[2], y = image(a, x), flat = Math.abs(det) < 1e-9, rank = a.every((v) => Math.abs(v) < 1e-9) ? 0 : flat ? 1 : 2;
  return (
    <>
      <div className="plot-tools">
        <label className="plot-range"><span>{w.map}</span>
          <select value={pick} onChange={(e) => { const i = Number(e.target.value); setPick(i); setA(presets[i]); }}>
            {pick < 0 && <option value={-1}>{w.own}</option>}{w.maps.map((n, i) => <option key={i} value={i}>{n}</option>)}
          </select>
        </label>
      </div>
      <div className="la-cols">
        <Board R={4.5} alt={w.planeAlt} grips={[{ p: x, set: setX, label: "x" }]}>{(d) => {
          const points = (p: V[]) => p.map((v) => `${d.X(v[0])},${d.Y(v[1])}`).join(" ");
          return (
            <>
              {Array.from({ length: 19 }, (_, i) => i - 9).map((i) => <g key={i}><line className="net2" {...d.line(image(a, [i, -9]), image(a, [i, 9]))} /><line className="net2" {...d.line(image(a, [-9, i]), image(a, [9, i]))} /></g>)}
              <polygon className="unit" points={points(square)} />
              <polygon className={det < 0 ? "area flip" : "area"} points={points(square.map((v) => image(a, v)))} />
              <polyline className="letter" points={points(letter.map((v) => image(a, v)))} />
              <Arrow d={d} to={x} name="x" />
              <Arrow d={d} to={y} cls="green" name="Ax" />
            </>
          );
        }}</Board>
        <div className="la-side">
          <div className="mx-sliders">{a.map((v, i) => (
            <label key={i}><span>a<sub>{i < 2 ? 1 : 2}{(i % 2) + 1}</sub> = {f(v, 2)}</span>
              <input type="range" min={-2} max={2} step={0.05} value={v} onChange={(e) => { setPick(-1); setA(a.map((z, k) => (k === i ? Number(e.target.value) : z)) as A); }} /></label>
          ))}</div>
          <p>x = ({f(x[0], 2)}; {f(x[1], 2)})<br />Ax = ({f(y[0], 2)}; {f(y[1], 2)})</p>
          <p>det A = <b>{f(det, 2)}</b><br />h(A) = {rank}, d(A) = {2 - rank}</p>
          <p className="mut">{flat ? w.flat : `${w.area(f(Math.abs(det), 2))} ${det < 0 ? w.flipped : ""}`}</p>
        </div>
      </div>
    </>
  );
}

const shown: A[] = [[2, 1, 1, 2], [1, 2, 2, 1], [1, 2, 0, 2], [0, -1, 1, 0], [2, 0, 0, 2], [1, 1, 1, 1]];
const ring = Array.from({ length: 73 }, (_, i): V => [Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)]);

/** Vlastné vektory: hľadá sa smer, ktorý matica neotočí. Pri symetrickej matici má elipsa osi práve v týchto smeroch. */
export function Eigen() {
  const { t } = useT(), w = t.la, f = useNumber();
  const [pick, setPick] = useState(0), [deg, setDeg] = useState(15), a = shown[pick], n = (v: number) => f(v, Math.abs(v % 1) > 1e-9 ? 2 : 0);
  const x: V = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)], y = image(a, x);
  const turned = x[0] * y[1] - x[1] * y[0], lambda = x[0] * y[0] + x[1] * y[1], hit = Math.abs(turned) < 0.02;
  const tr = a[0] + a[3], D = tr * tr - 4 * (a[0] * a[3] - a[1] * a[2]), sigma = D < 0 ? [] : [...new Set([(tr + Math.sqrt(D)) / 2, (tr - Math.sqrt(D)) / 2])];
  return (
    <>
      <div className="plot-tools">
        <label className="plot-range"><span>{w.matrix}</span><select value={pick} onChange={(e) => setPick(Number(e.target.value))}>{shown.map((m, i) => <option key={i} value={i}>[{n(m[0])} {n(m[1])}; {n(m[2])} {n(m[3])}]</option>)}</select></label>
      </div>
      <div className="la-cols">
        <Board R={3.5} alt={w.eigenAlt} grips={[{ p: x, label: "x", snap: false, set: (p) => setDeg((Math.round((Math.atan2(p[1], p[0]) * 180) / Math.PI) + 360) % 360) }]}>{(d) => {
          const points = (p: V[]) => p.map((v) => `${d.X(v[0])},${d.Y(v[1])}`).join(" ");
          return (
            <>
              <polyline className="mark" points={points(ring)} />
              <polyline className="line second" points={points(ring.map((v) => image(a, v)))} />
              {hit && <line className="mark" {...d.line([-5 * x[0], -5 * x[1]], [5 * x[0], 5 * x[1]])} />}
              <Arrow d={d} to={y} cls="green" name="Ax" />
              <Arrow d={d} to={x} name={hit && lambda > 0.5 ? undefined : "x"} />
            </>
          );
        }}</Board>
        <div className="la-side">
          <label className="plot-range"><span>{w.angle} {deg}°</span><input type="range" min={0} max={359} value={deg} onChange={(e) => setDeg(Number(e.target.value))} /></label>
          <p>x = ({f(x[0], 2)}; {f(x[1], 2)})<br />Ax = ({f(y[0], 2)}; {f(y[1], 2)})</p>
          <p className={hit ? "res" : "mut"} aria-live="polite">{hit ? w.eigenHit(f(lambda, 2)) : w.eigenMiss}</p>
          <p className="mut">{sigma.length ? `σ(A) = {${sigma.map(n).join("; ")}}` : w.eigenNone}</p>
        </div>
      </div>
    </>
  );
}

/** Súradnice vektora v dvoch smeroch, ktoré sa dajú ťahať. */
export function Coords() {
  const { t } = useT(), w = t.la, f = useNumber();
  const [e1, set1] = useState<V>([2, 1]), [e2, set2] = useState<V>([-1, 1]), [x, setX] = useState<V>([1, 3.5]);
  const det = e1[0] * e2[1] - e1[1] * e2[0], bad = Math.abs(det) < 1e-9;
  const c: V = [(x[0] * e2[1] - x[1] * e2[0]) / det, (e1[0] * x[1] - e1[1] * x[0]) / det], part: V = [c[0] * e1[0], c[0] * e1[1]];
  const at = (i: number, j: number): V => [i * e1[0] + j * e2[0], i * e1[1] + j * e2[1]];
  return (
    <div className="la-cols">
      <Board R={5} alt={w.coordsAlt} grips={[{ p: e1, set: set1, label: "e₁", cls: "red" }, { p: e2, set: set2, label: "e₂", cls: "red" }, { p: x, set: setX, label: "x" }]}>{(d) => (
        <>
          {!bad && Array.from({ length: 25 }, (_, i) => i - 12).map((i) => <g key={i}><line className="net2" {...d.line(at(i, -12), at(i, 12))} /><line className="net2" {...d.line(at(-12, i), at(12, i))} /></g>)}
          {!bad && <><Arrow d={d} to={part} cls="mut" /><Arrow d={d} from={part} to={x} cls="mut" /></>}
          <Arrow d={d} to={e1} cls="red" name="e₁" /><Arrow d={d} to={e2} cls="red" name="e₂" /><Arrow d={d} to={x} name="x" />
        </>
      )}</Board>
      <div className="la-side">
        <p>e₁ = ({f(e1[0], 2)}; {f(e1[1], 2)})<br />e₂ = ({f(e2[0], 2)}; {f(e2[1], 2)})<br />x = ({f(x[0], 2)}; {f(x[1], 2)})</p>
        {bad ? <p className="res bad">{w.dependent}</p> : <><p className="res">[x]<sub>E</sub> = ({f(c[0], 2)}; {f(c[1], 2)})</p><p className="mut">x = {f(c[0], 2)}·e₁ {c[1] < 0 ? "−" : "+"} {f(Math.abs(c[1]), 2)}·e₂</p></>}
      </div>
    </div>
  );
}

/** Schmidtov krok v rovine: od druhého vektora sa odčíta projekcia na prvý. */
export function Gram() {
  const { t } = useT(), w = t.la, f = useNumber();
  const [a, setA] = useState<V>([3, 1]), [b, setB] = useState<V>([1, 3]);
  const n = a[0] ** 2 + a[1] ** 2, s = a[0] * b[0] + a[1] * b[1], k = n ? s / n : 0, p: V = [k * a[0], k * a[1]], o: V = [b[0] - p[0], b[1] - p[1]], bad = !n || Math.hypot(...o) < 1e-9;
  return (
    <div className="la-cols">
      <Board R={4.5} alt={w.gramAlt} grips={[{ p: a, set: setA, label: "f₁" }, { p: b, set: setB, label: "f₂" }]}>{(d) => (
        <>
          <line className="mark" {...d.line([-9 * a[0], -9 * a[1]], [9 * a[0], 9 * a[1]])} />
          <line className="mark" {...d.line(b, p)} />
          <Arrow d={d} to={a} name="f₁ = e₁" /><Arrow d={d} to={b} name="f₂" /><Arrow d={d} to={p} cls="red" name="p" /><Arrow d={d} to={o} cls="green" name="e₂" />
        </>
      )}</Board>
      <div className="la-side">
        <p>(f₂, e₁) = {f(s, 2)}<br />(e₁, e₁) = {f(n, 2)}</p>
        <p>p = {f(k, 2)}·e₁ = ({f(p[0], 2)}; {f(p[1], 2)})</p>
        <p className={bad ? "res bad" : "res"}>{bad ? w.dependent : `e₂ = f₂ − p = (${f(o[0], 2)}; ${f(o[1], 2)})`}</p>
        <p className="mut">{w.gramCheck}: (e₁, e₂) = {f(Math.abs(a[0] * o[0] + a[1] * o[1]), 2)}</p>
      </div>
    </div>
  );
}
