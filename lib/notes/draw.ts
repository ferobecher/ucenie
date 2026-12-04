import { H, isStroke, type Item, type Stroke, type Text, W } from "./model";

/** Kreslenie na plátno. Tvar každého ťahu sa spočíta raz a zapamätá si ho prehliadač (Path2D). */
export type Colors = { ink: string[]; marker: string[]; blue: string; bg: string };
export type Box = { x: number; y: number; w: number; h: number };
export const FONT = 26, LINE = 1.35;

type Pt = { x: number; y: number; r: number };

/** Krúžok aj obdĺžnik majú rovnaký smer obchádzania, inak by sa ich prekrytie vymazalo. */
function dot(p: Path2D, a: Pt) {
  p.moveTo(a.x + a.r, a.y);
  p.arc(a.x, a.y, a.r, 0, Math.PI * 2, true);
}
function link(p: Path2D, a: Pt, b: Pt) {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
  if (l < 0.01) return;
  const nx = -dy / l, ny = dx / l;
  p.moveTo(a.x + nx * a.r, a.y + ny * a.r);
  p.lineTo(b.x + nx * b.r, b.y + ny * b.r);
  p.lineTo(b.x - nx * b.r, b.y - ny * b.r);
  p.lineTo(a.x - nx * a.r, a.y - ny * a.r);
  p.closePath();
}

const at = (s: Stroke, i: number): Pt => ({ x: s.pts[i * 3], y: s.pts[i * 3 + 1], r: (s.w * (0.45 + 1.1 * s.pts[i * 3 + 2])) / 2 });
const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: (a.r + b.r) / 2 });

/** Oblúk medzi stredmi susedných úsekov s vrcholom v bode b. */
function curve(p: Path2D, a: Pt, b: Pt, c: Pt) {
  const n = Math.min(10, Math.max(1, Math.ceil((Math.hypot(b.x - a.x, b.y - a.y) + Math.hypot(c.x - b.x, c.y - b.y)) / 5)));
  let prev = a;
  for (let k = 1; k <= n; k++) {
    const t = k / n, u = 1 - t, q = { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y, r: u * u * a.r + 2 * u * t * b.r + t * t * c.r };
    link(p, prev, q);
    dot(p, q);
    prev = q;
  }
}

/** Časť pera od bodu from. Pri písaní sa kreslí po kúskoch, hotový ťah naraz. */
export function penPath(s: Stroke, from = 0, end = true) {
  const p = new Path2D(), n = s.pts.length / 3;
  if (from === 0) dot(p, at(s, 0));
  if (n > 1 && from === 0) link(p, at(s, 0), mid(at(s, 0), at(s, 1)));
  for (let i = Math.max(1, from); i < n - 1; i++) curve(p, mid(at(s, i - 1), at(s, i)), at(s, i), mid(at(s, i), at(s, i + 1)));
  if (n > 1 && end) { link(p, mid(at(s, n - 2), at(s, n - 1)), at(s, n - 1)); dot(p, at(s, n - 1)); }
  return p;
}
function markerPath(s: Stroke) {
  const p = new Path2D(), n = s.pts.length / 3;
  p.moveTo(s.pts[0], s.pts[1]);
  if (n === 1) p.lineTo(s.pts[0] + 0.1, s.pts[1]);
  for (let i = 1; i < n - 1; i++) { const m = mid(at(s, i), at(s, i + 1)); p.quadraticCurveTo(s.pts[i * 3], s.pts[i * 3 + 1], m.x, m.y); }
  if (n > 1) p.lineTo(s.pts[n * 3 - 3], s.pts[n * 3 - 2]);
  return p;
}

const paths = new WeakMap<Stroke, Path2D>(), boxes = new WeakMap<Item, Box>();
const cached = (s: Stroke) => {
  let p = paths.get(s);
  if (!p) paths.set(s, (p = s.t === "pen" ? penPath(s) : markerPath(s)));
  return p;
};

const font = (i: Text, family: string) => `${i.size}px ${family}`;
let measure: CanvasRenderingContext2D | null = null, family = "sans-serif";
export const setFamily = (f: string) => { family = f; };
export const getFamily = () => family;

export function lines(i: Text): string[] {
  measure ??= document.createElement("canvas").getContext("2d")!;
  measure.font = font(i, family);
  const out: string[] = [];
  for (const par of i.value.split("\n")) {
    let line = "";
    for (const word of par.split(/(?<=\s)/)) {
      if (line && measure.measureText((line + word).trimEnd()).width > i.w) { out.push(line); line = ""; }
      line += word;
    }
    out.push(line);
  }
  return out;
}

