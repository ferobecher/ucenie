"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { personName, useAccount } from "@/lib/account";
import { deleteNote, deletePage, fetchPage, findMine, imageBlob, pollNote, pushOpen, watchConflicts } from "@/lib/notes/cloud";
import { type Box, FONT, LINE, setFamily } from "@/lib/notes/draw";
import { Engine, type Tool } from "@/lib/notes/engine";
import * as idb from "@/lib/notes/idb";
import { decode, encode, type Item, type Text, W } from "@/lib/notes/model";
import { accessOf, addPage, canWrite, createNote, isMine, pagesOf, savePage, useNotes } from "@/lib/notes/store";
import { Avatars } from "../Avatar";
import { I, type IconName } from "../icons";
import { useT } from "../LangProvider";
import { Share } from "./Share";

const TOOLS: Tool[] = ["pen", "marker", "eraser", "lasso", "text"];
const ZOOMS = [1, 1.5, 2, 3];
const PEN_KEY = "ucenie-pero";
const penSeen = () => { try { return localStorage.getItem(PEN_KEY) === "1"; } catch { return false; } };

/** Farby z premenných v globals.css. Prehliadač ich prepočíta podľa svetlého alebo tmavého režimu. */
function readColors(el: HTMLElement) {
  const probe = document.createElement("i");
  el.append(probe);
  const c = (name: string) => { probe.style.color = `var(--${name})`; return getComputedStyle(probe).color; };
  const out = { ink: ["ink", "blue", "red", "green"].map(c), marker: ["marker", "blue", "red", "green"].map(c), blue: c("blue"), bg: c("bg") };
  probe.remove();
  return out;
}

/** Zmenší obrázok na najviac 1600 bodov a uloží ho úsporne. */
async function shrink(file: Blob) {
  const src = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(src.width, src.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(src.width * k)); c.height = Math.max(1, Math.round(src.height * k));
  const to = (type: string) => new Promise<Blob | null>((r) => c.toBlob(r, type, 0.85));
  const g = c.getContext("2d")!;
  g.drawImage(src, 0, 0, c.width, c.height);
  let blob = await to("image/webp");
  if (blob?.type !== "image/webp") { // Safari webp nevie, jpeg nemá priehľadnosť
    g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    blob = await to("image/jpeg");
  }
  src.close();
  if (!blob) throw new Error("obrázok sa nepodarilo uložiť");
  return { blob, bmp: await createImageBitmap(blob) };
}

type Props = { subject: string; chapter: string; label: string; /** null: poznámky ešte nie sú, vzniknú prvým ťahom */ noteId: string | null; onClose: () => void };

