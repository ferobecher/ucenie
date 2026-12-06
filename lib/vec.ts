import "server-only";

/**
 * Vektorové obrázky do kapitol LA, kreslia sa pri builde ako SVG.
 *
 * <figure class="vec" data-x="-1..4" data-y="-1..4" data-items="v 1,1 | blue | u; l 0,0>1,1 | gray | dash"><figcaption>…</figcaption></figure>
 *
 * Viac panelov vedľa seba: vnútri figure prvky <i data-x=… data-items=… data-t="nadpis"></i>.
 * 3D panel: data-dim="3", rozsah osí data-r="0..4" (nepovinný), body majú tri súradnice.
 *
 * Položky oddelené „;“, nastavenia „|“. Prvé pole je druh a body (A>B je od A po B):
 *   v B | v A>B   vektor (šípka), bez A z počiatku
 *   s A>B         úsečka         l A>B   priamka cez A a B (v 2D až po okraj)
 *   p A           bod            o A     prázdny bod (diera)
 *   f A B C …     vyplnený mnohouholník          t A   len text
 *   g a b [n]     mriežka s bázou a, b (čiary i·a + t·b), n čiar na každú stranu
 * Ďalšie polia: farba (blue red green amber gray ink), dash, thin, bold, smer popisu (@n @s @e @w @ne @nw @se @sw @c;
 * pri šípke @m alebo @m + smer, napr. @mse, dá popis do stredu) a text popisu.
 * V popisoch nepíš „;“ ani „|“.
 */
type P = number[];
type Item = { kind: string; pts: P[]; color: string; dash: boolean; w: number; label: string; at?: string; n?: number };

const C: Record<string, string> = { blue: "var(--blue)", red: "var(--red)", green: "var(--green)", amber: "var(--amber)", gray: "var(--mut)", ink: "var(--ink)" };
const DIRS = ["n", "s", "e", "w", "ne", "nw", "se", "sw", "c"];
const r1 = (x: number) => String(Math.round(x * 10) / 10);
const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const num = (s: string, where: string) => {
  const v = Number(s.replace(/^\+/, ""));
  if (!Number.isFinite(v)) throw new Error(`${where}: „${s}“ nie je číslo`);
  return v;
};
const point = (s: string, dim: number, where: string): P => {
  const v = s.split(",").map((x) => num(x.trim(), where));
  if (v.length !== dim) throw new Error(`${where}: bod „${s}“ má mať ${dim} súradnice`);
  return v;
};
const range = (s: string | undefined, def: [number, number], where: string): [number, number] => {
  if (!s) return def;
  const m = s.split("..");
  if (m.length !== 2) throw new Error(`${where}: rozsah „${s}“ má tvar od..do`);
  return [num(m[0], where), num(m[1], where)];
};

function parseItems(src: string, dim: number, where: string): Item[] {
  return src.split(";").map((x) => x.trim()).filter(Boolean).map((raw) => {
    const [head, ...opts] = raw.split("|").map((x) => x.trim());
    const [kind, ...rest] = head.split(/\s+/);
    if (!["v", "s", "l", "p", "o", "f", "t", "g"].includes(kind)) throw new Error(`${where}: neznámy druh „${kind}“ v „${raw}“`);
    const body = rest.join(" ");
    let pts: P[], n: number | undefined;
    if (kind === "g") {
      const parts = body.split(/\s+/);
      pts = parts.slice(0, 2).map((q) => point(q, dim, where));
      if (parts[2]) n = num(parts[2], where);
    } else if (kind === "f") pts = body.split(/\s+/).map((q) => point(q, dim, where));
    else if (body.includes(">")) pts = body.split(">").map((q) => point(q.trim(), dim, where));
    else pts = kind === "v" ? [new Array(dim).fill(0), point(body, dim, where)] : [point(body, dim, where)];
    const it: Item = { kind, pts, color: C.ink, dash: false, w: kind === "v" ? 2.4 : 2, label: "", n };
    if (kind === "g" || kind === "f") it.color = C.gray;
    for (const o of opts) {
      if (C[o]) it.color = C[o];
      else if (o === "dash") it.dash = true;
      else if (o === "thin") it.w = 1.3;
      else if (o === "bold") it.w = 3.2;
      else if (o.startsWith("@") && DIRS.includes(o.slice(1).replace(/^m(?=.)/, ""))) it.at = o.slice(1);
      else if (o === "@m") it.at = "m";
      else if (o.startsWith("@")) throw new Error(`${where}: neznámy smer popisu „${o}“ v „${raw}“`);
      else it.label = o;
    }
    return it;
  });
}

