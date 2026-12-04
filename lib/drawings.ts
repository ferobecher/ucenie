import "server-only";
import type { Lang } from "@/i18n";
import { words, type Words } from "@/i18n/drawings";

/**
 * Schémy do kapitol: <figure class="drawing" data-n="mriezky"><figcaption>Popis</figcaption></figure>
 * Kreslia sa pri builde, farby sú premenné z globals.css, popisky sú v i18n/drawings.ts.
 */
type P = [number, number];
const B = "var(--blue)", R = "var(--red)", G = "var(--green)", A = "var(--amber)", M = "var(--mut)", BG = "var(--bg)", I = "var(--ink)", E = "var(--edge)";
const n = (x: number) => String(Math.round(x * 10) / 10);
const d = (pts: P[], close = false) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}${close ? "Z" : ""}`;
const path = (p: string, stroke: string, w = 2, fill = "none", extra = "") => `<path d="${p}" style="stroke:${stroke};stroke-width:${w};fill:${fill};stroke-linejoin:round;stroke-linecap:round" ${extra}/>`;
const dash = 'stroke-dasharray="5 5"';
const ball = (x: number, y: number, r: number, c: string, open = false) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" style="fill:${open ? BG : c};stroke:${c};stroke-width:2"${open ? ' stroke-dasharray="4 3"' : ""}/>`;
const text = (x: number, y: number, s: string, a = "middle", c = "", size = 15) => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a}" style="font-size:${size}px${c ? `;fill:${c}` : ""}">${s}</text>`;
const arrow = (a: P, b: P, c = I, w = 2) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), p = (s: number): P => [b[0] - 10 * Math.cos(t + s), b[1] - 10 * Math.sin(t + s)];
  return path(d([a, b]), c, w) + path(d([b, p(.45), p(-.45)], true), c, 1, c);
};
const svg = (w: number, h: number, s: string, wide = w > 500) => `<svg viewBox="0 0 ${w} ${h}"${wide ? ' class="wide"' : ""} style="max-width:${Math.round(w * 1.2)}px" aria-hidden="true">${s}</svg>`;
const move = (x: number, y: number, s: string) => `<g transform="translate(${n(x)} ${n(y)})">${s}</g>`;
const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* Kocky */
const cube = (s: number) => (x: number, y: number, z: number): P => [y * s + (1 - x) * s * .38, s * 1.3 - z * s - (1 - x) * s * .3];
function cell(atoms: [number, number, number, string][], s = 100) {
  const q = cube(s), e = (a: number[], b: number[], back = false) => path(d([q(a[0], a[1], a[2]), q(b[0], b[1], b[2])]), back ? E : I, 1.6, "none", back ? dash : "");
  const c = [0, 1], out: string[] = [e([0, 0, 0], [1, 0, 0], true), e([0, 0, 0], [0, 1, 0], true), e([0, 0, 0], [0, 0, 1], true)];
  for (const a of c) for (const b of c) {
    if (a || b) out.push(e([0, a, b], [1, a, b]), e([a, 0, b], [a, 1, b]), e([a, b, 0], [a, b, 1]));
  }
  const all: [number, number, number, string][] = [...c.flatMap((x) => c.flatMap((y) => c.map((z): [number, number, number, string] => [x, y, z, B]))), ...atoms];
  return out.join("") + all.sort((a, b) => a[0] - b[0]).map(([x, y, z, k]) => ball(...q(x, y, z), 8, k)).join("");
}
const faces: [number, number, number][] = [[.5, .5, 0], [.5, .5, 1], [.5, 0, .5], [.5, 1, .5], [0, .5, .5], [1, .5, .5]];

/* Mriežka v rovine */
function grid(cols: number, rows: number, s: number, skip: (c: number, r: number) => boolean = () => false, color: (c: number, r: number) => string = () => B, rad = 9) {
  let o = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!skip(c, r)) o += ball(c * s + s / 2, r * s + s / 2, rad, color(c, r));
  return o;
}

