"use client";

import { useMemo, useState } from "react";
import { useT } from "../LangProvider";
import { Reveal, useNumber, Versions } from "./common";

type P = [number, number];
const N = 10, S = 400;
const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/** Ocele s rôznym podielom perlitu: zrná sú Voronoiove bunky, perlit tmavé z nich. */
function steel(v: number) {
  const r = random(101 + v * 977), sites: P[] = Array.from({ length: 92 }, () => [r() * S, r() * S]);
  // štyri kolá vyrovnania veľkosti zŕn
  const near = (x: number, y: number) => { let b = 0, d = Infinity; sites.forEach(([a, c], i) => { const q = (a - x) ** 2 + (c - y) ** 2; if (q < d) { d = q; b = i; } }); return b; };
  for (let k = 0; k < 2; k++) {
    const sum = sites.map(() => [0, 0, 0]);
    for (let y = 5; y < S; y += 10) for (let x = 5; x < S; x += 10) { const q = sum[near(x, y)]; q[0] += x; q[1] += y; q[2]++; }
    sum.forEach((q, i) => { if (q[2]) sites[i] = [q[0] / q[2], q[1] / q[2]]; });
  }
  const want = [.28, .47, .16, .62][v], dark = sites.map(() => r() < want);
  const cells = sites.map((s, i) => {
    let poly: P[] = [[0, 0], [S, 0], [S, S], [0, S]];
    sites.forEach((o, j) => {
      if (i === j || !poly.length) return;
      const a = 2 * (o[0] - s[0]), b = 2 * (o[1] - s[1]), c = o[0] ** 2 + o[1] ** 2 - s[0] ** 2 - s[1] ** 2, g = ([x, y]: P) => a * x + b * y - c, out: P[] = [];
      poly.forEach((p, k) => {
        const q = poly[(k + 1) % poly.length], gp = g(p), gq = g(q);
        if (gp <= 0) out.push(p);
        if (gp * gq < 0) { const t = gp / (gp - gq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
      });
      poly = out;
    });
    return poly;
  });
  const area = (p: P[]) => Math.abs(p.reduce((z, [x, y], i) => { const q = p[(i + 1) % p.length]; return z + x * q[1] - q[0] * y; }, 0)) / 2;
  const points = Array.from({ length: N * N }, (_, i): P => [((i % N) + .5) * (S / N), (Math.floor(i / N) + .5) * (S / N)]);
  const hits = points.filter(([x, y]) => dark[near(x, y)]);
  return { cells, dark, points, hits, real: cells.reduce((z, p, i) => z + (dark[i] ? area(p) : 0), 0) / S ** 2 };
}

/** Bodová metóda: koľko zo 100 priesečníkov mriežky padne na perlit. */
export default function Pearlite() {
  const { t: all } = useT(), t = all.tasks.pearlite, f = useNumber();
  const [v, setV] = useState(0), [open, setOpen] = useState(false), s = useMemo(() => steel(v), [v]);
  const w = s.hits.length / (N * N), c = w * .765 + (1 - w) * .02;
  return (
    <>
      <div className="plot-tools"><Versions count={4} value={v} onPick={(i) => { setV(i); setOpen(false); }} /></div>
      <svg className="task-map grains" viewBox={`0 0 ${S} ${S}`} role="img" aria-label={t.alt}>
        {s.cells.map((p, i) => <path key={i} d={`M${p.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`} className={s.dark[i] ? "dark" : "light"} />)}
        {Array.from({ length: N }, (_, i) => (i + .5) * (S / N)).map((q) => <path key={q} d={`M${q} 0V${S}M0 ${q}H${S}`} className="net" />)}
        {open && s.hits.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={5} className="hit" />)}
      </svg>
      <Reveal open={open} set={setOpen}>
        <ol>
          <li>{t.count(s.hits.length, N * N)} = <b>{f(w * 100)} %</b></li>
          <li>{f(w, 2)} · {f(.765, 3)} + {f(1 - w, 2)} · {f(.02, 2)} = <b>{f(c, 2)} % C</b></li>
        </ol>
        <p className="mut">{t.real(f(s.real * 100, 1))}</p>
      </Reveal>
    </>
  );
}