const arrowHead = (a: number[], b: number[], c: string) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), p = (s: number) => [b[0] - 11 * Math.cos(t + s), b[1] - 11 * Math.sin(t + s)];
  const [p1, p2] = [p(0.42), p(-0.42)];
  return `<path d="M${r1(b[0])} ${r1(b[1])}L${r1(p1[0])} ${r1(p1[1])}L${r1(p2[0])} ${r1(p2[1])}Z" style="fill:${c};stroke:${c};stroke-width:1;stroke-linejoin:round"/>`;
};
const line = (a: number[], b: number[], c: string, w: number, dash: boolean, shorten = 0) => {
  let e = b;
  if (shorten) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; e = [b[0] - ((b[0] - a[0]) / L) * shorten, b[1] - ((b[1] - a[1]) / L) * shorten]; }
  return `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(e[0])} ${r1(e[1])}" style="stroke:${c};stroke-width:${w};fill:none;stroke-linecap:round"${dash ? ' stroke-dasharray="6 5"' : ""}/>`;
};
const OFF: Record<string, [number, number, string]> = {
  n: [0, -9, "middle"], s: [0, 19, "middle"], e: [8, 5, "start"], w: [-8, 5, "end"], ne: [6, -6, "start"], nw: [-6, -6, "end"], se: [6, 16, "start"], sw: [-6, 16, "end"], c: [0, 5, "middle"],
};
const label = (p: number[], s: string, at: string, c: string) => {
  if (!s) return "";
  const [dx, dy, anchor] = OFF[at];
  return `<text x="${r1(p[0] + dx)}" y="${r1(p[1] + dy)}" text-anchor="${anchor}" style="fill:${c};font-weight:600;paint-order:stroke;stroke:var(--bg);stroke-width:4px;stroke-linejoin:round">${esc(s)}</text>`;
};
/** Smer popisu pri hrote šípky: za hrot, kolmo trochu nabok. */
const tipDir = (a: number[], b: number[]) => {
  const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI;
  const k = Math.round(((ang + 360) % 360) / 45) % 8;
  return ["e", "ne", "n", "nw", "w", "sw", "s", "se"][k];
};

/** Smer popisu v strede šípky: kolmo na ňu, doľava od smeru. */
const perpDir = (a: number[], b: number[]) => tipDir([0, 0], [-(b[1] - a[1]), b[0] - a[0]].map((x) => -x));

/** Orezanie priamky a + t(b − a) na obdĺžnik. */
function clip(a: number[], b: number[], [x0, x1]: number[], [y0, y1]: number[]): [number[], number[]] | null {
  const d = [b[0] - a[0], b[1] - a[1]];
  let lo = -Infinity, hi = Infinity;
  for (const [p, q, mn, mx] of [[a[0], d[0], x0, x1], [a[1], d[1], y0, y1]]) {
    if (Math.abs(q) < 1e-12) { if (p < mn || p > mx) return null; continue; }
    const t1 = (mn - p) / q, t2 = (mx - p) / q;
    lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
  }
  if (lo > hi) return null;
  return [[a[0] + lo * d[0], a[1] + lo * d[1]], [a[0] + hi * d[0], a[1] + hi * d[1]]];
}

function draw(items: Item[], map: (p: P) => number[], extend?: (a: P, b: P) => [P, P] | null, gridLines?: (it: Item) => [P, P][]) {
  const order = ["f", "g", "l", "s", "v", "p", "o", "t"];
  let back = "", front = "";
  for (const it of [...items].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))) {
    const q = it.pts.map(map);
    if (it.kind === "f") {
      back += `<path d="M${q.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L")}Z" style="fill:${it.color};fill-opacity:.16;stroke:${it.dash ? it.color : "none"};stroke-width:1.2"${it.dash ? ' stroke-dasharray="6 5"' : ""}/>`;
      if (it.label) { const c = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length]; front += label(c, it.label, it.at ?? "c", it.color); }
    } else if (it.kind === "g") {
      for (const [a, b] of gridLines?.(it) ?? []) back += line(map(a), map(b), it.color, 1, it.dash).replace("/>", ' opacity=".45"/>');
    } else if (it.kind === "l") {
      const e = extend?.(it.pts[0], it.pts[1]);
      if (e) {
        const [a, b] = e.map(map), [lo, hi] = a[1] < b[1] ? [b, a] : [a, b]; // popis k hornému koncu
        back += line(a, b, it.color, it.w, it.dash);
        front += label([lo[0] + 0.86 * (hi[0] - lo[0]), lo[1] + 0.86 * (hi[1] - lo[1])], it.label, it.at ?? (hi[0] < lo[0] ? "ne" : "nw"), it.color);
      }
    } else if (it.kind === "s") {
      back += line(q[0], q[1], it.color, it.w, it.dash);
      front += label([(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], it.label, it.at ?? "ne", it.color);
    } else if (it.kind === "v") {
      if (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) < 2) continue;
      back += line(q[0], q[1], it.color, it.w, it.dash, 6) + arrowHead(q[0], q[1], it.color);
      if (it.at?.startsWith("m")) {
        const mid = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2];
        front += label(mid, it.label, it.at.slice(1) || perpDir(q[0], q[1]), it.color);
      } else front += label(q[1], it.label, it.at ?? tipDir(q[0], q[1]), it.color);
    } else if (it.kind === "p" || it.kind === "o") {
      front += `<circle cx="${r1(q[0][0])}" cy="${r1(q[0][1])}" r="${it.kind === "o" ? 5.5 : 4.5}" style="fill:${it.kind === "o" ? "var(--bg)" : it.color};stroke:${it.color};stroke-width:2"/>` + label(q[0], it.label, it.at ?? "ne", it.color);
    } else front += label(q[0], it.label, it.at ?? "c", it.color);
  }
  return back + front;
}

