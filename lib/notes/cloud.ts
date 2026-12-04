"use client";

import { getAccount } from "../account";
import { cloud, db, ok } from "../supabase";
import * as idb from "./idb";
import { changed, dropNote, isMine, pagesOf } from "./store";

/**
 * Poznámky a účet. Píše sa vždy do prehliadača, odtiaľ sa zmenené strany posielajú do účtu.
 * Keď tú istú stranu medzitým zmenil niekto iný, tvoja verzia ostane ako nová strana vedľa nej.
 */
const BUCKET = "note-images";
type Conflict = { page: string; copy: string };
const onConflict = new Set<(c: Conflict) => void>();
export const watchConflicts = (f: (c: Conflict) => void) => { onConflict.add(f); return () => { onConflict.delete(f); }; };

const online = () => { const a = cloud ? getAccount() : null; if (!a) throw new Error("bez účtu"); return a; };

type Remote = { id: string; note: string; position: number; rev: number; editor: string | null; edited_at: string };

/** Poznámky bez účtu alebo založené bez internetu dostanú miesto v účte. */
async function pushNote(n: idb.Note, me: string): Promise<idb.Note | null> {
  const sb = await db();
  const { error } = await sb.from("notes").insert({ id: n.id, subject: n.subject, chapter: n.chapter });
  if (error && error.code !== "23505") throw error;
  const there = (await ok(sb.from("notes").select("id").eq("owner", me).eq("subject", n.subject).eq("chapter", n.chapter)))[0] as { id: string } | undefined;
  if (!there) return null;
  const note = { ...n, id: there.id, owner: me, synced: true };
  if (there.id !== n.id) {
    // K tej istej kapitole už poznámky vznikli na inom zariadení. Strany sa pridajú za ne.
    const pos = (await ok(sb.from("note_pages").select("position").eq("note", there.id).order("position", { ascending: false }).limit(1)))[0]?.position ?? 0;
    await idb.put("pages", ...(await pagesOf(n.id)).filter((p) => p.data).map((p) => ({ ...p, note: there.id, position: pos + p.position })));
    await idb.put("images", ...(await idb.ofNote("images", n.id)).map((i) => ({ ...i, note: there.id })));
    await dropNote(n.id);
  }
  await idb.put("notes", note);
  return note;
}

async function pushImages(note: string) {
  const sb = await db();
  for (const i of (await idb.ofNote("images", note)).filter((x) => !x.synced)) {
    const { error } = await sb.storage.from(BUCKET).upload(`${note}/${i.id}`, i.blob, { contentType: i.blob.type });
    if (error && !/exist|duplicate/i.test(error.message)) throw error;
    await idb.put("images", { ...i, synced: true });
  }
}

async function pushPage(p: idb.Page, me: string) {
  const sb = await db(), sent = p.data ?? "";
  // uložené: ak sa medzitým písalo ďalej, strana ostane označená na ďalšie poslanie
  const done = (rev: number) => idb.patchPage(p.id, (x) => ({ ...x, rev, latest: rev, dirty: x.data !== sent }));
  if (p.rev === 0) {
    const { data, error } = await sb.from("note_pages").insert({ id: p.id, note: p.note, position: p.position, data: sent }).select("rev");
    if (!error) return done(data[0].rev);
    if (error.code !== "23505") throw error;
  } else {
    const hit = await ok(sb.from("note_pages").update({ data: sent }).eq("id", p.id).eq("rev", p.rev).select("rev"));
    if (hit.length) return done(hit[0].rev);
  }
  const theirs = (await ok(sb.from("note_pages").select("data, rev, editor, edited_at").eq("id", p.id)))[0] as { data: string; rev: number; editor: string | null; edited_at: string } | undefined;
  if (theirs?.data === sent) return done(theirs.rev); // prvý pokus prešiel, len odpoveď nedorazila
  const copy = { ...p, id: crypto.randomUUID(), rev: 0, latest: 0, dirty: true, editor: me };
  if (theirs) {
    copy.position = p.position + 0.5;
    await idb.put("pages", { ...p, data: theirs.data, rev: theirs.rev, latest: theirs.rev, dirty: false, editor: theirs.editor, editedAt: Date.parse(theirs.edited_at) }, copy);
  } else {
    // vlastník stranu zmazal, ale ty si na ňu ešte písal
    await idb.del("pages", p.id);
    await idb.put("pages", copy);
  }
  onConflict.forEach((f) => f({ page: p.id, copy: copy.id }));
  await pushPage(copy, me);
}

