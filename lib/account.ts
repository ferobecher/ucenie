"use client";

import { useSyncExternalStore } from "react";
import { clearNotes } from "./notes/store";
import { resetState, SYNC_KEY } from "./store";
import { cloud, db, ok } from "./supabase";

/**
 * Kto je prihlásený a kto je v krúžku. Kópia je v localStorage, aby sa hlavička
 * vykreslila hneď a poznámky fungovali aj bez internetu.
 */
export type Person = { id: string; name: string; role: "member" | "admin" };
export type Account = Person & { people: Person[] };

const KEY = "ucenie-ucet";

let account: Account | null | undefined;
const listeners = new Set<() => void>();

export function getAccount(): Account | null {
  if (account === undefined) {
    try { account = cloud ? (JSON.parse(localStorage.getItem(KEY) ?? "null") as Account | null) : null; } catch { account = null; }
  }
  return account ?? null;
}

function set(next: Account | null) {
  account = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch { /* účet sa načíta znova pri ďalšom otvorení */ }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    account = undefined;
    l();
  };
  listeners.add(l);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

/** undefined: stránka sa ešte len vykresľuje, null: nikto nie je prihlásený */
export const useAccount = () => useSyncExternalStore(subscribe, getAccount, () => undefined);
export const personName = (a: Account | null | undefined, id?: string | null) => a?.people.find((p) => p.id === id)?.name ?? "";

async function wipe() {
  resetState(true);
  await clearNotes();
  try { localStorage.removeItem(SYNC_KEY); } catch { /* nie je čo mazať */ }
}

/** Načíta krúžok. Keď účet medzitým zanikol, odhlási ho. */
export async function refreshAccount() {
  const sb = await db();
  const { data, error } = await sb.auth.getSession();
  if (error) throw error; // napríklad bez internetu; ostane prihlásený
  if (!data.session) return set(null);
  const id = data.session.user.id;
  const people = await ok(sb.from("profiles").select("id, name, role").order("name")) as Person[];
  const me = people.find((p) => p.id === id);
  if (me) return set({ ...me, people });
  await sb.auth.signOut({ scope: "local" });
  await wipe();
  set(null);
}

/** Ak sú v prehliadači výsledky iného účtu, najprv sa vymažú. Výsledky bez účtu prejdú do tohto. */
async function enter(id: string) {
  let owner: string | null = null;
  try { owner = JSON.parse(localStorage.getItem(SYNC_KEY) ?? "null")?.owner ?? null; } catch { /* poškodený záznam */ }
  if (owner && owner !== id) await wipe();
  await refreshAccount();
}

export async function login(name: string, password: string): Promise<"ok" | "bad" | "offline"> {
  try {
    const sb = await db();
    const email = await ok(sb.rpc("login_email", { p_name: name })) as string;
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return error.status === 400 ? "bad" : "offline";
    await enter(data.user.id);
    return "ok";
  } catch {
    return "offline";
  }
}

export type RegisterResult = "ok" | "name" | "taken" | "password" | "code" | "offline";
export async function register(name: string, password: string, code: string): Promise<RegisterResult> {
  try {
    const r = await ok((await db()).rpc("register", { p_name: name, p_password: password, p_code: code })) as RegisterResult;
    return r === "ok" ? ((await login(name, password)) === "ok" ? "ok" : "offline") : r;
  } catch {
    return "offline";
  }
}

export async function logout() {
  try { await (await db()).auth.signOut({ scope: "local" }); } catch { /* odhlási sa aspoň tento prehliadač */ }
  await wipe();
  set(null);
}