export default function NotesEditor({ subject, chapter, label, noteId, onClose }: Props) {
  const { t: all } = useT(), t = all.notes;
  const account = useAccount(), me = account?.id, index = useNotes();
  const [id, setId] = useState(noteId);
  const [pages, setPages] = useState<idb.Page[]>([]);
  const [pageId, setPageId] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">(noteId ? "loading" : "ready");
  const [saving, setSaving] = useState(false);
  const [offline, setOffline] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<Map<string, string | null>>(new Map());
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(0);
  const [fingers, setFingers] = useState(() => !penSeen());
  const [zoom, setZoom] = useState(1);
  const [steps, setSteps] = useState({ undo: false, redo: false });
  const [selection, setSelection] = useState<Box | null>(null);
  const [text, setText] = useState<{ old: Text | null; x: number; y: number; value: string } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [scale, setScale] = useState(0.76);

  const scroll = useRef<HTMLDivElement>(null), base = useRef<HTMLCanvasElement>(null), live = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null), file = useRef<HTMLInputElement>(null), area = useRef<HTMLTextAreaElement>(null);
  const engine = useRef<Engine | null>(null);
  /** Čo treba vedieť mimo vykresľovania: na ktorú stranu sa píše a čo ešte nie je uložené. */
  const now = useRef({ note: noteId, page: null as string | null, shown: null as string | null, pending: null as Item[] | null, creating: null as Promise<string> | null, me, first: 0 });
  now.current.me = me;
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined), pushTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const note = index?.notes.find((n) => n.id === id);
  const mine = !note || isMine(note, me), writable = !note || (!!index && canWrite(index, note, me));
  const writer = pageId ? busy.get(pageId) : undefined, locked = pageId !== null && busy.has(pageId);
  const readOnly = !writable || locked;
  const people = note && index && me ? accessOf(index, note).filter((a) => a.member !== me).map((a) => personName(account, a.member)).filter(Boolean) : [];
  const shared = !!note && (!mine || people.length > 0);

  /** Poznámky vzniknú, až keď je čo uložiť. */
  const ensure = useCallback((): Promise<string> => {
    if (now.current.note) return Promise.resolve(now.current.note);
    return (now.current.creating ??= (async () => {
      const n = await createNote(subject, chapter, now.current.me), [p] = await pagesOf(n.id);
      Object.assign(now.current, { note: n.id, page: p.id, shown: p.data });
      setId(n.id); setPageId(p.id);
      return n.id;
    })().finally(() => { now.current.creating = null; }));
  }, [subject, chapter]);

  const push = useCallback(async () => {
    clearTimeout(pushTimer.current);
    now.current.first = 0;
    if (!now.current.me || !now.current.note) return;
    try { await pushOpen(now.current.note); setOffline(false); } catch { setOffline(true); }
  }, []);

  const flush = useCallback(async () => {
    clearTimeout(saveTimer.current);
    const items = now.current.pending;
    if (!items) return;
    await ensure();
    const page = now.current.page!, data = await encode(items);
    if (now.current.page === page) now.current.shown = data;
    await savePage(page, data, now.current.me);
    if (now.current.pending === items) { now.current.pending = null; setSaving(false); }
    // do účtu chvíľu po dopísaní, pri dlhom písaní aspoň každých päť sekúnd
    now.current.first ||= Date.now();
    clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(push, Math.max(0, Math.min(1500, now.current.first + 5000 - Date.now())));
  }, [ensure, push]);
  const safeFlush = useCallback(() => flush().catch(() => setMessage(t.saveFailed)), [flush, t]);

  const show = useCallback(async (pid: string) => {
    let p: idb.Page | undefined;
    try { p = await fetchPage(pid); } catch { p = await idb.get("pages", pid); setOffline(true); }
    if (now.current.page !== pid || now.current.pending) return;
    if (!p || p.data === null) return setState("missing");
    if (p.data !== now.current.shown) {
      const items = await decode(p.data);
      if (now.current.page !== pid || now.current.pending) return;
      now.current.shown = p.data;
      engine.current?.load(items);
    }
    setState("ready");
  }, []);

  // ---------------------------------------------------------------- plátno

  // Skôr než sa zmeria veľkosť nižšie, inak by plátno ostalo v predvolenej veľkosti.
  useLayoutEffect(() => {
    const el = root.current!;
    setFamily(getComputedStyle(el).fontFamily);
    const e = new Engine(scroll.current!, base.current!, live.current!, readColors(el), {
      change: (items) => {
        now.current.pending = items;
        setSaving(true);
        clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(safeFlush, 400);
      },
      history: (undo, redo) => setSteps({ undo, redo }),
      select: setSelection,
      editText: (old, x, y) => setText({ old, x, y, value: old?.value ?? "" }),
      image: async (img) => { const b = now.current.note && (await imageBlob(now.current.note, img)); return b ? createImageBitmap(b) : null; },
      pen: () => { if (!penSeen()) { try { localStorage.setItem(PEN_KEY, "1"); } catch { /* spýta sa znova nabudúce */ } setFingers(false); } },
    });
    engine.current = e;
    const recolor = () => e.setColors(readColors(el));
    const dark = matchMedia("(prefers-color-scheme: dark)"), theme = new MutationObserver(recolor);
    dark.addEventListener("change", recolor);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const hide = () => { if (document.visibilityState === "hidden") void safeFlush(); };
    document.addEventListener("visibilitychange", hide);
    document.fonts?.ready.then(() => e.redraw());
    return () => {
      dark.removeEventListener("change", recolor);
      theme.disconnect();
      document.removeEventListener("visibilitychange", hide);
      void flush().then(push).catch(() => {});
      e.destroy();
      engine.current = null;
      now.current.shown = null;
    };
  }, [flush, push, safeFlush]);

  useLayoutEffect(() => {
    const s = scroll.current!;
    const fit = () => {
      const width = Math.min(W, s.clientWidth) * zoom;
      engine.current?.resize(width);
      setScale(width / W);
    };
    const o = new ResizeObserver(fit);
    o.observe(s);
    return () => o.disconnect();
  }, [zoom]);

  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    e.tool = tool; e.color = color; e.readOnly = readOnly; e.fingers = fingers;
    e.touchAction();
  });
  useEffect(() => { if (tool !== "lasso" || readOnly) engine.current?.deselect(); }, [tool, readOnly]);

  // ---------------------------------------------------------------- strany

  useEffect(() => {
    if (!index || !id) return;
    let on = true;
    void (async () => {
      let nid = id;
      if (!index.notes.some((n) => n.id === nid)) { // zlúčené s poznámkami z iného zariadenia, alebo zmazané inde
        const other = await findMine(subject, chapter);
        if (!on) return;
        if (!other) return now.current.pending ? undefined : onClose();
        nid = other.id;
        now.current.note = nid;
        setId(nid);
      }
      const list = await pagesOf(nid);
      if (!on) return;
      setPages(list);
      const keep = list.find((p) => p.id === now.current.page) ?? list[0];
      if (!keep) return;
      if (keep.id !== now.current.page) { now.current.page = keep.id; now.current.shown = null; setPageId(keep.id); }
      if (!engine.current?.busy) await show(keep.id);
    })();
    return () => { on = false; };
  }, [index, id, subject, chapter, show, onClose]);

  const open = async (pid: string) => {
    await safeFlush();
    now.current.page = pid; now.current.shown = null;
    setPageId(pid); setState("loading"); setMessage("");
    scroll.current?.scrollTo(0, 0);
    await show(pid);
  };

  useEffect(() => watchConflicts((c) => {
    if (c.page !== now.current.page) return;
    now.current.page = c.copy;
    setPageId(c.copy);
    setMessage(t.conflict);
  }), [t]);

  // Zdieľané poznámky: každých osem sekúnd sa pozrie, či niekto iný niečo nedopísal.
  useEffect(() => {
    if (!me || !id || !shared || !note?.synced) { setBusy(new Map()); return; }
    const look = async () => {
      if (document.visibilityState !== "visible") return;
      try { setBusy(await pollNote(id)); setOffline(false); } catch { setOffline(true); setBusy(new Map()); }
    };
    void look();
    const timer = setInterval(look, 8000);
    return () => clearInterval(timer);
  }, [me, id, shared, note?.synced]);

  const add = async () => {
    await safeFlush();
    await open((await addPage(await ensure(), me)).id);
    void push();
  };
  const remove = async () => {
    if (!note || !pageId) return onClose();
    const last = pages.length < 2;
    if (!confirm(last ? t.confirmNote : t.confirmPage)) return;
    clearTimeout(saveTimer.current); clearTimeout(pushTimer.current);
    now.current.pending = null;
    try {
      if (last) { await deleteNote(note); onClose(); }
      else { await deletePage(pages.find((p) => p.id === pageId)!); await open(pages.find((p) => p.id !== pageId)!.id); }
    } catch { setMessage(t.needOnline); }
  };

  // ---------------------------------------------------------------- obrázky a text

  const insert = useCallback(async (blob?: Blob | null) => {
    if (!blob) return;
    try {
      const { blob: small, bmp } = await shrink(blob), nid = await ensure(), img = crypto.randomUUID();
      await idb.put("images", { id: img, note: nid, blob: small, synced: false });
      setTool("lasso");
      engine.current?.putImage(img, bmp);
    } catch { setMessage(t.badImage); }
  }, [ensure, t]);

  const finishText = () => {
    if (!text) return;
    const value = text.value.trimEnd(), x = Math.min(text.x, W - 120);
    const next: Text | null = value ? { ...(text.old ?? { t: "text", c: color, x, y: text.y, w: Math.min(520, W - x - 20), size: FONT }), value } : null;
    setText(null);
    if (text.old && next?.value === text.old.value) { engine.current!.editing = null; engine.current!.redraw(); } else engine.current?.putText(text.old, next);
  };
  useLayoutEffect(() => {
    const a = area.current;
    if (!a) return;
    a.style.height = "0"; a.style.height = `${a.scrollHeight}px`;
  }, [text, scale]);
  useEffect(() => { if (text) requestAnimationFrame(() => area.current?.focus()); }, [text?.x, text?.y]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const typing = (e: Event) => (e.target as HTMLElement).closest?.("input, textarea, select, dialog");
    const key = (e: KeyboardEvent) => {
      if (typing(e) || readOnly) return;
      const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && (k === "y" || (k === "z" && e.shiftKey))) engine.current?.redo();
      else if (ctrl && k === "z") engine.current?.undo();
      else if (k === "delete" || k === "backspace") engine.current?.remove();
      else if (k === "escape") engine.current?.deselect();
      else return;
      e.preventDefault();
    };
    const paste = (e: ClipboardEvent) => {
      if (typing(e) || readOnly) return;
      const img = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (img) { e.preventDefault(); void insert(img); }
    };
    window.addEventListener("keydown", key);
    window.addEventListener("paste", paste);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("paste", paste); };
  }, [insert, readOnly]);

  const pageDirty = pages.find((p) => p.id === pageId)?.dirty;
  const status = !id && !saving ? t.draft : saving ? t.saving : !me ? t.savedHere : !pageDirty ? t.saved : offline ? t.savedOffline : t.saving;
  const btn = (k: IconName, name: string, on: boolean | undefined, click: () => void, off = false) => (
    <button key={k} type="button" className="tool" aria-label={name} title={name} aria-pressed={on} disabled={off} onClick={click}><I k={k} /></button>
  );

  return (
    <div ref={root} className="np" role="region" aria-label={label}>
      <header className="np-head">
        <p><b>{label}</b><span className={saving || offline ? "mut" : "np-ok"} role="status">{!mine && note ? t.by(personName(account, note.owner)) : status}</span></p>
        {people.length > 0 && <Avatars names={people} />}
        {me && mine && <button type="button" className="btn ghost small" onClick={async () => { await safeFlush(); await ensure(); setSharing(true); }}><I k="share" /><span>{t.share}</span></button>}
        <button type="button" className="btn ghost small" onClick={onClose}><I k="fold" /><span>{t.fold}</span></button>
      </header>

      {writable && (
        <div className="np-tools" role="toolbar" aria-label={t.tools}>
          {TOOLS.map((k) => btn(k, t.tool[k], tool === k, () => setTool(k), locked))}
          {btn("image", t.tool.image, undefined, () => file.current?.click(), locked)}
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void insert(e.target.files?.[0]); e.target.value = ""; }} />
          <span className="np-sep" />
          {t.colors.map((name, i) => (
            <button key={i} type="button" className={`swatch s${i} ${tool === "marker" ? "marker" : ""}`} aria-label={name[tool === "marker" ? 1 : 0]} title={name[tool === "marker" ? 1 : 0]} aria-pressed={color === i} disabled={locked} onClick={() => { setColor(i); engine.current?.recolor(i); }}><i /></button>
          ))}
          <span className="np-gap" />
          {btn("finger", t.fingers, fingers, () => setFingers(!fingers))}
          {btn("undo", t.undo, undefined, () => engine.current?.undo(), !steps.undo || locked)}
          {btn("redo", t.redo, undefined, () => engine.current?.redo(), !steps.redo || locked)}
        </div>
      )}
      {(message || locked) && (
        <p className="np-msg" role="alert">{locked ? t.busy(personName(account, writer)) : message}{!locked && <button type="button" className="plain" aria-label={all.close} onClick={() => setMessage("")}><I k="x" /></button>}</p>
      )}

      <div ref={scroll} className="np-scroll">
        <div className={`np-page tool-${readOnly ? "none" : tool}`} style={{ width: scale * W, height: scale * 1400, backgroundSize: `${scale * 32}px ${scale * 32}px` }}>
          <canvas ref={base} />
          <canvas ref={live} />
          {selection && !readOnly && (
            <button type="button" className="btn ghost small np-del" style={{ left: Math.max(0, selection.x * scale), top: Math.max(0, selection.y * scale - 56) }} onClick={() => engine.current?.remove()}><I k="trash" />{t.removeSelected}</button>
          )}
          {text && (
            <textarea
              ref={area} className={`np-text s${text.old?.c ?? color}`} value={text.value} aria-label={t.tool.text} spellCheck={false}
              onChange={(e) => setText({ ...text, value: e.target.value })} onBlur={finishText} onKeyDown={(e) => e.key === "Escape" && area.current?.blur()}
              style={{ left: Math.min(text.x, W - 120) * scale, top: text.y * scale, width: (text.old?.w ?? Math.min(520, W - Math.min(text.x, W - 120) - 20)) * scale, fontSize: (text.old?.size ?? FONT) * scale, lineHeight: LINE }}
            />
          )}
        </div>
        {state === "loading" && <p className="np-wait mut">{t.loading}</p>}
        {state === "missing" && <div className="np-wait"><p>{t.missing}</p><button type="button" className="btn ghost" onClick={() => pageId && open(pageId)}>{t.again}</button></div>}
      </div>

      <footer className="np-foot">
        <nav aria-label={t.pagesNav}>
          {(pages.length ? pages : [{ id: "" }]).map((p, i) => (
            <button key={p.id} type="button" className="np-num num" aria-label={t.page(i + 1)} aria-current={p.id === (pageId ?? "") ? "page" : undefined} onClick={() => p.id && p.id !== pageId && open(p.id)}>{i + 1}</button>
          ))}
          {writable && <button type="button" className="np-add" aria-label={`${t.add}: ${t.addPage}`} onClick={add}><I k="plus" /><span>{t.addPage}</span></button>}
        </nav>
        {btn("minus", t.zoomOut, undefined, () => setZoom(ZOOMS[ZOOMS.indexOf(zoom) - 1]), zoom === ZOOMS[0])}
        <span className="num">{zoom * 100} %</span>
        {btn("plus", t.zoomIn, undefined, () => setZoom(ZOOMS[ZOOMS.indexOf(zoom) + 1]), zoom === ZOOMS[ZOOMS.length - 1])}
        {mine && note && btn("trash", pages.length < 2 ? t.removeNote : t.removePage, undefined, remove)}
      </footer>
      {sharing && note && <Share note={note} onClose={() => setSharing(false)} />}
    </div>
  );
}