/** Pošle zmenené strany jedných poznámok. */
async function pushDirty(n: idb.Note, me: string) {
  const note = n.synced ? n : await pushNote(n, me);
  if (!note) return;
  const dirty = (await pagesOf(note.id)).filter((p) => p.dirty && p.data !== null);
  if (!dirty.length) return;
  await pushImages(note.id);
  for (const p of dirty) {
    try { await pushPage(p, me); } catch (e) {
      if ((e as { code?: string }).code !== "42501") throw e;
      // poznámky ti medzitým prestali zdieľať alebo si ich zmazal inde, niet ich kam uložiť
      if (p.rev === 0) await idb.del("pages", p.id); else await idb.patchPage(p.id, (x) => ({ ...x, dirty: false, latest: -1 }));
    }
  }
}

/** Zoznam poznámok, strán a prístupov z účtu. Obsah strán sa sťahuje, až keď ich otvoríš. */
async function pull(me: string) {
  const sb = await db();
  const [notes, access] = await Promise.all([
    ok(sb.from("notes").select("id, owner, subject, chapter")) as Promise<Omit<idb.Note, "synced">[]>,
    ok(sb.from("note_access").select("id, owner, member, note, subject, can_write")) as Promise<idb.Access[]>,
  ]);
  const pages: Remote[] = [];
  for (let from = 0; ; from += 1000) {
    const part = (await ok(sb.from("note_pages").select("id, note, position, rev, editor, edited_at").order("id").range(from, from + 999))) as Remote[];
    pages.push(...part);
    if (part.length < 1000) break;
  }
  if (getAccount()?.id !== me) return;
  const known = new Set(notes.map((n) => n.id));
  for (const n of await idb.all("notes")) if (n.synced && !known.has(n.id)) await dropNote(n.id); // zmazané alebo už nezdieľané
  if (notes.length) await idb.put("notes", ...notes.map((n) => ({ ...n, synced: true })));
  await mergePages(pages, null);
  await idb.setAccessRows(access);
}

/** Doplní čísla verzií. Strany, ktoré na serveri už nie sú, zmaže, ak v nich nie je nič neposlané. */
async function mergePages(remote: Remote[], note: string | null) {
  const local = new Map((note ? await idb.ofNote("pages", note) : await idb.all("pages")).map((p) => [p.id, p]));
  for (const r of remote) {
    const p = local.get(r.id);
    local.delete(r.id);
    const info = { position: r.position, latest: r.rev };
    if (!p) await idb.put("pages", { id: r.id, note: r.note, data: null, rev: r.rev, dirty: false, editor: r.editor, editedAt: Date.parse(r.edited_at), ...info });
    else if (p.latest !== r.rev || p.position !== r.position) await idb.patchPage(r.id, (x) => ({ ...x, ...info, ...(!x.dirty && { editor: r.editor, editedAt: Date.parse(r.edited_at) }) }));
  }
  const gone = [...local.values()].filter((p) => p.rev > 0 && !p.dirty).map((p) => p.id);
  if (gone.length) await idb.del("pages", ...gone);
}

const lock = async <T>(fn: () => Promise<T>): Promise<T> => (navigator.locks ? navigator.locks.request("ucenie-poznamky", fn) as Promise<T> : fn());

/** Všetky poznámky, volá ho lib/sync.ts. */
export const syncNotes = () =>
  lock(async () => {
    const me = online().id;
    for (const n of await idb.all("notes")) {
      if (n.synced || isMine(n, me)) await pushDirty(n, me);
    }
    await pull(me);
    await changed();
  });

