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

  /* Príprava: matematika */
  mnoziny: (w) => {
    const a = "M62 55m-42 0a42 42 0 1 0 84 0a42 42 0 1 0 -84 0", b = "M112 55m-42 0a42 42 0 1 0 84 0a42 42 0 1 0 -84 0", lens = "M87 21.3A42 42 0 0 1 87 88.7A42 42 0 0 1 87 21.3Z";
    const f = soft(B, 34), edge = path(a, B) + path(b, R);
    const items = [["A ∪ B", w.union, path(a, "none", 0, f) + path(b, "none", 0, f)], ["A ∩ B", w.intersection, path(lens, "none", 0, f)], ["A \\ B", w.difference, path(a, "none", 0, f) + path(lens, "none", 0, BG)]];
    return svg(590, 160, items.map(([s, t, g], i) => move(10 + i * 196, 4, g + edge + text(40, 60, "A", "middle", B) + text(134, 60, "B", "middle", R) + text(87, 124, s) + text(87, 146, t, "middle", M, 13))).join(""), true);
  },
  "jednotkova-kruznica": (w) => {
    const c: P = [150, 150], r = 112, t = Math.PI / 3, p: P = [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)];
    const one = arrow([16, 150], [290, 150], M, 1.6) + arrow([150, 284], [150, 14], M, 1.6) + `<circle cx="150" cy="150" r="${r}" style="fill:none;stroke:${I};stroke-width:2"/>` +
      path(d([c, p]), I, 2) + path(d([c, [p[0], c[1]]]), R, 4) + path(d([[p[0], c[1]], p]), B, 4) + path(`M180 150A30 30 0 0 0 ${n(150 + 30 * Math.cos(t))} ${n(150 - 30 * Math.sin(t))}`, A, 2.4) +
      ball(...p, 6, I) + text(182, 136, "x", "start", A) + text((c[0] + p[0]) / 2 + 2, 170, "cos x", "middle", R) + text(p[0] + 8, 106, "sin x", "start", B) + text(p[0] + 10, p[1] - 8, "[cos x, sin x]", "start") + text(268, 170, "1", "start", M) + text(160, 34, "1", "start", M);
    const q = (x: number, y: number, k: string, s: string, o: string) => text(x, y, k, "middle", "", 17) + text(x, y + 24, `sin ${s}`, "middle", B) + text(x, y + 45, `cos ${o}`, "middle", R);
    return svg(610, 300, one + move(370, 30, path("M0 120H220M110 0V240", M, 1.6) + q(165, 30, "I", "+", "+") + q(55, 30, "II", "+", "−") + q(55, 156, "III", "−", "−") + q(165, 156, "IV", "−", "+")) + text(480, 22, w.signs, "middle", M, 13), true);
  },
  vektory: (w) => {
    const sum = arrow([20, 170], [170, 120], B, 3) + arrow([170, 120], [220, 20], R, 3) + arrow([20, 170], [220, 20], G, 3) + text(100, 166, "u", "middle", B, 18) + text(206, 80, "v", "start", R, 18) + text(92, 84, "u + v", "end", G, 18);
    const foot: P = [140, 170], proj = arrow([20, 170], [250, 170], R, 3) + arrow([20, 170], [140, 50], B, 3) + path(d([[140, 50], foot]), M, 1.6, "none", dash) + path("M128 170V158H140", M, 1.6) + path("M20 184V192H140V184", G, 2) + path("M56 170A36 36 0 0 0 45.5 144.5", A, 2.2) + text(62, 156, "φ", "start", A) + text(66, 98, "u", "middle", B, 18) + text(236, 160, "v", "middle", R, 18) + text(80, 212, w.projection, "middle", G);
    return svg(560, 222, move(0, 0, sum) + move(285, 0, proj));
  },
  "gaussova-rovina": (w) => {
    const axes = arrow([10, 130], [250, 130], M, 1.6) + arrow([120, 250], [120, 12], M, 1.6) + text(250, 152, "Re", "end", M, 13) + text(130, 20, "Im", "start", M, 13);
    const z: P = [190, 60], one = axes + path(d([[120, 130], z]), B, 2.6) + path(d([z, [190, 200]]), M, 1.4, "none", dash) + path(d([[120, 130], [190, 200]]), R, 2, "none", dash) + path("M154 130A34 34 0 0 0 144 106", A, 2.4) + ball(...z, 6, B) + ball(190, 200, 6, R) + text(200, 56, "z = a + bi", "start", B) + text(200, 206, "z̄ = a − bi", "start", R) + text(142, 86, "|z|", "end", B) + text(158, 120, "φ", "start", A) + text(182, 124, "a", "end", M);
    const v = [0, 1, 2].map((k): P => [120 + 80 * Math.cos((2 * Math.PI * k) / 3), 130 - 80 * Math.sin((2 * Math.PI * k) / 3)]);
    const two = axes + `<circle cx="120" cy="130" r="80" style="fill:none;stroke:${M};stroke-width:1.6;stroke-dasharray:5 5"/>` + path(d(v, true), G, 2) + v.map((p, i) => path(d([[120, 130], p]), E, 1.6) + ball(...p, 6, R) + text(p[0] + (i ? -12 : 10), p[1] + (i === 1 ? -8 : i ? 20 : -10), ["1", "z₁", "z₂"][i], i ? "end" : "start", R)).join("") + text(120, 276, w.roots);
    return svg(620, 286, move(6, 0, one) + move(340, 0, two), true);
  },
  tales: (w) => {
    const ring = `<circle cx="110" cy="110" r="90" style="fill:none;stroke:${I};stroke-width:2"/>`, on = (a: number): P => [110 + 90 * Math.cos(a), 110 - 90 * Math.sin(a)];
    const C = on(1.1), l: P = [20, 110], r: P = [200, 110], u = (q: P): P => { const k = Math.hypot(q[0] - C[0], q[1] - C[1]); return [((q[0] - C[0]) / k) * 14, ((q[1] - C[1]) / k) * 14]; }, a = u(l), b = u(r);
    const one = ring + path(d([l, r]), B, 2.6) + path(d([l, C, r]), R, 2.6) + path(d([[C[0] + a[0], C[1] + a[1]], [C[0] + a[0] + b[0], C[1] + a[1] + b[1]], [C[0] + b[0], C[1] + b[1]]]), A, 2) + ball(110, 110, 4, I) + text(110, 134, w.diameter, "middle", B) + text(C[0] + 8, C[1] - 6, "90°", "start", A);
    const p = on(-2.5), q = on(-.64), V = on(1.35), m: P = [110, 110];
    const two = ring + path(d([p, V, q]), R, 2.6) + path(d([p, m, q]), B, 2.6) + ball(110, 110, 4, I) + text(V[0] - 1, V[1] + 48, "α", "middle", R, 17) + text(110, 140, "2α", "middle", B, 17);
    return svg(500, 222, move(6, 6, one) + move(270, 6, two));
  },

  /* Príprava: fyzika */
  "naklonena-rovina": (w) => {
    const a = Math.PI / 6, x: P = [Math.cos(a), Math.sin(a)], y: P = [-Math.sin(a), Math.cos(a)], at = (p: P, k: P, s: number): P => [p[0] + k[0] * s, p[1] + k[1] * s];
    const top: P = [60, 50], end = at(top, x, 400), c = at(at(top, x, 190), y, -30), G0 = 106;
    const box = [[-36, -28], [36, -28], [36, 28], [-36, 28]].map(([u, v]) => at(at(c, x, u), y, v));
    const gx = G0 * Math.sin(a), gy = G0 * Math.cos(a);
    return svg(520, 264, path(d([top, end, [60, end[1]]], true), I, 2.2, soft(B, 12)) + path(d(box, true), I, 2, soft(A, 30)) +
      arrow(c, [c[0], c[1] + G0], R, 3.2) + arrow(c, at(c, x, gx), A, 3) + arrow(c, at(c, y, gy), A, 3) + path(d([at(c, x, gx), [c[0], c[1] + G0], at(c, y, gy)]), M, 1.4, "none", dash) +
      arrow(c, at(c, y, -gy), G, 3.2) + arrow(at(at(c, x, -36), y, 24), at(at(c, x, -92), y, 24), B, 3.2) + ball(...c, 4, I) +
      path(`M${n(end[0] - 60)} ${n(end[1])}A60 60 0 0 1 ${n(end[0] - 60 * Math.cos(a))} ${n(end[1] - 60 * Math.sin(a))}`, I, 1.8) + text(end[0] - 72, end[1] - 10, "α", "end", "", 17) +
      text(c[0] + 8, c[1] + G0 - 6, "mg", "start", R) + text(c[0] + gx * x[0] + 14, c[1] + gx * x[1] - 2, "mg sin α", "start", A) + text(at(c, y, gy)[0] - 10, at(c, y, gy)[1] + 8, "mg cos α", "end", A) + text(at(c, y, -gy)[0] + 10, at(c, y, -gy)[1] + 8, `N, ${w.normal}`, "start", G) + text(at(c, x, -96)[0] - 4, at(c, x, -96)[1] - 10, `T, ${w.friction}`, "middle", B));
  },
  "kruhovy-pohyb": (w) => {
    const c: P = [150, 130], r = 92, p = (a: number): P => [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)], one = (a: number) => {
      const q = p(a), v: P = [q[0] - 66 * Math.sin(a), q[1] - 66 * Math.cos(a)], g: P = [q[0] - 46 * Math.cos(a), q[1] + 46 * Math.sin(a)];
      return arrow(q, v, B, 3) + arrow(q, g, R, 3) + ball(...q, 8, I);
    };
    return svg(420, 262, `<circle cx="150" cy="130" r="${r}" style="fill:none;stroke:${M};stroke-width:1.8;stroke-dasharray:5 5"/>` + ball(...c, 4, I) + one(.5) + one(2.6) + one(4.7) + key(290, 100, [[B, w.velocity], [R, w.centripetal]]));
  },
  zrazky: (w) => {
    const car = (x: number, y: number, c: string, v?: string) => `<rect x="${x}" y="${y}" width="54" height="26" rx="5" style="fill:${soft(c, 34)};stroke:${c};stroke-width:2"/>` + ball(x + 13, y + 31, 5, I) + ball(x + 41, y + 31, 5, I) + (v ? arrow([x + 12, y - 12], [x + 52, y - 12], c, 2.6) + text(x + 4, y - 7, v, "end", c) : "");
    const floor = (x: number, y: number) => path(`M${x} ${y}H${x + 230}`, E, 2);
    const row = (y: number, t: string, after: string) => text(10, y - 34, t, "start") + floor(10, y + 37) + car(50, y, B, "v") + car(160, y, R) + text(264, y + 18, "→", "middle", M, 24) + floor(290, y + 37) + after;
    return svg(540, 250, row(62, w.elasticHit, car(320, 62, B) + car(430, 62, R, "v")) + row(184, w.inelasticHit, car(380, 184, B) + car(434, 184, R) + arrow([392, 172], [412, 172], G, 2.6) + text(384, 177, "v/2", "end", G)));
  },
  paka: (w) => svg(520, 200, path("M30 90H490", I, 5) + path("M210 92L186 140H234Z", I, 2, soft(M, 30)) + `<rect x="36" y="46" width="44" height="42" rx="4" style="fill:${soft(B, 30)};stroke:${B};stroke-width:2"/><rect x="386" y="58" width="30" height="30" rx="4" style="fill:${soft(R, 30)};stroke:${R};stroke-width:2"/>` + arrow([58, 92], [58, 150], B, 3) + arrow([401, 92], [401, 134], R, 3) + path("M58 26V36M58 31H210M210 26V36", B, 1.8) + path("M210 31H401M401 26V36", R, 1.8) + text(134, 22, "r₁", "middle", B) + text(305, 22, "r₂", "middle", R) + text(68, 150, "F₁", "start", B) + text(411, 136, "F₂", "start", R) + text(260, 180, `F₁ r₁ = F₂ r₂, ${w.equilibrium}`)),
  ohrev: (w) => svg(540, 270, arrow([50, 230], [50, 14]) + arrow([50, 230], [525, 230]) + path("M50 210L110 160H200L330 80H450L505 48", B, 3) + path("M50 160H110M50 80H330", E, 1.4, "none", dash) + text(44, 165, "Tₜ", "end", R) + text(44, 85, "Tᵥ", "end", R) + text(60, 22, w.temperature, "start", M) + text(525, 254, w.heat, "end", M) + text(88, 204, w.solidState, "start") + text(155, 150, w.melting, "middle", G) + text(284, 132, w.liquidState, "start") + text(390, 70, w.boiling, "middle", G) + text(490, 40, w.gas, "end")),
  entropia: (w) => {
    const box = (x: number, y: number, left: number[]) => `<rect x="${x}" y="${y}" width="92" height="52" rx="4" style="fill:${BG};stroke:${I};stroke-width:1.8"/>` + path(`M${x + 46} ${y}V${y + 52}`, M, 1.4, "none", dash) + [0, 1, 2, 3].map((k) => { const inL = left.includes(k), same = [0, 1, 2, 3].filter((q) => left.includes(q) === inL), i = same.indexOf(k); return ball(x + (inL ? 0 : 46) + 13 + (i % 2) * 20, y + 15 + Math.floor(i / 2) * 22, 7, [B, R, G, A][k]); }).join("");
    const two = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
    return svg(560, 190, box(40, 50, [0, 1, 2, 3]) + text(86, 150, w.oneWay) + text(86, 172, "W = 1", "middle", M) + two.map((l, i) => box(210 + (i % 3) * 112, 8 + Math.floor(i / 3) * 64, l)).join("") + text(368, 150, w.sixWays) + text(368, 172, "W = 6", "middle", M));
  },
  presnost: (w) => {
    const target = (pts: P[]) => [50, 34, 17].map((r) => `<circle cx="62" cy="56" r="${r}" style="fill:${r === 17 ? soft(R, 22) : "none"};stroke:${M};stroke-width:1.6"/>`).join("") + pts.map(([x, y]) => ball(62 + x, 56 + y, 4, B)).join("");
    const tight: P[] = [[0, 0], [7, 4], [-6, 5], [3, -8], [-5, -4]], wide: P[] = [[-30, -12], [26, -24], [20, 26], [-18, 28], [2, -4]], off = (p: P[], x: number, y: number) => p.map(([a, b]): P => [a + x, b + y]);
    const items: [string, string, P[]][] = [[w.precise, w.accurate, tight], [w.precise, w.inaccurate, off(tight, 28, -24)], [w.imprecise, w.accurate, wide], [w.imprecise, w.inaccurate, wide.map(([a, b]): P => [a * .7 + 22, b * .7 - 22])]];
    return svg(620, 164, items.map(([a, b, p], i) => move(12 + i * 152, 4, target(p) + text(62, 130, a) + text(62, 150, b, "middle", M, 13))).join(""), true);
  },

  /* Príprava: chémia */
  atom: (w) => {
    const shells = (c: string, s: string, z: string, e: number[], col: string) => ball(110, 110, 19, c) + text(110, 115, s, "middle", BG) + e.map((k, i) => { const r = 42 + i * 26; return `<circle cx="110" cy="110" r="${r}" style="fill:none;stroke:${E};stroke-width:1.6"/>` + Array.from({ length: k }, (_, j) => { const a = (2 * Math.PI * j) / k - Math.PI / 2 + i * .2; return ball(110 + r * Math.cos(a), 110 + r * Math.sin(a), 5, i === e.length - 1 ? col : M); }).join(""); }).join("") + text(110, 228, z) + text(110, 249, e.join(", "), "middle", M);
    return svg(520, 262, move(10, 0, shells(A, "Na", `${w.sodium}, Z = 11`, [2, 8, 1], R)) + move(286, 0, shells(G, "Cl", `${w.chlorine}, Z = 17`, [2, 8, 7], R)) + text(258, 24, w.valence, "middle", R));
  },
  "periodicka-tabulka": (w) => {
    const rows: (string | 0)[][] = [
      ["H", ...Array(16).fill(0), "He"], ["Li", "Be", ...Array(10).fill(0), "B", "C", "N", "O", "F", "Ne"], ["Na", "Mg", ...Array(10).fill(0), "Al", "Si", "P", "S", "Cl", "Ar"],
      "K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr".split(" "), "Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe".split(" "), "Cs Ba La Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn".split(" "),
    ];
    const semi = new Set("B Si Ge As Sb Te".split(" ")), non = new Set("H C N O P S Se F Cl Br I At He Ne Ar Kr Xe Rn".split(" ")), noble = new Set("He Ne Ar Kr Xe Rn".split(" "));
    const color = (e: string) => (noble.has(e) ? soft(M, 22) : non.has(e) ? soft(G, 30) : semi.has(e) ? soft(A, 40) : soft(B, 24));
    const bold = new Set(["Fe", "C", "Al", "Cu", "Ni", "Si"]);
    return svg(740, 292, rows.map((r, y) => r.map((e, x) => (e ? `<rect x="${24 + x * 39}" y="${22 + y * 36}" width="36" height="33" rx="4" style="fill:${color(e)};stroke:${bold.has(e) ? R : E};stroke-width:${bold.has(e) ? 2.4 : 1}"/>` + text(42 + x * 39, 44 + y * 36, e) : "")).join("") + text(16, 44 + y * 36, String(y + 1), "end", M, 13)).join("") +
      arrow([240, 14], [520, 14], R, 2) + text(230, 19, w.electronegativity, "end", R, 13) +
      [[soft(B, 24), w.metals], [soft(A, 40), w.semimetals], [soft(G, 30), w.nonmetals], [soft(M, 22), w.nobles]].map(([c, t], i) => key(24 + i * 170, 264, [[c, t]])).join(""), true);
  },
  vazby: (w) => {
    const ion = (x: number, y: number, s: string, c: string, r = 15) => ball(x, y, r, c) + text(x, y + 5, s, "middle", BG, 14), rnd = random(77);
    const metal = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ion(26 + c * 50, 24 + r * 44, "+", B, 13))).join("") + Array.from({ length: 70 }, (): P => [2 + rnd() * 148, 2 + rnd() * 120]).filter(([x, y]) => [0, 1, 2].every((q) => [0, 1, 2].every((k) => Math.hypot(x - 26 - k * 50, y - 24 - q * 44) > 18))).slice(0, 18).map((p) => ball(...p, 2.8, R)).join("");
    const salt = [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => ((r + c) % 2 ? ion(20 + c * 38, 24 + r * 40, "−", G, 18) : ion(20 + c * 38, 24 + r * 40, "+", A, 12)))).join("");
    const site: P[] = [[76, 62], [30, 30], [122, 30], [30, 98], [122, 98]], pair = (a: P, b: P) => path(d([a, b]), I, 2) + [-5, 5].map((k) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return ball((a[0] + b[0]) / 2 + ((b[0] - a[0]) / L) * k, (a[1] + b[1]) / 2 + ((b[1] - a[1]) / L) * k, 4, R); }).join("");
    const cov = site.slice(1).map((p) => pair(site[0], p)).join("") + site.map(([x, y]) => ion(x, y, "C", B)).join("");
    const chain = (y: number) => path(d(Array.from({ length: 8 }, (_, i): P => [6 + i * 20, y + (i % 2 ? 12 : 0)])), I, 3) + Array.from({ length: 8 }, (_, i) => ball(6 + i * 20, y + (i % 2 ? 12 : 0), 5, B)).join("");
    const weak = chain(16) + chain(56) + chain(96) + [26, 66, 106, 146].map((x) => path(`M${x} 34V50M${x} 74V90`, R, 2, "none", 'stroke-dasharray="2 5"')).join("");
    return svg(740, 168, [[w.metallic, metal], [w.ionic, salt], [w.covalent, cov], [w.weak, weak]].map(([t, g], i) => move(16 + i * 186, 4, g + text(76, 152, t))).join(""), true);
  },
  "bainit-martenzit": (w) => {
    const r = 78, base = (c: string) => path(d(circle(r), true), I, 2.2, soft(c, 26));
    const row = (y: number) => Math.sqrt(Math.max(0, (r - 8) ** 2 - y * y));
    const upper = base(G) + [-54, -36, -18, 0, 18, 36, 54].map((y) => { const x = row(y); return path(needle(0, y, 2 * x, 0, 15), I, 1, soft(B, 42)); }).join("") + [-45, -27, -9, 9, 27, 45].map((y) => path(`M${n(-row(y) + 14)} ${y}H${n(row(y) - 14)}`, A, 3.4, "none", 'stroke-dasharray="15 9"')).join("");
    const plates: [number, number, number, number][] = [[-14, -30, 96, .3], [18, 26, 104, .3], [-40, 34, 56, 1.3], [44, -26, 54, 1.5]];
    const lower = base(G) + plates.map(([x, y, L, a]) => path(needle(x, y, L, a, 20), I, 1, soft(B, 42)) + Array.from({ length: Math.floor(L / 11) - 1 }, (_, i) => {
      const u = (i - (Math.floor(L / 11) - 2) / 2) * 10, px = x + u * Math.cos(a), py = y + u * Math.sin(a), b = a + 1.05, q = 5 * (1 - (2 * Math.abs(u)) / L);
      return path(d([[px - q * Math.cos(b), py - q * Math.sin(b)], [px + q * Math.cos(b), py + q * Math.sin(b)]]), A, 2.4);
    }).join("")).join("");
    const packets = cells(r, 74, 8).map((p, i) => path(d(p, true), I, 2, soft(R, 34)) + lamellae(p, [.5, 1.6, 2.5][i % 3], 6, I, 1.1)).join("");
    const lens: [number, number, number, number][] = [[0, -6, 138, .55], [-30, 36, 66, 1.7], [30, 34, 72, 2.4], [-38, -30, 62, 2.3], [26, -42, 66, 1.5], [52, -2, 46, .2], [-58, 8, 40, .1]];
    const plate = base(G) + lens.map(([x, y, L, a]) => path(needle(x, y, L, a, 15), I, 1, soft(R, 42)) + path(d([[x - Math.cos(a) * L * .4, y - Math.sin(a) * L * .4], [x + Math.cos(a) * L * .4, y + Math.sin(a) * L * .4]]), I, 1)).join("");
    return svg(740, 218, [[w.upper, w.between, upper], [w.lower, w.within, lower], [w.lath, w.lathC, packets], [w.plate, w.plateC, plate]].map(([a, b, g], i) => move(92 + i * 185, 84, g + rim(r) + text(0, 106, a) + text(0, 127, b, "middle", M, 13))).join(""), true);
  },
  legury: (w) => {
    const ax = arrow([24, 150], [24, 8]) + arrow([24, 150], [164, 150]) + text(160, 168, w.element, "end", M, 13), lab = (x: number, y: number, t: string) => text(x, y, t, "middle", I, 16);
    const dots = ball(24, 46, 3, I) + ball(24, 102, 3, I) + text(18, 50, "A₄", "end", M, 12) + text(18, 106, "A₃", "end", M, 12);
    const g = (p: string) => path(p, "none", 0, soft(G, 30)), l = (p: string) => path(p, G, 2.4);
    const items = [
      [w.open, "Ni, Mn, Co", g("M24 46Q80 34 130 12H156V148H120Q80 128 24 102Z") + l("M24 46Q80 34 130 12M24 102Q80 128 120 148") + lab(92, 82, "γ")],
      [w.openLim, "C, N, Cu, Zn", g("M24 46Q70 38 116 26Q104 72 78 124Q52 116 24 102Z") + l("M24 46Q70 38 116 26Q104 72 78 124Q52 116 24 102") + path("M78 124H156M116 26H156", M, 1.6) + lab(66, 80, "γ")],
      [w.loop, "Cr, Si, Al, W, P, Ti", g("M24 46Q112 52 112 74Q112 98 24 102Z") + l("M24 46Q112 52 112 74Q112 98 24 102") + lab(60, 80, "γ") + lab(138, 80, "α")],
      [w.loopLim, "B, S, Zr, Ta", g("M24 46Q60 52 84 62Q72 84 66 92Q50 98 24 102Z") + l("M24 46Q60 52 84 62Q72 84 66 92Q50 98 24 102") + path("M84 62H156M66 92H156", M, 1.6) + lab(50, 80, "γ")],
    ];
    return svg(740, 214, items.map(([a, b, c], i) => move(6 + i * 186, 0, c + ax + dots + text(92, 190, a, "middle", I, 14) + text(92, 209, b, "middle", M, 13))).join(""), true);
  },
  precipitaty: (w) => {
    const line = (p: string) => path(p, R, 2.6);
    const half = (x: number, y: number) => path(`M${x - 13} ${y}A13 13 0 0 1 ${x + 13} ${y}Z`, A, 2, soft(A, 45)) + move(8, 0, path(`M${x - 13} ${y}A13 13 0 0 0 ${x + 13} ${y}Z`, A, 2, soft(A, 45)));
    const cutting = [50, 120, 190, 260].map((x) => half(x, 70)).join("") + line("M10 34Q155 24 300 34") + line("M10 112Q155 122 300 112") + arrow([155, 44], [155, 60]) + arrow([155, 84], [155, 102]);
    const big = [70, 155, 240], loop = (x: number) => `<circle cx="${x}" cy="74" r="27" style="fill:none;stroke:${R};stroke-width:2.2"/>`;
    const bypass = big.map((x) => ball(x, 74, 19, A) + loop(x)).join("") + line("M10 24Q30 24 42 40Q70 18 98 40Q112 60 127 40Q155 18 183 40Q198 60 212 40Q240 18 268 40Q280 24 300 24") + line("M10 124Q155 134 300 124") + arrow([27, 60], [27, 100]);
    return svg(720, 190, move(10, 0, cutting + text(155, 156, w.cutting) + text(155, 178, w.cuttingC, "middle", M, 13)) + move(390, 0, bypass + text(155, 156, w.bypass) + text(155, 178, w.bypassC, "middle", M, 13)), true);
  },
  takticita: (w) => {
    const c = (side: (i: number) => number) => path(`M8 52H212`, B, 3) + Array.from({ length: 7 }, (_, i) => { const x = 20 + i * 30, k = side(i); return path(`M${x} 52V${52 - 24 * k}`, I, 2) + ball(x, 52, 5, B) + ball(x, 52 - 30 * k, 8, R); }).join("");
    const at7 = [1, 1, -1, 1, -1, -1, 1];
    return svg(720, 140, [[w.iso, w.crystal, c(() => 1)], [w.syndio, w.crystal, c((i) => (i % 2 ? -1 : 1))], [w.atactic, w.amorphous, c((i) => at7[i])]].map(([a, b, g], i) => move(10 + i * 240, 0, g + text(110, 114, a) + text(110, 134, b, "middle", M, 13))).join(""), true);
  },
};

export const drawing = (id: string, lang: Lang) => draw[id]?.(words[lang]);
