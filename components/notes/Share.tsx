"use client";

import { useState } from "react";
import { personName, useAccount } from "@/lib/account";
import { subjectBySlug } from "@/content/plan";
import { removeAccess, setAccess, share } from "@/lib/notes/cloud";
import type { Note } from "@/lib/notes/idb";
import { accessOf, useNotes } from "@/lib/notes/store";
import { Avatar } from "../Avatar";
import { Dialog } from "../Dialog";
import { I } from "../icons";
import { useT } from "../LangProvider";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s._-]+/g, "");

export function Share({ note, onClose }: { note: Note; onClose: () => void }) {
  const { t: all, n } = useT(), t = all.notes;
  const account = useAccount(), index = useNotes();
  const [name, setName] = useState(""), [whole, setWhole] = useState(false), [error, setError] = useState(""), [wait, setWait] = useState(false);
  if (!account || !index) return null;
  const list = accessOf(index, note), free = account.people.filter((p) => p.id !== account.id && !list.some((a) => a.member === p.id));
  const run = async (fn: () => Promise<void>) => {
    setWait(true); setError("");
    try { await fn(); return true; } catch { setError(t.needOnline); return false; } finally { setWait(false); }
  };
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = account.people.find((x) => plain(x.name) === plain(name));
    if (!name.trim()) return setError(t.shareEmpty);
    if (!p) return setError(t.noPerson(name.trim()));
    if (p.id === account.id) return setError(t.thatsYou);
    if (list.some((a) => a.member === p.id)) return setError(t.already(p.name));
    if (await run(() => share(note, p.id, whole))) setName("");
  };
  return (
    <Dialog title={t.shareTitle} onClose={onClose}>
      <form className="share-add" onSubmit={add} noValidate>
        <label htmlFor="komu">{t.person}</label>
        <input id="komu" list="kruzok" value={name} onChange={(e) => setName(e.target.value)} placeholder={free[0] ? t.personPh(free[0].name) : ""} autoComplete="off" aria-invalid={!!error} aria-describedby="komu-chyba" />
        <datalist id="kruzok">{free.map((p) => <option key={p.id} value={p.name} />)}</datalist>
        <button className="btn" disabled={wait}>{t.add}</button>
      </form>
      <p id="komu-chyba" className="error" role="alert">{error}</p>
      <fieldset className="scope">
        <legend className="sr">{t.scope}</legend>
        <label><input type="radio" name="rozsah" checked={!whole} onChange={() => setWhole(false)} /><span>{t.onlyThis}</span></label>
        <label><input type="radio" name="rozsah" checked={whole} onChange={() => setWhole(true)} /><span>{t.wholeSubject(n(subjectBySlug(note.subject)?.name ?? ""))}<small>{t.alsoLater}</small></span></label>
      </fieldset>
      {list.length > 0 && (
        <ul className="share-list">
          {list.map((a) => {
            const who = personName(account, a.member);
            return (
              <li key={a.id}>
                <Avatar name={who} size={36} />
                <span><b>{who}</b>{a.subject && <small className="mut">{t.hasSubject}</small>}</span>
                <select aria-label={t.rights(who)} value={a.can_write ? "w" : "r"} disabled={wait} onChange={(e) => run(() => setAccess(a.id, e.target.value === "w"))}>
                  <option value="r">{t.canRead}</option><option value="w">{t.canWrite}</option>
                </select>
                <button type="button" className="plain" aria-label={t.removePerson(who)} disabled={wait} onClick={() => run(() => removeAccess(a.id))}><I k="x" /></button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mut">{t.shareWho}</p>
    </Dialog>
  );
}