type Panel = { svg: string; w: number; h: number };

function panel2(get: (k: string) => string | undefined, where: string): Panel {
  const xr = range(get("x"), [-1, 4], where), yr = range(get("y"), [-1, 4], where);
  const items = parseItems(get("items") ?? "", 2, where);
  const size = Number(get("size") ?? 260), pad = 24;
  const s = size / Math.max(xr[1] - xr[0], yr[1] - yr[0]);
  const w = (xr[1] - xr[0]) * s + 2 * pad, h = (yr[1] - yr[0]) * s + 2 * pad;
  const map = (p: P) => [pad + (p[0] - xr[0]) * s, pad + (yr[1] - p[1]) * s];
  let o = "";
  if (get("axes") !== "off") {
    const step = Math.max(1, Math.ceil(Math.max(xr[1] - xr[0], yr[1] - yr[0]) / 12));
    for (let x = Math.ceil(xr[0]); x <= xr[1]; x += step) o += line(map([x, yr[0]]), map([x, yr[1]]), "var(--grid)", 1, false);
    for (let y = Math.ceil(yr[0]); y <= yr[1]; y += step) o += line(map([xr[0], y]), map([xr[1], y]), "var(--grid)", 1, false);
    const [ax, ay] = (get("ax") ?? "x,y").split(",");
    if (yr[0] <= 0 && yr[1] >= 0) o += line(map([xr[0], 0]), map([xr[1], 0]), "var(--edge)", 1.4, false) + arrowHead(map([xr[0], 0]), map([xr[1], 0]), "var(--edge)") + `<text x="${r1(map([xr[1], 0])[0] - 4)}" y="${r1(map([xr[1], 0])[1] + 18)}" text-anchor="end" class="mut">${esc(ax)}</text>`;
    if (xr[0] <= 0 && xr[1] >= 0) o += line(map([0, yr[0]]), map([0, yr[1]]), "var(--edge)", 1.4, false) + arrowHead(map([0, yr[0]]), map([0, yr[1]]), "var(--edge)") + `<text x="${r1(map([0, yr[1]])[0] + 10)}" y="${r1(map([0, yr[1]])[1] + 12)}" class="mut">${esc(ay ?? "y")}</text>`;
    if (get("ticks") !== "off") {
      for (let x = Math.ceil(xr[0]); x <= xr[1] - 0.5; x += step) if (x !== 0 && yr[0] <= 0 && yr[1] >= 0) o += `<text x="${r1(map([x, 0])[0])}" y="${r1(map([x, 0])[1] + 15)}" text-anchor="middle" class="mut" style="font-size:11px">${x}</text>`;
      for (let y = Math.ceil(yr[0]); y <= yr[1] - 0.5; y += step) if (y !== 0 && xr[0] <= 0 && xr[1] >= 0) o += `<text x="${r1(map([0, y])[0] - 6)}" y="${r1(map([0, y])[1] + 4)}" text-anchor="end" class="mut" style="font-size:11px">${y}</text>`;
    }
  }
  const box = [[xr[0], xr[1]], [yr[0], yr[1]]];
  const grid = (it: Item): [P, P][] => {
    const [a, b] = it.pts, out: [P, P][] = [];
    const m = it.n ?? 8;
    for (let i = -m; i <= m; i++) {
      for (const [u, v] of [[a, b], [b, a]]) {
        const base = [i * u[0], i * u[1]], c = clip(base, [base[0] + v[0], base[1] + v[1]], box[0], box[1]);
        if (c) out.push(c);
      }
    }
    return out;
  };
  o += draw(items, map, (a, b) => clip(a, b, box[0], box[1]), grid);
  return { svg: o, w, h };
}