/* Zrná: Voronoiove bunky orezané na kruh mikroskopu */
const circle = (r: number): P[] => Array.from({ length: 48 }, (_, i) => [r * Math.cos((i * Math.PI) / 24), r * Math.sin((i * Math.PI) / 24)]);
function cut(poly: P[], a: number, b: number, c: number): P[] {
  const g = ([x, y]: P) => a * x + b * y - c, out: P[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], gp = g(p), gq = g(q);
    if (gp <= 0) out.push(p);
    if (gp * gq < 0) { const t = gp / (gp - gq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  });
  return out;
}
function cells(r: number, size: number, seed: number) {
  const rnd = random(seed), sites: P[] = [];
  for (let y = -r - size; y <= r + size; y += size * .87) for (let x = -r - size; x <= r + size; x += size) sites.push([x + (rnd() - .5) * size * .7 + (Math.round(y / size) % 2) * size * .5, y + (rnd() - .5) * size * .7]);
  return sites.map((s) => sites.reduce((poly, o) => (o === s || !poly.length ? poly : cut(poly, 2 * (o[0] - s[0]), 2 * (o[1] - s[1]), o[0] ** 2 + o[1] ** 2 - s[0] ** 2 - s[1] ** 2)), circle(r))).filter((p) => p.length > 2);
}
/** Rovnobežné čiary v mnohouholníku: lamely perlitu. */
function lamellae(poly: P[], angle: number, gap: number, c = A, w = 2) {
  const a = Math.cos(angle), b = Math.sin(angle), v = poly.map(([x, y]) => a * x + b * y), out: string[] = [];
  for (let k = Math.min(...v) + gap / 2; k < Math.max(...v); k += gap) {
    const hit: P[] = [];
    poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], g = v[i] - k, h = v[(i + 1) % poly.length] - k; if (g * h < 0) { const t = g / (g - h); hit.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
    if (hit.length === 2) out.push(d(hit));
  }
  return path(out.join(""), c, w);
}
const soft = (c: string, k = 28) => `color-mix(in srgb, ${c} ${k}%, var(--bg))`;
const needle = (x: number, y: number, len: number, a: number, w: number): string => {
  const u: P = [Math.cos(a) * len / 2, Math.sin(a) * len / 2], v: P = [-Math.sin(a) * w, Math.cos(a) * w];
  return `M${n(x - u[0])} ${n(y - u[1])}Q${n(x + v[0])} ${n(y + v[1])} ${n(x + u[0])} ${n(y + u[1])}Q${n(x - v[0])} ${n(y - v[1])} ${n(x - u[0])} ${n(y - u[1])}Z`;
};
const rim = (r: number) => path(d(circle(r), true), I, 2.2);
const inside = (r: number, rnd: () => number): P => { const a = rnd() * 2 * Math.PI, q = r * Math.sqrt(rnd()); return [q * Math.cos(a), q * Math.sin(a)]; };
const key = (x: number, y: number, items: [string, string][]) => items.map(([c, s], i) => `<rect x="${x}" y="${y + i * 22 - 11}" width="14" height="14" rx="3" style="fill:${c};stroke:${E}"/>${text(x + 22, y + i * 22 + 1, s, "start")}`).join("");

