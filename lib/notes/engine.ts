import { type Box, boxOf, clampX, clampY, type Colors, drawAll, drawItem, drawMarker, hit, lassoed, penPath, transform, union } from "./draw";
import { H, isStroke, type Item, type Stroke, type Text, W } from "./model";

export type Tool = "pen" | "marker" | "eraser" | "lasso" | "text";
type Callbacks = {
  /** Strana sa zmenila a treba ju uložiť. */
  change: (items: Item[]) => void;
  history: (undo: boolean, redo: boolean) => void;
  select: (box: Box | null) => void;
  editText: (item: Text | null, x: number, y: number) => void;
  image: (id: string) => Promise<ImageBitmap | null>;
  /** Niekto prvýkrát použil pero, prsty odteraz len posúvajú. */
  pen: () => void;
};

const WIDTH = { pen: 3.4, marker: 26 }, ERASER = 9, MAX_PIXELS = 2400, UNDO = 100;
const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;

type Drag =
  | { kind: "draw"; stroke: Stroke; drawn: number }
  | { kind: "erase"; before: Item[]; x: number; y: number }
  | { kind: "lasso"; poly: number[] }
  | { kind: "move"; x: number; y: number; dx: number; dy: number }
  | { kind: "scale"; box: Box; ox: number; oy: number; d: number; k: number }
  | { kind: "pan"; x: number; y: number };

/**
 * Plátno poznámok bez Reactu: pri písaní sa nič v stránke neprekresľuje.
 * Dolné plátno má hotové prvky, horné len to, čo sa práve píše alebo posúva.
 */
export class Engine {
  items: Item[] = [];
  tool: Tool = "pen";
  color = 0;
  readOnly = false;
  fingers = true;
  editing: Text | null = null;

  private selected: Item[] = [];
  private past: Item[][] = [];
  private future: Item[][] = [];
  private drag: Drag | null = null;
  private pointer = -1;
  private touches = new Map<number, { x: number; y: number }>();
  private lastPen = 0;
  private hovering = false;
  private rect = { left: 0, top: 0 };
  private css = 1; // koľko pixelov obrazovky je jedna jednotka strany
  private px = 1; // koľko pixelov plátna je jedna jednotka strany
  private frame = 0;
  private dirtyBase = false;
  private bitmaps = new Map<string, ImageBitmap | null>();
  private g: CanvasRenderingContext2D;
  private l: CanvasRenderingContext2D;
  private off = new AbortController();

  constructor(private scroll: HTMLElement, private base: HTMLCanvasElement, private live: HTMLCanvasElement, private colors: Colors, private cb: Callbacks) {
    this.g = base.getContext("2d")!;
    this.l = live.getContext("2d", { desynchronized: true })!;
    const o = { signal: this.off.signal };
    live.addEventListener("pointerdown", this.down, o);
    live.addEventListener("pointermove", this.move, o);
    live.addEventListener("pointerup", this.up, o);
    live.addEventListener("pointercancel", this.cancel, o);
    live.addEventListener("contextmenu", (e) => e.preventDefault(), o);
    // Pero sa vznáša nad plátnom skôr, než sa ho dotkne. Vtedy sa vypne posúvanie, aby písalo.
    live.addEventListener("pointerover", (e) => { if (e.pointerType === "pen") this.hover(true); }, o);
    live.addEventListener("pointerout", (e) => { if (e.pointerType === "pen" && !this.drag) this.hover(false); }, o);
    // Safari a Android: dotyk pera nesmie posunúť stránku, dlaň popri pere tiež nie.
    const stop = (e: TouchEvent) => {
      const pen = [...e.changedTouches].some((t) => (t as Touch & { touchType?: string }).touchType === "stylus");
      if (pen || this.drag || performance.now() - this.lastPen < 500) e.preventDefault();
    };
    live.addEventListener("touchstart", stop, { ...o, passive: false });
    live.addEventListener("touchmove", stop, { ...o, passive: false });
  }

  destroy() {
    this.off.abort();
    cancelAnimationFrame(this.frame);
    for (const b of this.bitmaps.values()) b?.close();
    this.bitmaps.clear();
    this.base.width = this.live.width = this.base.height = this.live.height = 0; // Safari inak pamäť plátna hneď neuvoľní
  }

  private hover(on: boolean) { this.hovering = on; this.touchAction(); }
  touchAction() { this.live.style.touchAction = this.hovering || (this.fingers && !this.readOnly) ? "none" : "pan-x pan-y pinch-zoom"; }

  resize(width: number) {
    const ratio = Math.min(devicePixelRatio || 1, MAX_PIXELS / width);
    this.css = width / W;
    this.px = this.css * ratio;
    for (const c of [this.base, this.live]) { c.width = Math.round(width * ratio); c.height = Math.round(this.px * H); }
    this.redraw();
  }