/** Len otvorené poznámky, volá sa krátko po dopísaní. */
export const pushOpen = (id: string) =>
  lock(async () => {
    const me = online().id, n = await idb.get("notes", id);
    if (n) await pushDirty(n, me);
    await changed();
  });

/** Či sú poznámky v účte pod iným id (vznikli skôr na inom zariadení). */
export const findMine = async (subject: string, chapter: string) => {
  const me = getAccount()?.id;
  return (await idb.all("notes")).find((n) => isMine(n, me) && n.subject === subject && n.chapter === chapter);
};

/** Pozrie sa, či niekto iný zmenil otvorené poznámky. Vráti, kto práve píše na ktorej strane. */
export const pollNote = (id: string) =>
  lock(async () => {
    online();
    const rows = (await ok((await db()).rpc("note_state", { p_note: id }))) as (Remote & { busy: boolean })[];
    await mergePages(rows.map((r) => ({ ...r, note: id })), id);
    await changed();
    return new Map(rows.filter((r) => r.busy).map((r) => [r.id, r.editor]));
  });

/** Stiahne obsah strany, ak je na serveri novší. Neposlané zmeny neprepíše. */
export async function fetchPage(id: string): Promise<idb.Page | undefined> {
  const p = await idb.get("pages", id);
  if (!p || p.dirty || (p.data !== null && p.rev === p.latest)) return p;
  const r = (await ok((await db()).from("note_pages").select("data, rev").eq("id", id)))[0] as { data: string; rev: number } | undefined;
  if (r) await idb.patchPage(id, (x) => (x.dirty ? null : { ...x, data: r.data, rev: r.rev, latest: r.rev }));
  return idb.get("pages", id);
}

export async function imageBlob(note: string, id: string): Promise<Blob | null> {
  const have = await idb.get("images", id);
  if (have) return have.blob;
  if (!cloud || !getAccount()) return null;
  const { data } = await (await db()).storage.from(BUCKET).download(`${note}/${id}`);
  if (data) await idb.put("images", { id, note, blob: data, synced: true });
  return data;
}

async function removeImages(note: string) {
  const files = (await db()).storage.from(BUCKET);
  for (;;) {
    const { data, error } = await files.list(note, { limit: 100 });
    if (error) throw error;
    if (!data.length) return;
    const gone = await files.remove(data.map((f) => `${note}/${f.name}`));
    if (gone.error) throw gone.error;
    if (!gone.data.length) return;
  }
}

/** Mazanie ide najprv na server, inak by sa strana pri ďalšom zosúladení vrátila. */
export async function deletePage(p: idb.Page) {
  await lock(async () => {
    const now = await idb.get("pages", p.id);
    if (now && now.rev > 0) await ok((await db()).from("note_pages").delete().eq("id", p.id).select("id"));
    await idb.del("pages", p.id);
  });
  await changed();
}

export async function deleteNote(n: idb.Note) {
  await lock(async () => {
    if ((await idb.get("notes", n.id))?.synced) {
      await removeImages(n.id);
      await ok((await db()).from("notes").delete().eq("id", n.id).select("id"));
    }
    await dropNote(n.id);
  });
  await changed();
}

/** Pred zmazaním účtu: obrázky databáza sama nezmaže. */
export async function removeAllImages() {
  const me = online().id;
  for (const n of await idb.all("notes")) if (n.synced && n.owner === me) await removeImages(n.id);
}

export async function share(n: idb.Note, member: string, whole: boolean) {
  await syncNotes(); // poznámky musia byť v účte skôr, než ich niekomu ukážeš
  const mine = await findMine(n.subject, n.chapter);
  await ok((await db()).from("note_access").insert({ member, ...(whole ? { subject: n.subject } : { note: mine!.id }) }).select("id"));
  await syncNotes();
}
export async function setAccess(id: string, can_write: boolean) {
  await ok((await db()).from("note_access").update({ can_write }).eq("id", id).select("id"));
  await syncNotes();
}
export async function removeAccess(id: string) {
  await ok((await db()).from("note_access").delete().eq("id", id).select("id"));
  await syncNotes();
}