function steel(kind: "low" | "hypo" | "eu" | "hyper") {
  const r = 78, rnd = random(7 + kind.length), g = cells(r, 36, { low: 5, hypo: 11, eu: 23, hyper: 31 }[kind]);
  let o = "";
  for (const p of g) {
    const pearl = kind === "eu" || kind === "hyper" || (kind === "hypo" && rnd() < .45);
    o += path(d(p, true), kind === "hyper" ? A : kind === "low" ? B : E, kind === "hyper" ? 5 : 1.5, soft(B));
    if (pearl) o += lamellae(p, rnd() * 3.1, 6);
    if (kind === "low" && rnd() < .55) o += path(d([p[0], p[1]]), A, 4);
  }
  return o + rim(r);
}
/** Ostrovčeky perlitu v cementite. */
function ledeburite(r: number, seed: number, free: (p: P) => boolean = () => true) {
  const rnd = random(seed);
  let o = path(d(circle(r), true), I, 2.2, soft(A, 45));
  const put: P[] = [];
  for (let i = 0; i < 420 && put.length < 70; i++) {
    const p = inside(r - 7, rnd);
    if (!free(p) || put.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14)) continue;
    put.push(p);
    const a = rnd() * 3.1, blob = circle(4 + rnd() * 2).filter((_, k) => k % 4 === 0).map(([x, y]): P => [p[0] + x * 1.2 * Math.cos(a) - y * .9 * Math.sin(a), p[1] + x * 1.2 * Math.sin(a) + y * .9 * Math.cos(a)]);
    o += path(d(blob, true), "none", 0, soft(B, 60)) + lamellae(blob, a, 3.4, A, 1);
  }
  return o;
}
function iron(kind: "hypo" | "eu" | "hyper") {
  const r = 78;
  if (kind === "eu") return ledeburite(r, 5) + rim(r);
  if (kind === "hyper") {
    const bars: [number, number, number, number][] = [[-8, -30, 104, .5], [22, 14, 92, .5], [-34, 32, 52, -1]];
    const far = ([x, y]: P) => bars.every(([cx, cy, L, a]) => { const u = (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a), v = -(x - cx) * Math.sin(a) + (y - cy) * Math.cos(a); return Math.abs(u) > L / 2 + 7 || Math.abs(v) > 15; });
    return ledeburite(r, 9, far) + bars.map(([x, y, L, a]) => `<rect x="${-L / 2}" y="-8" width="${L}" height="16" transform="translate(${x} ${y}) rotate(${n((a * 180) / Math.PI)})" style="fill:${soft(A, 85)};stroke:${I};stroke-width:1.2"/>`).join("") + rim(r);
  }
  const big: [number, number, number][] = [[-32, -30, 24], [30, -14, 26], [-16, 34, 25], [40, 42, 15], [-58, 12, 12]];
  return ledeburite(r, 3, ([x, y]) => big.every(([a, b, c]) => Math.hypot(a - x, b - y) > c + 6)) + big.map(([x, y, c], i) => {
    const p = circle(c).filter((_, k) => k % 6 === 0).map(([a, b], k): P => [x + a * (k % 2 ? .82 : 1.04), y + b * (k % 2 ? .82 : 1.04)]);
    return path(d(p, true), I, 1.2, soft(B)) + lamellae(cutAll(p), i * 1.1, 5.5);
  }).join("") + rim(r);
}
const cutAll = (p: P[]) => p.filter((_, i) => i % 2 === 0);
function graphite(kind: "grey" | "nodular" | "malleable") {
  const r = 78, rnd = random({ grey: 4, nodular: 17, malleable: 29 }[kind]);
  let o = cells(r, 34, 13).map((p) => { const pearl = kind === "grey" || (kind === "nodular" && rnd() < .4); return path(d(p, true), E, 1, soft(B, 22)) + (pearl ? lamellae(p, rnd() * 3, 6, A, 1.2) : ""); }).join("");
  const put: P[] = [];
  for (let i = 0; i < 300 && put.length < (kind === "grey" ? 15 : 8); i++) {
    const p = inside(r - (kind === "grey" ? 20 : 16), rnd);
    if (put.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < (kind === "grey" ? 24 : 36))) continue;
    put.push(p);
    const a = rnd() * 6.28, L = 20 + rnd() * 8;
    if (kind === "grey") o += path(`M${n(p[0] - Math.cos(a) * L / 1.4)} ${n(p[1] - Math.sin(a) * L / 1.4)}q${n(Math.cos(a + .9) * L * .8)} ${n(Math.sin(a + .9) * L * .8)} ${n(Math.cos(a) * L * 1.4)} ${n(Math.sin(a) * L * 1.4)}`, I, 4.5);
    else if (kind === "nodular") o += ball(p[0], p[1], 10, I);
    else o += Array.from({ length: 7 }, () => { const b = rnd() * 6.28, q = rnd() * 9; return `<circle cx="${n(p[0] + q * Math.cos(b))}" cy="${n(p[1] + q * Math.sin(b))}" r="${n(3.5 + rnd() * 3)}" style="fill:${I}"/>`; }).join("");
  }
  return o + rim(r);
}
function product(kind: "pearlite" | "bainite" | "martensite") {
  if (kind === "pearlite") return steel("eu");
  const r = 78, rnd = random(kind === "bainite" ? 912377 : 5541241), angles = [.3, 1.35, 2.4];
  let o = path(d(circle(r), true), I, 2.2, soft(G, 26));
  for (let i = 0; i < (kind === "bainite" ? 38 : 52); i++) {
    const p = inside(r - 24, rnd), a = angles[i % 3] + (rnd() - .5) * .25, L = Math.min(34 + rnd() * 34, 2 * (r - Math.hypot(...p)) - 4);
    o += path(needle(p[0], p[1], L, a, 8), I, 1, soft(kind === "bainite" ? B : R, 42));
    if (kind === "bainite") for (let k = -1; k <= 1; k++) o += `<circle cx="${n(p[0] + Math.cos(a) * k * L * .18)}" cy="${n(p[1] + Math.sin(a) * k * L * .18)}" r="1.9" style="fill:${A}"/>`;
  }
  return o + rim(r);
}

/** Hranová dislokácia: dolná polovica má o stĺpec menej, vrchná sa postupne posúva. */
function slip(stage: 0 | 1 | 2, s = 26) {
  const top = 6, pos = [1, 3, 5][stage];
  let o = "";
  for (let r = 0; r < 3; r++) for (let c = 0; c < top; c++) {
    const x = c * s + (stage === 2 ? s : c <= pos ? s * (1 - .5 * (1 - (pos - c > 0 ? Math.min(1, (pos - c) / 2) : 0))) : s * .5 * Math.max(0, 1 - (c - pos) / 2));
    o += ball(x + 14, r * s + 14, 8, stage < 2 && c === pos ? R : B);
  }
  for (let r = 0; r < 3; r++) for (let c = 0; c < top; c++) o += ball(c * s + 14, (r + 3) * s + 16, 8, B);
  return o + path(`M0 ${3 * s + 2}H${top * s + 30}`, M, 1.5, "none", dash);
}