  load(items: Item[]) {
    this.items = items;
    this.past = []; this.future = [];
    this.drag = null;
    this.deselect();
    this.history();
    this.redraw();
  }

  setColors(c: Colors) { this.colors = c; this.redraw(); }

  // ---------------------------------------------------------------- zmeny

  private history() { this.cb.history(this.past.length > 0, this.future.length > 0); }

  /** before: stav pred zmenou, ak sa items menili už priebežne (guma) */
  private commit(items: Item[], before = this.items) {
    this.past.push(before);
    if (this.past.length > UNDO) this.past.shift();
    this.future = [];
    this.items = items;
    this.history();
    this.cb.change(items);
  }
  private step(from: Item[][], to: Item[][]) {
    const next = from.pop();
    if (!next || this.drag) return;
    to.push(this.items);
    this.items = next;
    this.deselect();
    this.history();
    this.redraw();
    this.cb.change(next);
  }
  undo() { this.step(this.past, this.future); }
  redo() { this.step(this.future, this.past); }

  private replace(next: Map<Item, Item | null>) {
    this.commit(this.items.flatMap((i) => { const n = next.get(i); return n === undefined ? [i] : n ? [n] : []; }));
    this.selected = this.selected.flatMap((i) => { const n = next.get(i); return n === undefined ? [i] : n ? [n] : []; });
    this.tellSelection();
    this.redraw();
  }
  remove() { if (this.selected.length) this.replace(new Map(this.selected.map((i) => [i, null]))); }
  recolor(c: number) {
    this.color = c;
    const list = this.selected.filter((i) => i.t !== "image");
    if (list.length) this.replace(new Map(list.map((i) => [i, { ...i, c } as Item])));
  }
  putText(old: Text | null, next: Text | null) {
    this.editing = null;
    if (old) this.replace(new Map([[old, next]]));
    else if (next) { this.commit([...this.items, next]); this.redraw(); }
    else this.redraw();
  }
  /** Obrázok sa vloží doprostred toho, čo je práve vidieť, a ostane vybraný. */
  putImage(id: string, bmp: ImageBitmap) {
    this.bitmaps.set(id, bmp);
    const v = this.view(), k = Math.min(1, (v.w * 0.7) / bmp.width, (v.h * 0.7) / bmp.height), w = bmp.width * k, h = bmp.height * k;
    const item: Item = { t: "image", id, x: clampX(Math.min(W - w, v.x + (v.w - w) / 2)), y: clampY(Math.min(H - h, v.y + (v.h - h) / 2)), w, h };
    this.commit([...this.items, item]);
    this.selected = [item];
    this.tellSelection();
    this.redraw();
  }
  private view(): Box {
    const s = this.scroll.getBoundingClientRect(), c = this.live.getBoundingClientRect();
    const x = Math.max(0, s.left - c.left) / this.css, y = Math.max(0, s.top - c.top) / this.css;
    return { x, y, w: Math.min(W - x, s.width / this.css), h: Math.min(H - y, s.height / this.css) };
  }

  deselect() {
    if (!this.selected.length) return;
    this.selected = [];
    this.tellSelection();
    this.paintLive();
  }
  private tellSelection() { this.cb.select(this.selected.length ? union(this.selected) : null); }

  // ---------------------------------------------------------------- kreslenie

  private image = (id: string) => {
    if (!this.bitmaps.has(id)) {
      this.bitmaps.set(id, null);
      void this.cb.image(id).then((b) => {
        if (this.off.signal.aborted) return b?.close();
        if (b) { this.bitmaps.set(id, b); this.redraw(); } else setTimeout(() => this.bitmaps.delete(id), 5000);
      }).catch(() => this.bitmaps.delete(id));
    }
    return this.bitmaps.get(id);
  };

