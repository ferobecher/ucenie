/** Poznámky sú v IndexedDB: do localStorage by sa ťahy ani obrázky nezmestili. */
export type Note = {
  id: string;
  /** Účet vlastníka, null sú poznámky bez účtu. */
  owner: string | null;
  subject: string;
  chapter: string;
  /** Je už v účte. */
  synced: boolean;
};
export type Page = {
  id: string;
  note: string;
  position: number;
  /** Zbalený obsah, null: je len na serveri. */
  data: string | null;
  /** Verzia na serveri, z ktorej data vychádza. 0: na serveri ešte nie je. */
  rev: number;
  /** Najnovšia verzia na serveri. */
  latest: number;
  dirty: boolean;
  editor: string | null;
  editedAt: number;
};
export type Access = { id: string; owner: string; member: string; note: string | null; subject: string | null; can_write: boolean };
export type Img = { id: string; note: string; blob: Blob; synced: boolean };
type Stores = { notes: Note; pages: Page; images: Img; access: Access };
type Name = keyof Stores;

let opening: Promise<IDBDatabase> | null = null;
const open = () =>
  (opening ??= new Promise<IDBDatabase>((res, rej) => {
    const r = indexedDB.open("ucenie-poznamky", 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("notes", { keyPath: "id" });
      r.result.createObjectStore("pages", { keyPath: "id" }).createIndex("note", "note");
      r.result.createObjectStore("images", { keyPath: "id" }).createIndex("note", "note");
      r.result.createObjectStore("access", { keyPath: "id" });
    };
    r.onsuccess = () => {
      r.result.onversionchange = () => { r.result.close(); opening = null; };
      r.result.onclose = () => { opening = null; };
      res(r.result);
    };
    r.onerror = () => { opening = null; rej(r.error); };
  }));

async function tx<T>(names: Name | Name[], mode: IDBTransactionMode, fn: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T> {
  const t = (await open()).transaction(names, mode);
  return new Promise((res, rej) => {
    const r = fn(t);
    t.oncomplete = () => res(r?.result as T);
    t.onerror = t.onabort = () => rej(t.error);
  });
}

export const all = <N extends Name>(n: N) => tx<Stores[N][]>(n, "readonly", (t) => t.objectStore(n).getAll());
export const get = <N extends Name>(n: N, id: string) => tx<Stores[N] | undefined>(n, "readonly", (t) => t.objectStore(n).get(id));
export const ofNote = <N extends "pages" | "images">(n: N, note: string) => tx<Stores[N][]>(n, "readonly", (t) => t.objectStore(n).index("note").getAll(note));
export const put = <N extends Name>(n: N, ...rows: Stores[N][]) => tx(n, "readwrite", (t) => { for (const r of rows) t.objectStore(n).put(r); });
export const del = (n: Name, ...ids: string[]) => tx(n, "readwrite", (t) => { for (const id of ids) t.objectStore(n).delete(id); });
export const clear = () => tx(["notes", "pages", "images", "access"], "readwrite", (t) => { for (const n of ["notes", "pages", "images", "access"]) t.objectStore(n).clear(); });

/** Upraví stranu v jednom kroku, aby sa uloženie z pera a zo servera neprepísali. null: nič nemeniť. */
export const patchPage = (id: string, fn: (p: Page) => Page | null) =>
  tx("pages", "readwrite", (t) => {
    const s = t.objectStore("pages"), r = s.get(id);
    r.onsuccess = () => { const next = r.result && fn(r.result as Page); if (next) s.put(next); };
  });

/** Prístupy sa nahradia naraz. */
export const setAccessRows = (rows: Access[]) =>
  tx("access", "readwrite", (t) => { const s = t.objectStore("access"); s.clear(); for (const r of rows) s.put(r); });
