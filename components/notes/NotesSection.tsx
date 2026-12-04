"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { personName, useAccount } from "@/lib/account";
import { accessOf, isMine, type NoteInfo, useNotes } from "@/lib/notes/store";
import { Avatar, Avatars } from "../Avatar";
import { I } from "../icons";
import { useT } from "../LangProvider";
import { useNoteMeta } from "./NotesList";

// Editor sa stiahne až po otvorení, stránka kapitoly tým nie je pomalšia.
const NotesEditor = dynamic(() => import("./NotesEditor"), { ssr: false, loading: () => <div className="np" /> });

export function NotesSection({ subject, chapter, n, weekly }: { subject: string; chapter: string; n: number; weekly: boolean }) {
  const { t: all } = useT(), t = all.notes;
  const account = useAccount(), index = useNotes(), meta = useNoteMeta();
  /** null: zbalené, id null: nové poznámky */
  const [open, setOpen] = useState<{ id: string | null } | null>(null);
  const section = useRef<HTMLElement>(null), asked = useRef(false);
  const here = index?.notes.filter((x) => x.subject === subject && x.chapter === chapter) ?? [];
  const mine = here.find((x) => isMine(x, account?.id)), others = here.filter((x) => !isMine(x, account?.id));

  // Odkaz zo zoznamu poznámok (?poznamky=moje alebo id) ich rovno otvorí.
  useEffect(() => {
    if (!index || asked.current) return;
    const want = new URLSearchParams(location.search).get("poznamky");
    if (!want) { asked.current = true; return; }
    if (want !== "moje" && !here.some((x) => x.id === want)) return; // možno ešte len príde z účtu
    asked.current = true;
    setOpen({ id: want === "moje" ? mine?.id ?? null : want });
    history.replaceState(null, "", location.pathname);
  }, [index, here, mine]);

  const isOpen = !!open;
  useEffect(() => {
    if (!isOpen) return;
    document.documentElement.dataset.notes = "open";
    return () => { delete document.documentElement.dataset.notes; };
  }, [isOpen]);
  const close = useCallback(() => {
    setOpen(null);
    requestAnimationFrame(() => requestAnimationFrame(() => section.current?.scrollIntoView({ block: "center" })));
  }, []);

  const unfold = (x: NoteInfo) => <button type="button" className="btn ghost" onClick={() => setOpen({ id: x.id })}><I k="unfold" />{t.unfold}</button>;
  return (
    <section ref={section} className="notes" id="poznamky">
      <h3>{t.mine}</h3>
      {mine ? (
        <div className="note-row">
          <I k="pen" />
          <p><b>{t.label(n, weekly)}</b><span className="mut">{meta(mine)}</span></p>
          {index && <Avatars names={accessOf(index, mine).map((a) => personName(account, a.member)).filter(Boolean)} />}
          {unfold(mine)}
        </div>
      ) : (
        <div className="note-row none">
          <I k="pen" />
          <p><b>{t.to(n, weekly)}</b><span className="mut">{t.none}</span></p>
          <button type="button" className="btn ghost" disabled={!index} onClick={() => setOpen({ id: null })}>{t.create}</button>
        </div>
      )}
      {others.map((x) => (
        <div key={x.id} className="note-row">
          <Avatar name={personName(account, x.owner)} size={30} />
          <p><b>{t.sharedRow(personName(account, x.owner))}</b><span className="mut">{meta(x)}</span></p>
          {unfold(x)}
        </div>
      ))}
      {open && <NotesEditor key={open.id ?? "nove"} subject={subject} chapter={chapter} label={t.label(n, weekly)} noteId={open.id} onClose={close} />}
    </section>
  );
}