  redraw() { this.dirtyBase = true; this.schedule(); }
  private schedule() { this.frame ||= requestAnimationFrame(this.paint); }
  private paint = () => {
    this.frame = 0;
    if (this.dirtyBase) {
      this.dirtyBase = false;
      const away = this.drag?.kind === "move" || this.drag?.kind === "scale" ? new Set(this.selected) : null;
      this.clear(this.g);
      drawAll(this.g, this.items.filter((i) => i !== this.editing && !away?.has(i)), this.colors, this.image);
    }
    if (this.drag?.kind !== "draw" || this.drag.stroke.t === "marker") this.paintLive();
  };
  private clear(g: CanvasRenderingContext2D) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.setTransform(this.px, 0, 0, this.px, 0, 0);
  }
  private paintLive() {
    const g = this.l, d = this.drag;
    this.clear(g);
    if (d?.kind === "draw") { if (d.stroke.t === "marker") drawMarker(g, d.stroke, this.colors); return; }
    if (d?.kind === "lasso") {
      g.strokeStyle = this.colors.blue; g.lineWidth = 1.6 / this.css; g.setLineDash([6 / this.css, 5 / this.css]);
      g.beginPath();
      for (let i = 0; i < d.poly.length; i += 2) g.lineTo(d.poly[i], d.poly[i + 1]);
      g.stroke(); g.setLineDash([]);
      return;
    }
    if (!this.selected.length) return;
    let b = union(this.selected);
    if (d?.kind === "move" || d?.kind === "scale") {
      const [k, ox, oy, dx, dy] = d.kind === "move" ? [1, 0, 0, d.dx, d.dy] : [d.k, d.ox, d.oy, 0, 0];
      g.save();
      g.translate(ox + dx, oy + dy); g.scale(k, k); g.translate(-ox, -oy);
      drawAll(g, this.selected, this.colors, this.image);
      g.restore();
      b = { x: ox + (b.x - ox) * k + dx, y: oy + (b.y - oy) * k + dy, w: b.w * k, h: b.h * k };
    }
    g.strokeStyle = this.colors.blue; g.lineWidth = 2 / this.css; g.fillStyle = this.colors.bg;
    g.strokeRect(b.x, b.y, b.w, b.h);
    for (const [x, y] of CORNERS) { g.beginPath(); g.arc(b.x + x * b.w, b.y + y * b.h, 6 / this.css, 0, Math.PI * 2); g.fill(); g.stroke(); }
  }

  // ---------------------------------------------------------------- pero, myš a prsty

  private pos(e: PointerEvent) { return { x: (e.clientX - this.rect.left) / this.css, y: (e.clientY - this.rect.top) / this.css }; }

  private down = (e: PointerEvent) => {
    if (e.pointerType === "pen") { this.lastPen = performance.now(); this.cb.pen(); }
    if (e.pointerType === "touch") {
      if (performance.now() - this.lastPen < 500) return; // dlaň
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!this.fingers && !this.readOnly) return; // posúva prehliadač
      if (this.touches.size === 2 && this.fingers && !this.readOnly) { // druhý prst: nie je to písanie, ale posúvanie
        if (this.drag && this.drag.kind !== "pan") this.abort();
        this.drag = { kind: "pan", ...this.center() };
        return;
      }
    }
    if (this.readOnly || this.drag || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    const r = this.live.getBoundingClientRect();
    this.rect = { left: r.left, top: r.top };
    this.pointer = e.pointerId;
    this.live.setPointerCapture(e.pointerId);
    const p = this.pos(e), tool: Tool = e.pointerType === "pen" && (e.button === 5 || e.buttons & 32) ? "eraser" : this.tool; // guma na konci pera

    if (tool === "text") {
      this.pointer = -1;
      this.live.releasePointerCapture(e.pointerId);
      const old = [...this.items].reverse().find((i): i is Text => i.t === "text" && hit(i, p.x, p.y, 6));
      this.editing = old ?? null;
      if (old) this.redraw();
      this.cb.editText(old ?? null, old ? old.x : p.x, old ? old.y : p.y);
      return;
    }
    if (tool === "lasso") {
      if (this.selected.length) {
        const b = union(this.selected), near = 20 / this.css;
        const corner = CORNERS.find(([x, y]) => Math.hypot(p.x - b.x - x * b.w, p.y - b.y - y * b.h) < near);
        if (corner) {
          const ox = b.x + (1 - corner[0]) * b.w, oy = b.y + (1 - corner[1]) * b.h;
          this.drag = { kind: "scale", box: b, ox, oy, d: Math.hypot(p.x - ox, p.y - oy), k: 1 };
          return this.redraw();
        }
        if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { this.drag = { kind: "move", ...p, dx: 0, dy: 0 }; return this.redraw(); }
        this.deselect();
      }
      this.drag = { kind: "lasso", poly: [p.x, p.y] };
      return;
    }
    this.deselect();
    if (tool === "eraser") {
      this.drag = { kind: "erase", before: this.items, ...p };
      this.erase(p.x, p.y);
      return;
    }
    this.drag = { kind: "draw", stroke: { t: tool, c: this.color, w: WIDTH[tool], pts: [p.x, p.y, this.pressure(e, tool)] }, drawn: 0 };
    this.clear(this.l);
    this.inkNow();
  };

  private pressure(e: PointerEvent, tool: "pen" | "marker") {
    if (tool === "marker" || e.pointerType !== "pen" || !e.pressure) return 0.5;
    const d = this.drag?.kind === "draw" ? this.drag.stroke.pts : null;
    return d ? d[d.length - 1] * 0.5 + e.pressure * 0.5 : e.pressure;
  }

  private move = (e: PointerEvent) => {
    if (e.pointerType === "pen") this.lastPen = performance.now();
    if (this.touches.has(e.pointerId)) this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const d = this.drag;
    if (!d) return;
    if (d.kind === "pan") {
      if (!this.touches.size) return;
      const c = this.center();
      this.scroll.scrollBy(d.x - c.x, d.y - c.y);
      d.x = c.x; d.y = c.y;
      return;
    }
    if (e.pointerId !== this.pointer) return;
    const p = this.pos(e);
    if (d.kind === "draw") {
      const list = e.getCoalescedEvents?.() ?? [], pts = d.stroke.pts;
      for (const c of list.length ? list : [e]) {
        const q = this.pos(c);
        if (Math.hypot(q.x - pts[pts.length - 3], q.y - pts[pts.length - 2]) < 0.7) continue;
        pts.push(clampX(q.x), clampY(q.y), this.pressure(c, d.stroke.t));
      }
      if (d.stroke.t === "pen") this.inkNow(); else this.schedule();
      return;
    }
    if (d.kind === "erase") this.erase(p.x, p.y);
    else if (d.kind === "lasso") d.poly.push(p.x, p.y);
    else if (d.kind === "move") { d.dx = p.x - d.x; d.dy = p.y - d.y; }
    else d.k = Math.max(0.1, Math.min(8, Math.hypot(p.x - d.ox, p.y - d.oy) / d.d));
    this.schedule();
  };

  /** Dokreslí len nový kúsok ťahu, hneď v udalosti, nie až v ďalšom snímku. */
  private inkNow() {
    const d = this.drag;
    if (d?.kind !== "draw" || d.stroke.t !== "pen") return this.schedule();
    this.l.fillStyle = this.colors.ink[d.stroke.c];
    this.l.fill(penPath(d.stroke, d.drawn, false));
    d.drawn = Math.max(d.stroke.pts.length / 3 - 1, d.drawn);
  }

  private erase(x: number, y: number) {
    const d = this.drag;
    if (d?.kind !== "erase") return;
    const steps = Math.max(1, Math.ceil(Math.hypot(x - d.x, y - d.y) / ERASER));
    let list = this.items;
    for (let i = 1; i <= steps; i++) {
      const px = d.x + ((x - d.x) * i) / steps, py = d.y + ((y - d.y) * i) / steps;
      list = list.filter((it) => !isStroke(it) || !hit(it, px, py, ERASER));
    }
    d.x = x; d.y = y;
    if (list.length !== this.items.length) { this.items = list; this.redraw(); }
  }

  private up = (e: PointerEvent) => {
    this.touches.delete(e.pointerId);
    const d = this.drag;
    if (d?.kind === "pan") { if (!this.touches.size) this.drag = null; else Object.assign(d, this.center()); return; }
    if (!d || e.pointerId !== this.pointer) return;
    this.drag = null;
    this.pointer = -1;
    if (e.pointerType === "pen") this.lastPen = performance.now();
    if (d.kind === "draw") {
      this.commit([...this.items, d.stroke]);
      if (d.stroke.t === "pen" && !this.dirtyBase) { drawItem(this.g, d.stroke, this.colors, this.image); this.clear(this.l); } else this.redraw();
    } else if (d.kind === "erase") {
      if (d.before !== this.items) this.commit(this.items, d.before);
    } else if (d.kind === "lasso") {
      const [x, y] = d.poly, size = Math.max(...d.poly.map((v, i) => Math.abs(v - (i % 2 ? y : x))));
      const tap = size * this.css < 8; // ťuknutie vyberie to, čo je pod ním
      const found = tap ? [...this.items].reverse().find((i) => hit(i, x, y, 8 / this.css)) : undefined;
      this.selected = tap ? (found ? [found] : []) : this.items.filter((i) => lassoed(i, d.poly));
      this.tellSelection();
      this.paintLive();
    } else if (d.kind === "move") {
      if (d.dx || d.dy) this.replace(new Map(this.selected.map((i) => [i, transform(i, 1, 0, 0, d.dx, d.dy)]))); else this.redraw();
    } else this.replace(new Map(this.selected.map((i) => [i, transform(i, d.k, d.ox, d.oy, 0, 0)])));
  };

  private cancel = (e: PointerEvent) => {
    this.touches.delete(e.pointerId);
    if (this.drag?.kind === "pan" ? !this.touches.size : e.pointerId === this.pointer) this.abort();
  };
  private abort() {
    if (this.drag?.kind === "erase") this.items = this.drag.before;
    this.drag = null;
    this.pointer = -1;
    this.redraw();
  }
  private center() {
    const t = [...this.touches.values()];
    return { x: t.reduce((a, p) => a + p.x, 0) / t.length, y: t.reduce((a, p) => a + p.y, 0) / t.length };
  }

  get busy() { return !!this.drag; }
  get scale() { return this.css; }
  boxOf = boxOf;
}