export function boxOf(i: Item): Box {
  const have = boxes.get(i);
  if (have) return have;
  let b: Box;
  if (isStroke(i)) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = 0; k < i.pts.length; k += 3) { x0 = Math.min(x0, i.pts[k]); x1 = Math.max(x1, i.pts[k]); y0 = Math.min(y0, i.pts[k + 1]); y1 = Math.max(y1, i.pts[k + 1]); }
    const r = i.w / 2 + 1;
    b = { x: x0 - r, y: y0 - r, w: x1 - x0 + 2 * r, h: y1 - y0 + 2 * r };
  } else if (i.t === "text") b = { x: i.x, y: i.y, w: i.w, h: lines(i).length * i.size * LINE };
  else b = { x: i.x, y: i.y, w: i.w, h: i.h };
  boxes.set(i, b);
  return b;
}
export const union = (items: Item[]): Box => {
  const b = items.map(boxOf), x = Math.min(...b.map((k) => k.x)), y = Math.min(...b.map((k) => k.y));
  return { x, y, w: Math.max(...b.map((k) => k.x + k.w)) - x, h: Math.max(...b.map((k) => k.y + k.h)) - y };
};

export function drawItem(g: CanvasRenderingContext2D, i: Item, c: Colors, image: (id: string) => ImageBitmap | null | undefined) {
  if (isStroke(i)) {
    if (i.t === "marker") return drawMarker(g, i, c, cached(i));
    g.fillStyle = c.ink[i.c];
    g.fill(cached(i));
  } else if (i.t === "text") {
    g.fillStyle = c.ink[i.c]; g.font = font(i, family); g.textBaseline = "alphabetic";
    lines(i).forEach((l, k) => g.fillText(l.trimEnd(), i.x, i.y + i.size * (k * LINE + 1.02)));
  } else {
    const bmp = image(i.id);
    if (bmp) g.drawImage(bmp, i.x, i.y, i.w, i.h);
    else {
      g.strokeStyle = c.ink[0]; g.globalAlpha = 0.35; g.lineWidth = 1.5; g.setLineDash([6, 6]);
      g.strokeRect(i.x, i.y, i.w, i.h);
      g.setLineDash([]); g.globalAlpha = 1;
    }
  }
}
export function drawMarker(g: CanvasRenderingContext2D, s: Stroke, c: Colors, path = markerPath(s)) {
  g.strokeStyle = c.marker[s.c]; g.lineWidth = s.w; g.lineCap = g.lineJoin = "round"; g.globalAlpha = 0.45;
  g.stroke(path);
  g.globalAlpha = 1;
}

/** Obrázky sú dole, na nich zvýrazňovač, potom písmo. */
const layer = (i: Item) => (i.t === "image" ? 0 : i.t === "marker" ? 1 : 2);
export function drawAll(g: CanvasRenderingContext2D, items: Item[], c: Colors, image: (id: string) => ImageBitmap | null | undefined) {
  for (const l of [0, 1, 2]) for (const i of items) if (layer(i) === l) drawItem(g, i, c, image);
}

/** Posunie a zväčší prvok okolo bodu ox, oy. */
export function transform(i: Item, k: number, ox: number, oy: number, dx: number, dy: number): Item {
  const X = (x: number) => ox + (x - ox) * k + dx, Y = (y: number) => oy + (y - oy) * k + dy;
  if (isStroke(i)) return { ...i, w: i.w * k, pts: i.pts.map((v, n) => (n % 3 === 0 ? X(v) : n % 3 === 1 ? Y(v) : v)) };
  if (i.t === "text") return { ...i, x: X(i.x), y: Y(i.y), w: i.w * k, size: i.size * k };
  return { ...i, x: X(i.x), y: Y(i.y), w: i.w * k, h: i.h * k };
}

const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
/** Dotýka sa kruh s polomerom r prvku? */
export function hit(i: Item, x: number, y: number, r: number) {
  const b = boxOf(i);
  if (x < b.x - r || x > b.x + b.w + r || y < b.y - r || y > b.y + b.h + r) return false;
  if (!isStroke(i)) return true;
  const p = i.pts, d = r + i.w / 2;
  if (p.length === 3) return Math.hypot(x - p[0], y - p[1]) <= d;
  for (let k = 3; k < p.length; k += 3) if (segDist(x, y, p[k - 3], p[k - 2], p[k], p[k + 1]) <= d) return true;
  return false;
}

const inside = (poly: number[], x: number, y: number) => {
  let is = false;
  for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2)
    if (poly[i + 1] > y !== poly[j + 1] > y && x < ((poly[j] - poly[i]) * (y - poly[i + 1])) / (poly[j + 1] - poly[i + 1]) + poly[i]) is = !is;
  return is;
};
/** Laso vyberie ťah, ktorého väčšia časť je vnútri, a text alebo obrázok, ktorého stred je vnútri. */
export function lassoed(i: Item, poly: number[]) {
  if (!isStroke(i)) { const b = boxOf(i); return inside(poly, b.x + b.w / 2, b.y + b.h / 2); }
  let n = 0;
  for (let k = 0; k < i.pts.length; k += 3) if (inside(poly, i.pts[k], i.pts[k + 1])) n++;
  return n > i.pts.length / 6;
}

export const clampX = (x: number) => Math.max(0, Math.min(W, x));
export const clampY = (y: number) => Math.max(0, Math.min(H, y));
