"use client";

import { useSyncExternalStore } from "react";
import { getAccount, refreshAccount } from "./account";
import { syncNotes } from "./notes/cloud";
import { type Attempt, getState, type State, subscribe, SYNC_KEY, update } from "./store";
import { db, ok } from "./supabase";
import type { CalendarEvent } from "./types";

/**
 * Zosúlaďuje localStorage s účtom. Stránka vždy pracuje s localStorage, takže funguje aj bez internetu.
 * Výsledky sa delia na malé záznamy (kľúč a hodnota), posielajú sa len tie, ktoré sa odvtedy zmenili.
 * Keď sa ten istý záznam zmení na dvoch zariadeniach, platí ten, ktorý sa poslal neskôr.
 */
type Meta = {
  owner: string;
  /** updated_at posledného stiahnutého záznamu */
  cursor: string;
  /** Záznamy tak, ako boli pri poslednom zosúladení. */
  base: Record<string, string>;
  events: Record<string, { mine: boolean; row: string }>;
};
type Json = unknown;

const MAPS = ["answers", "done", "topics", "exams", "points", "activity"] as const;

/** JSON s kľúčmi v stálom poradí, databáza si ich usporiada po svojom. */
const stable = (x: Json): string =>
  JSON.stringify(x, (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

function flatten(s: State) {
  const out: Record<string, string> = {};
  for (const m of MAPS) for (const [k, v] of Object.entries(s[m])) out[`${m}/${k}`] = stable(v);
  for (const a of s.attempts) out[`attempts/${a.id}`] = stable(a);
  if (s.last) out.last = stable(s.last);
  return out;
}

/** Zapíše stiahnuté záznamy do stavu, null záznam zmaže. */
function merge(s: State, rows: [key: string, value: Json][]): Partial<State> {
  const next = { answers: { ...s.answers }, done: { ...s.done }, topics: { ...s.topics }, exams: { ...s.exams }, points: { ...s.points }, activity: { ...s.activity } } as Record<string, Record<string, Json>>;
  const attempts = new Map(s.attempts.map((a) => [a.id, a]));
  let last = s.last;
  for (const [key, value] of rows) {
    const at = key.indexOf("/"), map = key.slice(0, at), k = key.slice(at + 1);
    if (key === "last") last = typeof value === "string" ? value : null;
    else if (map === "attempts") { if (value === null) attempts.delete(k); else attempts.set(k, value as Attempt); }
    else if (next[map]) { if (value === null) delete next[map][k]; else next[map][k] = value; }
  }
  return { ...(next as unknown as State), attempts: [...attempts.values()].sort((a, b) => b.at - a.at), last };
}

function load(owner: string): Meta | null {
  try {
    const m = JSON.parse(localStorage.getItem(SYNC_KEY) ?? "null") as Meta | null;
    return m?.owner === owner && m.base && m.events ? m : null;
  } catch { return null; }
}
const save = (m: Meta) => localStorage.setItem(SYNC_KEY, JSON.stringify(m));

async function syncProgress(me: string, meta: Meta, fresh: boolean) {
  const sb = await db();
  // Pár sekúnd dozadu: zápis z iného zariadenia sa mohol dokončiť neskôr, než začal.
  const since = new Date(Math.max(0, new Date(meta.cursor).getTime() - 15_000)).toISOString();
  const rows: { key: string; value: Json; updated_at: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const part = await ok(sb.from("progress").select("key, value, updated_at").gte("updated_at", since).order("updated_at").order("key").range(from, from + 999));
    rows.push(...part);
    if (part.length < 1000) break;
  }

  const local = flatten(getState()), take: [string, Json][] = [];
  for (const r of rows) {
    const theirs = r.value === null ? undefined : stable(r.value), mine = local[r.key], before = meta.base[r.key];
    if (fresh) {
      // Prvé zosúladenie na tomto zariadení: čo je v účte, platí, čo chýba, sa doplní.
      if (theirs === undefined) continue;
      if (r.key.startsWith("activity/") && Number(mine ?? 0) > Number(theirs)) { meta.base[r.key] = theirs; continue; }
    } else if (mine !== before && mine !== theirs) continue; // tu sa zmenil tiež, pošle sa nižšie
    if (mine !== theirs) take.push([r.key, r.value]);
    if (theirs === undefined) delete meta.base[r.key]; else meta.base[r.key] = theirs;
  }
  if (take.length) update((s) => {
    // medzitým sa mohlo odpovedať na ďalšiu otázku, tú stiahnutá hodnota neprepíše
    const now = flatten(s);
    return merge(s, take.filter(([k]) => now[k] === local[k]));
  });
  if (rows.length) meta.cursor = rows[rows.length - 1].updated_at;

  const now = flatten(getState());
  const push = [...new Set([...Object.keys(now), ...Object.keys(meta.base)])].filter((k) => now[k] !== meta.base[k]);
  for (let i = 0; i < push.length; i += 500) {
    const part = push.slice(i, i + 500);
    await ok(sb.from("progress").upsert(part.map((key) => ({ owner: me, key, value: now[key] === undefined ? null : JSON.parse(now[key]) }))).select("key"));
    for (const k of part) if (now[k] === undefined) delete meta.base[k]; else meta.base[k] = now[k];
  }
}

type Row = { id: string; owner: string; title: string; date: string; end_date: string | null; time: string | null; subject: string | null; note: string | null; shared: boolean };
const toRow = (e: CalendarEvent, me: string): Row => ({
  id: e.id, owner: e.owner ?? me, title: e.title.slice(0, 200), date: e.date, end_date: e.end && e.end > e.date ? e.end : null, time: e.time || null,
  subject: e.subject || null, note: e.note?.slice(0, 2000) || null, shared: !!e.shared,
});
const toEvent = (r: Row): CalendarEvent => ({
  id: r.id, owner: r.owner, title: r.title, date: r.date, shared: r.shared,
  ...(r.end_date && { end: r.end_date }), ...(r.time && { time: r.time }), ...(r.subject && { subject: r.subject }), ...(r.note && { note: r.note }),
});

async function syncEvents(me: string, admin: boolean, meta: Meta) {
  const sb = await db(), before = getState().events;
  for (const e of before) {
    const row = toRow(e, me), text = stable(row);
    if (meta.events[e.id]?.row === text || (row.owner !== me && !admin)) continue;
    // cudziu spoločnú udalosť správca len upraví: keď ju autor medzitým zmazal, nevznikne znova
    const { id, owner, ...rest } = row;
    if (owner === me) await ok(sb.from("events").upsert(row).select("id"));
    else await ok(sb.from("events").update(rest).eq("id", id).select("id"));
    meta.events[e.id] = { mine: owner === me, row: text };
  }
  const gone = Object.entries(meta.events).filter(([id, x]) => x.mine && !before.some((e) => e.id === id)).map(([id]) => id);
  if (gone.length) {
    await ok(sb.from("events").delete().in("id", gone).select("id"));
    for (const id of gone) delete meta.events[id];
  }
  const rows = (await ok(sb.from("events").select("id, owner, title, date, end_date, time, subject, note, shared").order("date", { ascending: false }).limit(1000))) as Row[];
  if (getState().events !== before) { again = true; return; } // medzitým sa niečo pridalo, skúsi sa to znova
  const events = rows.map(toEvent);
  const same = stable([...events].sort((a, b) => a.id.localeCompare(b.id))) === stable([...before].sort((a, b) => a.id.localeCompare(b.id)));
  if (!same) update(() => ({ events }));
  meta.events = Object.fromEntries(rows.map((r) => [r.id, { mine: r.owner === me, row: stable(r) }]));
}

/** Cudziu spoločnú udalosť maže správca hneď, aby sa nezmazala omylom pri obnove zálohy. */
export async function removeEvent(id: string) {
  await ok((await db()).from("events").delete().eq("id", id).select("id"));
}

let again = false, running: Promise<boolean> | null = null;

async function run(): Promise<boolean> {
  const who = getAccount();
  if (!who) return true;
  try {
    await refreshAccount();
    const me = getAccount();
    if (!me || me.id !== who.id) return true;
    const work = async () => {
      const old = load(me.id);
      const meta: Meta = old ?? { owner: me.id, cursor: new Date(0).toISOString(), base: {}, events: {} };
      // Po výpadku uprostred ostane zapísané, čo sa už stihlo. Odhlásenie medzitým záznam zruší.
      const keep = () => { if (getAccount()?.id === me.id) save(meta); };
      try { await syncProgress(me.id, meta, !old); } finally { if (old || Object.keys(meta.base).length) keep(); }
      try { await syncEvents(me.id, me.role === "admin", meta); } finally { keep(); }
      await syncNotes();
    };
    if (navigator.locks) await navigator.locks.request("ucenie-sync", work); else await work();
    setStatus("ok");
    return true;
  } catch (e) {
    if (navigator.onLine) console.warn("Zosúladenie sa nepodarilo", e);
    setStatus("offline");
    return false;
  }
}

/** Zosúladí všetko. Vráti false, ak sa to nepodarilo (napríklad bez internetu). */
export function sync(): Promise<boolean> {
  if (running) { again = true; return running; }
  running = run().finally(() => {
    running = null;
    if (again) { again = false; void sync(); }
  });
  return running;
}

type Status = "wait" | "ok" | "offline";
let status: Status = "wait";
const listeners = new Set<() => void>();
function setStatus(s: Status) {
  if (s === status) return;
  status = s;
  listeners.forEach((l) => l());
}
export const useSyncStatus = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => status, () => "wait" as Status);

/** Spustí sa po prihlásení: hneď, po každej zmene, po návrate na kartu a každé dve minúty. */
export function startSync() {
  let timer: ReturnType<typeof setTimeout> | undefined, seen = getState();
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => { seen = getState(); void sync(); }, 1500); };
  const off = subscribe(() => { if (getState() !== seen) { seen = getState(); if (!running) soon(); else again = true; } });
  const now = () => { if (document.visibilityState === "visible") void sync(); };
  const every = setInterval(now, 120_000);
  document.addEventListener("visibilitychange", now);
  window.addEventListener("online", now);
  void sync();
  return () => {
    clearTimeout(timer); clearInterval(every); off();
    document.removeEventListener("visibilitychange", now);
    window.removeEventListener("online", now);
  };
}
