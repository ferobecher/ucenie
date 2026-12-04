"use client";

import { Fragment, useState } from "react";
import { useT } from "./LangProvider";

export type V = [number, number, number];
export type CellSpec = { h?: V; u?: V; caption?: string };

const S = 190, OX = 110, OY = 226;
// os x ide k tebe, y doprava, z nahor
const at = ([x, y, z]: V) => [OX + y * S - x * 78, OY - z * S + x * 70] as const;
const line = (...p: V[]) => `M${p.map((v) => at(v).map((n) => n.toFixed(1)).join(" ")).join("L")}`;
const size = (v: V) => Math.hypot(...v), dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Pri zápornom indexe sa začiatok posunie do opačného rohu, aby rovina aj smer ostali v bunke. */
const origin = (v: V) => v.map((n) => (n < 0 ? 1 : 0)) as V;
/** Indexy so záporným číslom s čiarou hore. */
export const bar = (v: V) => {
  const gap = v.some((n) => Math.abs(n) > 9) ? " " : "";
  return v.map((n, i) => <Fragment key={i}>{i > 0 && gap}{n < 0 ? <span className="neg">{-n}</span> : n}</Fragment>);
};

function polygon(h: V): V[] {
  const o = origin(h), g = (p: V) => dot(h, [p[0] - o[0], p[1] - o[1], p[2] - o[2]]) - 1, out: V[] = [];
  for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) {
    if (i & (1 << k)) continue;
    const a: V = [i & 1, (i >> 1) & 1, (i >> 2) & 1], b = [...a] as V;
    b[k] = 1;
    const ga = g(a), gb = g(b);
    if (ga * gb > 0 || ga === gb) continue;
    const s = ga / (ga - gb), p = a.map((x, j) => x + s * (b[j] - x)) as V;
    if (!out.some((q) => size([q[0] - p[0], q[1] - p[1], q[2] - p[2]]) < 1e-6)) out.push(p);
  }
  if (out.length < 3) return [];
  const m = [0, 1, 2].map((j) => out.reduce((s, p) => s + p[j], 0) / out.length) as V, rel = (p: V): V => [p[0] - m[0], p[1] - m[1], p[2] - m[2]];
  const e = rel(out[0]), n = h, q: V = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const ang = (p: V) => Math.atan2(dot(rel(p), q) / size(q), dot(rel(p), e) / size(e));
  return out.sort((a, b) => ang(a) - ang(b));
}

/** Kocka s rovinou (hkl) a smerom [uvw], indexy sa dajú meniť. */
export function Cell({ spec }: { spec: CellSpec }) {
  const { lang, t: all } = useT(), t = all.cell;
  const [h, setH] = useState<V | null>(spec.h ?? null), [u, setU] = useState<V | null>(spec.u ?? null);
  const f = (x: number, n = 2) => { const s = String(Number(x.toFixed(n))); return lang === "en" ? s : s.replace(".", ","); };
  const okH = h && size(h) > 0, okU = u && size(u) > 0, poly = okH ? polygon(h) : [];
  const start = okU ? origin(u) : null, top = okU ? Math.max(...u.map(Math.abs)) : 1, tip = okU ? (u.map((n, i) => start![i] + n / top) as V) : null;
  const angle = okH && okU ? (Math.acos(Math.min(1, Math.abs(dot(h, u)) / size(h) / size(u))) * 180) / Math.PI : null;
  const pick = (v: V, set: (v: V) => void, names: string, label: string) => (
    <fieldset className="miller"><legend>{label}</legend>
      {v.map((n, i) => <select key={i} aria-label={names[i]} value={n} onChange={(e) => set(v.map((o, j) => (j === i ? Number(e.target.value) : o)) as V)}>{[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((k) => <option key={k} value={k}>{k < 0 ? `−${-k}` : k}</option>)}</select>)}
    </fieldset>
  );
  const head = () => {
    const [ax, ay] = at(start!), [bx, by] = at(tip!), a = Math.atan2(by - ay, bx - ax), p = (s: number) => `${(bx - 13 * Math.cos(a + s)).toFixed(1)} ${(by - 13 * Math.sin(a + s)).toFixed(1)}`;
    return `M${bx.toFixed(1)} ${by.toFixed(1)}L${p(.4)}L${p(-.4)}Z`;
  };
  return (
    <figure className="plot cell">
      <div className="cell-grid">
        <svg viewBox="0 0 350 320" role="img" aria-label={[okH && `${t.plane} (${h})`, okU && `${t.dir} [${u}]`].filter(Boolean).join(", ")}>
          <path className="back" d={line([0, 0, 0], [1, 0, 0]) + line([0, 0, 0], [0, 1, 0]) + line([0, 0, 0], [0, 0, 1])} />
          {poly.length > 2 && <path d={`${line(...poly)}Z`} className="face" />}
          <path className="edges" d={`${line([1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1])}Z${line([0, 1, 0], [0, 1, 1], [0, 0, 1])}${line([1, 1, 0], [0, 1, 0])}${line([1, 1, 1], [0, 1, 1])}${line([1, 0, 1], [0, 0, 1])}`} />
          {okU && <><path d={line(start!, tip!)} className="vec" /><path d={head()} className="vechead" /><circle cx={at(start!)[0]} cy={at(start!)[1]} r={5} className="vechead" /></>}
          {([["x", [1.22, 0, 0]], ["y", [0, 1.12, 0]], ["z", [0, 0, 1.1]]] as [string, V][]).map(([n, p]) => <text key={n} x={at(p)[0]} y={at(p)[1] + 4} textAnchor="middle">{n}</text>)}
        </svg>
        <div>
          {h && pick(h, setH, "hkl", `${t.plane} (h k l)`)}
          {u && pick(u, setU, "uvw", `${t.dir} [u v w]`)}
          <div className="cell-out" aria-live="polite">
            {(h && !okH) || (u && !okU) ? <p className="error">{t.none}</p> : null}
            {okH && <p><b>({bar(h)})</b> {t.cuts}: {h.map((n, i) => `${"xyz"[i]} ${n ? (Math.abs(n) === 1 ? (n < 0 ? "−a" : "a") : `${n < 0 ? "−" : ""}a/${Math.abs(n)}`) : t.parallel}`).join(", ")}. {t.dist}: a/√{h[0] ** 2 + h[1] ** 2 + h[2] ** 2} = {f(1 / size(h), 3)} a.</p>}
            {okU && <p><b>[{bar(u)}]</b> {t.vector}: ({u.map((n) => f(n / top).replace("-", "−")).join("; ")}) a.</p>}
            {angle !== null && <p>{t.angle}: <b className="num">{f(angle, 1)}°</b>. {angle > 89.99 ? t.inPlane : angle < .01 ? t.normal : ""}</p>}
          </div>
        </div>
      </div>
      {spec.caption && <figcaption dangerouslySetInnerHTML={{ __html: spec.caption }} />}
    </figure>
  );
}
