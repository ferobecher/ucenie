"use client";

import { useEffect, useSyncExternalStore } from "react";
import * as idb from "./idb";
import type { Access, Note } from "./idb";

/** Zoznam poznámok bez obsahu strán. Obsah si načíta až otvorený editor. */
export type NoteInfo = Note & { pages: number; editedAt: number; editor: string | null };
export type Index = { notes: NoteInfo[]; access: Access[] };

let index: Index | null = null, loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("ucenie-poznamky");

async function read() {
  const [notes, pages, access] = await Promise.all([idb.all("notes"), idb.all("pages"), idb.all("access")]);
  const of = Map.groupBy ? Map.groupBy(pages, (p) => p.note) : pages.reduce((m, p) => m.set(p.note, [...(m.get(p.note) ?? []), p]), new Map<string, idb.Page[]>());
  index = {
    access,
    notes: notes.map((n) => {
      const last = (of.get(n.id) ?? []).reduce<idb.Page | null>((a, p) => (!a || p.editedAt > a.editedAt ? p : a), null);
      return { ...n, pages: of.get(n.id)?.length ?? 0, editedAt: last?.editedAt ?? 0, editor: last?.editor ?? null };
    }).sort((a, b) => b.editedAt - a.editedAt),
  };
  listeners.forEach((l) => l());
}

/** Zavolaj po každej zmene v IndexedDB, obnoví aj ostatné otvorené karty. */
export async function changed() {
  await read();
  channel?.postMessage("");
}
if (channel) channel.onmessage = () => void read().catch(() => {});

const load = () => (loading ??= read().catch(() => { index = { notes: [], access: [] }; listeners.forEach((l) => l()); }));

/** null, kým sa poznámky načítavajú z prehliadača. */
export function useNotes(): Index | null {
  useEffect(() => { void load(); }, []);
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => index, () => null);
}

export const isMine = (n: Note, me?: string) => n.owner === null || n.owner === me;
/** Prístupy, ktoré platia na tieto poznámky: priamo na ne alebo na celý predmet. */
export const accessOf = (x: Index, n: Note) => x.access.filter((a) => a.owner === n.owner && (a.note === n.id || a.subject === n.subject));
export const canWrite = (x: Index, n: Note, me?: string) => isMine(n, me) || accessOf(x, n).some((a) => a.member === me && a.can_write);

const newPage = (note: string, position: number, me?: string): idb.Page => ({
  id: crypto.randomUUID(), note, position, data: "", rev: 0, latest: 0, dirty: true, editor: me ?? null, editedAt: Date.now(),
});

/** Založí poznámky s jednou prázdnou stranou, alebo vráti tie, čo už sú. */
export async function createNote(subject: string, chapter: string, me?: string): Promise<Note> {
  const old = (await idb.all("notes")).find((n) => isMine(n, me) && n.subject === subject && n.chapter === chapter);
  if (old) return old;
  const note: Note = { id: crypto.randomUUID(), owner: me ?? null, subject, chapter, synced: false };
  await idb.put("notes", note);
  await idb.put("pages", newPage(note.id, 1, me));
  await changed();
  return note;
}

export const sortPages = (list: idb.Page[]) => list.sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
export const pagesOf = async (note: string) => sortPages(await idb.ofNote("pages", note));

export async function addPage(note: string, me?: string) {
  const list = await pagesOf(note), page = newPage(note, (list[list.length - 1]?.position ?? 0) + 1, me);
  await idb.put("pages", page);
  await changed();
  return page;
}

export async function savePage(id: string, data: string, me?: string) {
  await idb.patchPage(id, (p) => (p.data === data ? null : { ...p, data, dirty: true, editedAt: Date.now(), editor: me ?? null }));
  await changed();
}

export async function dropNote(id: string) {
  const [pages, images] = await Promise.all([idb.ofNote("pages", id), idb.ofNote("images", id)]);
  await idb.del("pages", ...pages.map((p) => p.id));
  await idb.del("images", ...images.map((i) => i.id));
  await idb.del("notes", id);
}

export async function clearNotes() {
  try { await idb.clear(); await changed(); } catch { /* prehliadač úložisko nepovolil, nie je čo mazať */ }
}