function panel3(get: (k: string) => string | undefined, where: string): Panel {
  const items = parseItems(get("items") ?? "", 3, where);
  const [az, el] = (get("view") ?? "35,22").split(",").map((x) => (num(x, where) * Math.PI) / 180);
  const proj = (p: P) => [-p[0] * Math.sin(az) + p[1] * Math.cos(az), p[2] * Math.cos(el) - (p[0] * Math.cos(az) + p[1] * Math.sin(az)) * Math.sin(el)];
  const all = items.flatMap((it) => it.pts);
  const top = Math.max(1, ...all.flat().map(Math.abs));
  const [lo, hi] = range(get("r"), [0, Math.ceil(top * 1.15)], where);
  const axes: [P, P, string][] = get("axes") === "off" ? [] : (["x", "y", "z"] as const).map((n, i) => {
    const a = [0, 0, 0], b = [0, 0, 0]; a[i] = lo; b[i] = hi; return [a, b, (get("ax") ?? "x,y,z").split(",")[i] ?? n];
  });
  const flat = [...all, ...axes.flatMap(([a, b]) => [a, b])].map(proj);
  const size = Number(get("size") ?? 260), pad = 26;
  const minX = Math.min(...flat.map((p) => p[0])), maxX = Math.max(...flat.map((p) => p[0]));
  const minY = Math.min(...flat.map((p) => p[1])), maxY = Math.max(...flat.map((p) => p[1]));
  const s = size / Math.max(maxX - minX, maxY - minY, 1e-9);
  const w = (maxX - minX) * s + 2 * pad, h = (maxY - minY) * s + 2 * pad;
  const map = (p: P) => { const q = proj(p); return [pad + (q[0] - minX) * s, pad + (maxY - q[1]) * s]; };
  let o = "";
  for (const [a, b, n] of axes) {
    const A = map(a), B = map(b);
    o += line(A, B, "var(--edge)", 1.4, false) + arrowHead(A, B, "var(--edge)");
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
    o += `<text x="${r1(B[0] + (dx / L) * 12)}" y="${r1(B[1] + (dy / L) * 12 + 5)}" text-anchor="middle" class="mut">${esc(n)}</text>`;
  }
  if (lo < 0) for (const [a] of axes) o += line(map(a), map([0, 0, 0]), "var(--edge)", 1.4, false);
  o += draw(items, map, (a, b) => [a, b], (it) => {
    const [a, b] = it.pts, out: [P, P][] = [], m = it.n ?? 2;
    for (let i = -m; i <= m; i++) {
      out.push([a.map((x, k) => i * x - m * b[k]), a.map((x, k) => i * x + m * b[k])]);
      out.push([b.map((x, k) => i * x - m * a[k]), b.map((x, k) => i * x + m * a[k])]);
    }
    return out;
  });
  return { svg: o, w, h };
}

type Attr = { getAttribute(k: string): string | undefined | null };
/** Vráti hotové SVG z figure.vec; panely sú buď figure sám, alebo jeho deti s data-items. */
export function vecSvg(fig: Attr, kids: Attr[], where: string): string {
  const sources = kids.length ? kids : [fig];
  const panels = sources.map((el) => {
    const get = (k: string) => el.getAttribute(`data-${k}`) ?? fig.getAttribute(`data-${k}`) ?? undefined;
    const p = (get("dim") === "3" ? panel3 : panel2)(get, where);
    const t = el.getAttribute("data-t");
    return { ...p, title: t ?? "" };
  });
  const titled = panels.some((p) => p.title);
  const gap = 18, head = titled ? 24 : 0;
  const H = Math.max(...panels.map((p) => p.h)) + head;
  let x = 0, body = "";
  for (const p of panels) {
    body += `<g transform="translate(${r1(x)} ${head})">${p.svg}</g>`;
    if (p.title) body += `<text x="${r1(x + p.w / 2)}" y="16" text-anchor="middle" style="font-weight:600">${esc(p.title)}</text>`;
    x += p.w + gap;
  }
  const W = x - gap;
  return `<svg viewBox="0 0 ${r1(W)} ${r1(H)}"${W > 560 ? ' class="wide"' : ""} style="max-width:${Math.round(W * 1.15)}px" aria-hidden="true">${body}</svg>`;
}