const draw: Record<string, (w: Words) => string> = {
  stavy: (w) => {
    const pts: P[] = [];
    const h = (x: number) => 60 + 70 * Math.exp(-(((x - 345) / 62) ** 2)) + 26 * Math.exp(-(((x - 130) / 34) ** 2)) - 20 * Math.exp(-(((x - 205) / 34) ** 2));
    for (let x = 50; x <= 480; x += 5) pts.push([x, h(x) + 26]);
    const b = (x: number, c: string, s: string, k: string, dy = 0) => ball(x, h(x) + 26 - 12, 10, c) + text(x, h(x) + 26 - 12 + 5, s, "middle", "var(--bg)", 13) + text(x, h(x) + 26 + 24 + dy, k, "middle", c);
    return svg(520, 220, path(d(pts), I, 2.6) + b(130, A, "3", w.metastable) + b(206, R, "2", w.unstable, -58) + b(345, G, "1", w.stable) + arrow([30, 190], [30, 24], E) + arrow([30, 190], [500, 190], E) + text(40, 24, w.G, "start", M) + text(500, 211, w.position, "end", M));
  },
  mriezky: (w) => svg(720, 212, [
    [w.simple, []], [w.base, [[.5, .5, 0, R], [.5, .5, 1, R]]], [w.body, [[.5, .5, .5, R]]], [w.face, faces.map((f) => [...f, R])],
  ].map(([t, a], i) => move(20 + i * 180, 12, cell(a as [number, number, number, string][]) + text(69, 166, (t as string).split(" (")[0]) + text(69, 184, (t as string).includes("(") ? (t as string).split(" ").pop()! : "", "middle", M, 13))).join(""), true),
  dotyk: (w) => {
    const a = 130, r1 = (a * Math.sqrt(3)) / 4, r2 = (a * Math.SQRT2) / 4, W1 = a * Math.SQRT2, f = (c: string) => soft(c, 22);
    const c = (x: number, y: number, r: number, k: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" style="fill:${f(k)};stroke:${k};stroke-width:1.6"/>`;
    const one = [[0, 0], [W1, 0], [0, a], [W1, a]].map(([x, y]) => c(x, y, r1, B)).join("") + c(W1 / 2, a / 2, r1, R) + path(d([[0, 0], [W1, 0], [W1, a], [0, a]], true), I, 2) + path(d([[0, a], [W1, 0]]), G, 3) + text(W1 / 2, a + 76, w.bccCut) + text(W1 / 2, a + 98, "a√3 = 4R", "middle", G) + text(W1 + 8, a / 2 - 30, "a", "start") + text(W1 / 2 - 26, -8, "a√2");
    const two = [[0, 0], [a, 0], [0, a], [a, a]].map(([x, y]) => c(x, y, r2, B)).join("") + c(a / 2, a / 2, r2, R) + path(d([[0, 0], [a, 0], [a, a], [0, a]], true), I, 2) + path(d([[0, a], [a, 0]]), G, 3) + text(a / 2, a + 76, w.fccCut) + text(a / 2, a + 98, "a√2 = 4R", "middle", G) + text(a + 8, a / 2, "a", "start");
    return svg(560, 305, move(70, 66, one) + move(370, 66, two));
  },
  roztoky: (w) => {
    const s = 34, sub = (c: number, r: number) => (c * 7 + r * 3) % 8 === 2;
    const small = ([[1, 1], [3, 0], [4, 2], [2, 3]] as P[]).map(([x, y]) => ball((x + 1) * s, (y + 1) * s, 5, R)).join("");
    return svg(480, 210, move(10, 5, grid(6, 5, s, undefined, (c, r) => (sub(c, r) ? R : B), 13) + text(102, 196, w.subst)) + move(262, 5, grid(6, 5, s, undefined, undefined, 13) + small + text(102, 196, w.inter)));
  },
  "bodove-poruchy": (w) => {
    const s = 34;
    return svg(480, 210, move(10, 5, grid(6, 5, s, (c, r) => c === 3 && r === 2, undefined, 11) + ball(3.5 * s, 2.5 * s, 11, R, true) + text(102, 196, w.vacancy, "middle", R)) + move(262, 5, grid(6, 5, s, undefined, undefined, 11) + ball(3 * s, 2 * s, 7, R) + text(102, 196, w.interstitial, "middle", R)));
  },
  dislokacie: (w) => {
    const s = 26;
    let o = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) o += ball((c - 3.5) * s * (.9 + r * .02) + 110, r * s + 14, 9, c === 4 ? R : B);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) o += ball((c - 3) * s * (1.06 - r * .02) + 119, (r + 3) * s + 14, 9, B);
    const edge = o + path("M121 92V8", R, 1.5, "none", dash) + text(112, 190, w.edge) + text(112, 211, w.halfplane, "middle", R, 13);
    // blok rozrezaný do polovice, pravá časť je posunutá o jednu medziatómovú vzdialenosť
    const X = (x: number, y: number, z: number): P => [x * 38 + y * 22, 120 - z * 34 - y * 17];
    let q = "";
    const drop = (x: number, y: number) => (x <= 2 ? 0 : y < 2 ? .9 * (1 - y / 2) : 0);
    for (let y = 0; y <= 4; y++) q += path(d([X(0, y, 2), X(1, y, 2), X(2, y, 2)]), B, 1.4) + path(d([X(2, y, 2), X(2.001, y, 2 - drop(3, y)), X(3, y, 2 - drop(3, y)), X(4, y, 2 - drop(3, y))]), B, 1.4);
    for (let x = 0; x <= 4; x++) q += path(d(Array.from({ length: 9 }, (_, i) => X(x, i / 2, 2 - (x > 2 ? drop(x, i / 2) : 0)))), B, 1.4);
    for (let x = 0; x <= 4; x++) q += path(d([X(x, 0, 2 - (x > 2 ? .9 : 0)), X(x, 0, 0)]), B, 1.4);
    q += path(d([X(0, 0, 0), X(4, 0, 0), X(4, 4, 0), X(4, 4, 2)]), B, 1.4) + path(d([X(0, 0, 1), X(2, 0, 1), X(2, 0, .1), X(4, 0, .1)]), B, 1.4) + path(d([X(2, 2, 2.9), X(2, 2, -.6)]), R, 2.4, "none", dash);
    return svg(540, 222, edge + move(290, 20, q + text(118, 170, w.screw) + text(118, 191, w.line, "middle", R, 13)));
  },
  sklz: (w) => svg(690, 220, [w.slip1, w.slip2, w.slip3].map((t, i) => move(10 + i * 228, 22, slip(i as 0 | 1 | 2) + (i < 2 ? arrow([60, -8], [130, -8], R) : "") + text(94, 188, t, "middle", M, 13))).join(""), true),
  zrna: () => {
    const rnd = random(3), r = 95;
    return svg(220, 200, move(110, 100, cells(r, 48, 21).map((p) => path(d(p, true), I, 2, soft(B, 8 + rnd() * 22)) + lamellae(p, rnd() * 3.1, 11, E, .8)).join("") + rim(r)));
  },
  difuzia: (w) => {
    const s = 34, base = (hole = false) => grid(5, 4, s, (c, r) => (hole && c === 1 && r === 1) || false, (c, r) => (c === 2 && r === 1 ? R : B), 11);
    const c = (x: number, y: number): P => [x * s + s / 2, y * s + s / 2], arc = (a: P, b: P, k: number) => { const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + k]; const t: P = [b[0] - (b[0] - m[0]) * .12, b[1] - (b[1] - m[1]) * .12]; return path(`M${a}Q${m} ${b}`, I, 2) + arrow(t, b, I, 2); };
    const items = [
      [w.direct, base() + arc([c(2, 1)[0], c(2, 1)[1] - 13], [c(1, 1)[0], c(1, 1)[1] - 13], -14) + arc([c(1, 1)[0], c(1, 1)[1] + 13], [c(2, 1)[0], c(2, 1)[1] + 13], 14)],
      [w.cyclic, base() + arrow([c(2, 1)[0] - 10, c(2, 1)[1]], [c(1, 1)[0] + 9, c(1, 1)[1]]) + arrow([c(1, 1)[0], c(1, 1)[1] + 10], [c(1, 2)[0], c(1, 2)[1] - 9]) + arrow([c(1, 2)[0] + 10, c(1, 2)[1]], [c(2, 2)[0] - 9, c(2, 2)[1]]) + arrow([c(2, 2)[0], c(2, 2)[1] - 10], [c(2, 1)[0], c(2, 1)[1] + 9])],
      [w.vacancyDiff, base(true) + ball(...c(1, 1), 11, M, true) + arrow([c(2, 1)[0] - 11, c(2, 1)[1]], [c(1, 1)[0] + 4, c(1, 1)[1]])],
      [w.interDiff, grid(5, 4, s, undefined, undefined, 11) + ball(3 * s, 2 * s, 6, R) + arrow([3 * s - 7, 2 * s], [2 * s + 2, 2 * s])],
    ];
    return svg(740, 170, items.map(([t, g], i) => move(8 + i * 186, 2, g + text(85, 162, t))).join(""), true);
  },
  nukleacia: (w) => {
    const pot = (s: string) => path("M6 14V170H214V14", I, 3) + `<rect x="8" y="34" width="204" height="134" style="fill:${soft(R, 14)}"/>` + s;
    const g = (x: number, y: number, r = 9) => ball(x, y, r, B), half = (x: number, y: number, a: string) => path(a === "l" ? `M${x} ${y - 13}A13 13 0 0 1 ${x} ${y + 13}Z` : a === "r" ? `M${x} ${y - 13}A13 13 0 0 0 ${x} ${y + 13}Z` : `M${x - 13} ${y}A13 13 0 0 1 ${x + 13} ${y}Z`, B, 1, B);
    return svg(520, 212, move(10, 0, pot([[50, 70], [110, 110], [170, 62], [70, 140], [165, 138]].map(([x, y]) => g(x, y)).join("") + text(110, 54, w.melt, "middle", R)) + text(110, 200, w.homo)) +
      move(290, 0, pot(half(8, 90, "l") + half(212, 120, "r") + half(70, 168, "b") + half(150, 168, "b") + `<rect x="92" y="88" width="34" height="22" rx="4" style="fill:${M}"/>` + half(109, 88, "b") + text(110, 130, w.foreign, "middle", M, 13) + text(110, 54, w.melt, "middle", R)) + text(110, 200, w.hetero)));
  },
  "tahovy-diagram": (w) => {
    const ax = (t: string) => arrow([40, 250], [40, 14]) + arrow([40, 250], [335, 250]) + text(48, 20, "R", "start") + text(335, 272, "ε", "end") + text(190, 296, t);
    const one = path("M40 250L72 96L78 118L84 110L90 119L98 112L106 116C150 70 190 48 225 48C262 48 285 70 300 104", B, 2.8) + path("M40 96H72M40 114H78M40 48H225", E, 1.4, "none", dash) + text(34, 92, "ReH", "end", "", 13) + text(34, 120, "ReL", "end", "", 13) + text(34, 52, "Rm", "end", "", 13) + path("M72 250V96M225 250V48", E, 1.2, "none", dash) + text(57, 268, "1", "middle", G) + text(150, 268, "2", "middle", A) + text(264, 268, "3", "middle", R) + text(300, 98, "×", "middle", R, 22);
    const two = path("M40 250L70 130C86 84 130 48 200 48C240 48 262 62 280 92", B, 2.8) + path("M58 250L92 112", R, 1.8, "none", dash) + path("M40 102H92M40 48H200", E, 1.4, "none", dash) + text(34, 106, w.proof, "end", "", 13) + text(34, 52, "Rm", "end", "", 13) + text(62, 268, "0,2 %", "middle", R, 13) + text(280, 98, "×", "middle", R, 22);
    return svg(740, 350, move(0, 0, ax(w.yieldy) + one) + move(375, 0, ax(w.noyield) + two) + text(40, 330, `1 ${w.elastic}`, "start", G) + text(160, 330, `2 ${w.uniform}`, "start", A) + text(350, 330, `3 ${w.neck}`, "start", R) + text(470, 330, `${w.R}, ${w.eps}`, "start", M, 13), true);
  },
  tvrdost: (w) => {
    const base = path("M0 120H60Q100 162 140 120H200V172H0Z", I, 2, soft(B, 18)), flat = (p: string) => path(p, I, 2, soft(B, 18));
    return svg(720, 280, move(10, 0, base + ball(100, 96, 45, M) + arrow([100, 6], [100, 46]) + text(112, 22, "F", "start") + path("M60 192H140M60 186V198M140 186V198", R, 2) + text(100, 216, "d", "middle", R) + text(100, 250, "Brinell HBW") + text(100, 270, `${w.ball}, ${w.dReads}`, "middle", M, 13)) +
      move(260, 0, flat("M0 120H55L100 152L145 120H200V172H0Z") + path("M55 120L100 152L145 120L128 48H72Z", M, 1, M) + arrow([100, 6], [100, 46]) + text(112, 22, "F", "start") + path("M78 205L100 183L122 205L100 227Z", R, 2, BG) + path("M78 205H122", R, 2) + text(132, 210, "u", "start", R) + text(100, 250, "Vickers HV") + text(100, 270, `${w.pyramid}, ${w.uReads}`, "middle", M, 13)) +
      move(510, 0, flat("M0 120H58L100 160L142 120H200V172H0Z") + path("M58 120L100 160L142 120L126 48H74Z", M, 1, M) + arrow([100, 6], [100, 46]) + text(112, 22, "F", "start") + path("M160 120V160M154 120H166M100 160H166", R, 2) + text(172, 146, "h", "start", R) + text(100, 250, "Rockwell HRC") + text(100, 270, `${w.cone}, ${w.hReads}`, "middle", M, 13)), true);
  },
  charpy: (w) => {
    const box = path("M60 120H420V180H60Z", I, 2, soft(B, 18)) + path("M232 180L240 166L248 180", R, 2.4, BG);
    return svg(480, 270, box + path("M60 180V230H110V180M420 180V230H370V180", I, 2, "var(--panel)") + text(85, 250, w.support) + text(395, 250, w.support) + path("M222 22H258V74L240 100L222 74Z", M, 1, M) + arrow([276, 34], [276, 96], R) + text(288, 60, w.hit, "start", R) + text(212, 48, w.hammer, "end", M) + text(240, 204, w.notch, "middle", R) + path("M60 108H420M60 102V114M420 102V114", E, 1.5) + text(120, 100, "55 mm") + path("M434 120V180M428 120H440M428 180H440", E, 1.5) + text(446, 155, "10", "start"));
  },
  "struktury-oceli": (w) => svg(740, 290, (["low", "hypo", "eu", "hyper"] as const).map((k, i) => move(92 + i * 185, 84, steel(k) + text(0, 102, [w.lowC, w.hypo, w.eutectoid, w.hyper][i]))).join("") + key(20, 230, [[soft(B), w.ferrite], [soft(A, 85), w.cementite]]) + move(0, 0, text(170, 231, `${w.lowC}: ${w.ferrite} + ${w.tertiary}`, "start", M, 14) + text(170, 252, `${w.hypo}: ${w.ferrite} + ${w.pearlite}`, "start", M, 14) + text(450, 231, `${w.eutectoid}: ${w.pearlite}`, "start", M, 14) + text(450, 252, `${w.hyper}: ${w.pearlite} + ${w.secondary}`, "start", M, 14)), true),
  "struktury-liatin": (w) => svg(740, 250, (["hypo", "eu", "hyper"] as const).map((k, i) => move(124 + i * 246, 84, iron(k) + text(0, 104, [w.hypoI, w.euI, w.hyperI][i]) + text(0, 126, [`${w.pearlite} +`, w.tled, `${w.primary} +`][i], "middle", M, 13) + text(0, 144, [w.tled, "", w.tled][i], "middle", M, 13))).join(""), true),
  grafit: (w) => svg(740, 210, (["grey", "nodular", "malleable"] as const).map((k, i) => move(124 + i * 246, 84, graphite(k) + text(0, 108, [w.grey, w.nodular, w.malleable][i]))).join(""), true),
  "produkty-premeny": (w) => svg(740, 236, (["pearlite", "bainite", "martensite"] as const).map((k, i) => move(124 + i * 246, 84, product(k) + text(0, 108, [w.pearlite, w.bainite, w.martensite][i]) + text(0, 130, [`${w.ferrite} + ${w.cementite}`, `${w.ferrite} + ${w.cementite}`, `α′ + ${w.retained}`][i], "middle", M, 13))).join(""), true),
  ochladzovanie: (w) => {
    const Y = (T: number) => 280 - T * .33, ax = arrow([50, 290], [50, 12]) + arrow([50, 290], [350, 290]) + text(350, 312, w.time, "end", M);
    const t = (T: number, l = String(T)) => text(44, Y(T) + 5, l, "end", M, 13);
    const iso = ax + path(`M50 ${Y(727)}H350`, E, 1.4, "none", dash) + [727, 600, 450, 200].map((T) => t(T)).join("") + ([[600, R, w.pearlite, 80, 50], [450, B, w.bainite, 90, 62], [200, I, w.martensite, 96, 74]] as [number, string, string, number, number][]).map(([T, c, s, x]) => path(`M58 ${Y(780)}L${x} ${Y(T)}H270L330 ${Y(40)}`, c, 2.4) + text(180, Y(T) - 8, s, "middle", c)).join("");
    const an = ax + path(`M50 ${Y(727)}H350`, E, 1.4, "none", dash) + t(727) + path(`M58 ${Y(780)}Q110 ${Y(240)} 338 ${Y(130)}`, R, 2.4) + path(`M58 ${Y(780)}Q78 ${Y(160)} 250 ${Y(50)}`, B, 2.4) + path(`M58 ${Y(780)}Q62 ${Y(130)} 130 ${Y(30)}`, I, 2.4) + text(350, Y(640), `${w.slow}: ${w.pearlite}`, "end", R) + text(350, Y(570), `${w.mid}: ${w.bainite}`, "end", B) + text(350, Y(500), `${w.fast}: ${w.martensite}`, "end");
    return svg(760, 330, iso + move(390, 0, an), true);
  },
  inkubacia: (w) => svg(420, 250, arrow([50, 220], [50, 12]) + arrow([50, 220], [400, 220]) + text(400, 242, w.time, "end", M) + path("M50 40H395", E, 1.4, "none", dash) + text(44, 45, "727", "end", M, 13) + text(44, 115, "600", "end", M, 13) + path("M256 46C186 70 180 112 226 190", B, 2.4) + path("M372 46C292 70 286 112 342 190", G, 2.4) + path("M54 20L66 110H380", R, 2.4) + path("M66 128H196M66 122V134M196 122V134", A, 2.4) + text(70, 152, w.incubation, "start", A, 13) + text(240, 208, w.start, "end", B, 13) + text(270, 208, w.finish, "start", G, 13) + text(242, 102, "γ → P")),
  retazce: (w) => {
    const z = (pts: P[]) => path(`M${pts[0]}` + pts.slice(1).map((p, i) => `Q${(pts[i][0] + p[0]) / 2 + (i % 2 ? 12 : -12)} ${(pts[i][1] + p[1]) / 2 + (i % 2 ? -10 : 10)} ${p}`).join(""), B, 3);
    const l = (y: number, k = 0) => z(Array.from({ length: 6 }, (_, i) => [4 + i * 30, y + (((i + k) % 2) * 16 - 8)] as P)), x = (a: P, b: P) => path(d([a, b]), R, 3) + ball(...a, 3, R) + ball(...b, 3, R);
    const net = Array.from({ length: 5 }, (_, i) => path(`M4 ${16 + i * 26}H154M${10 + i * 34} 10V124`, B, 2.6)).join("") + Array.from({ length: 25 }, (_, i) => ball(10 + (i % 5) * 34, 16 + Math.floor(i / 5) * 26, 4, R)).join("");
    const items: [string, string, string][] = [
      [w.linear, w.thermoplastic, l(20) + l(64, 1) + l(108)],
      [w.branched, w.thermoplastic, l(64) + path("M34 68Q30 30 60 14M94 70Q110 96 96 122M124 60Q150 40 140 12M60 60Q44 96 30 120", B, 3)],
      [w.loose, w.elastomer, l(20) + l(64, 1) + l(108) + x([64, 14], [64, 70]) + x([124, 62], [124, 110])],
      [w.network, w.thermoset, net],
    ];
    return svg(740, 190, items.map(([a, b, g], i) => move(12 + i * 186, 4, g + text(78, 158, a) + text(78, 178, b, "middle", M, 13))).join(""), true);
  },
  kompozity: (w) => {
    const box = `<rect x="0" y="0" width="150" height="110" rx="4" style="fill:${soft(B, 18)};stroke:${I};stroke-width:2"/>`, rnd = random(9);
    const dots = Array.from({ length: 24 }, (_, i) => ball(15 + (i % 6) * 24 + rnd() * 6, 16 + Math.floor(i / 6) * 25 + rnd() * 7, 5, R)).join("");
    const shorts = Array.from({ length: 20 }, (_, i) => { const x = 22 + (i % 5) * 27, y = 18 + Math.floor(i / 5) * 25, a = rnd() * 3.1; return path(d([[x - Math.cos(a) * 11, y - Math.sin(a) * 9], [x + Math.cos(a) * 11, y + Math.sin(a) * 9]]), R, 3.4); }).join("");
    const longs = Array.from({ length: 7 }, (_, i) => path(`M3 ${13 + i * 14}H147`, R, 3.4)).join(""), fabric = Array.from({ length: 6 }, (_, i) => path(`M3 ${14 + i * 16}H147`, R, 3.4)).join("") + Array.from({ length: 8 }, (_, i) => path(`M${14 + i * 17} 3V107`, A, 3.4)).join("");
    return svg(740, 150, [[w.particles, dots], [w.short, shorts], [w.long, longs], [w.fabric, fabric]].map(([t, g], i) => move(14 + i * 186, 4, box + g + text(75, 136, t))).join(""), true);
  },
  "ciary-reakcii": (w) => {
    const h = path("M0 60H150", I, 2.6), down = path("M20 6Q58 24 75 60Q92 24 130 6", B, 2.6), up = path("M36 114Q62 92 75 60Q88 92 114 114", R, 2.6), comp = path("M75 60V114", R, 3);
    const L = w.liquid, t = (a: string, b: string) => text(75, 138, a) + text(75, 160, b, "middle", M, 14);
    return svg(740, 172, move(12, 0, h + down + t(`${w.eu}`, `${L} → α + β`)) + move(198, 0, h + down + t(w.euoid, "γ → α + β")) + move(384, 0, h + up + t(`${w.per}, ${w.peroid}`, w.solid)) + move(574, 0, h + comp + t(`${w.per}, ${w.peroid}`, w.comp)), true);
  },
};

export const drawing = (id: string, lang: Lang) => draw[id]?.(words[lang]);
