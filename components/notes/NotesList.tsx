"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { semesters, subjectBySlug } from "@/content/plan";
import { personName, useAccount } from "@/lib/account";
import { clock, dayMonth, iso } from "@/lib/dates";
import { accessOf, canWrite, isMine, type NoteInfo, useNotes } from "@/lib/notes/store";
import { chapterKey, type Info, weekChapter } from "@/lib/progress";
import { currentSemester, teachingWeek } from "@/lib/semester";
import { useToday } from "@/lib/store";
import { Avatar, Avatars } from "../Avatar";
import { I } from "../icons";
import { useT } from "../LangProvider";
import Link from "../Link";

/** 3 strany, upravené dnes o 9:42 */
export function useNoteMeta() {
  const { t } = useT(), today = useToday();
  return (x: NoteInfo) => {
    if (!x.pages) return t.notes.pages(0);
    const day = iso(new Date(x.editedAt));
    return `${t.notes.pages(x.pages)}, ${t.notes.edited(day === today ? t.notes.todayAt(clock(x.editedAt, t.locale)) : dayMonth(day, t.locale))}`;
  };
}

const openHref = (subject: string, chapter: string, note: string) => `/predmet/${chapterKey(subject, chapter)}?poznamky=${note}`;

function Row({ note, info, sub, children }: { note: NoteInfo; info: Info; sub: string; children?: React.ReactNode }) {
  const { t } = useT(), i = info[note.subject], c = i?.chapters.find((x) => x.slug === note.chapter);
  if (!c) return null;
  return (
    <li>
      <b className="abbr">{subjectBySlug(note.subject)?.abbr}</b>
      <span className="sub-text"><Link className="name" href={openHref(note.subject, note.chapter, note.id)}>{(i.weekly ? t.chapter.week : t.chapter.chapter)(c.n)}: {c.title}</Link><span className="mut">{sub}</span></span>
      {children}
    </li>
  );
}

export function MyNotes({ info, limit }: { info: Info; limit?: number }) {
  const { t: all } = useT(), t = all.notes, index = useNotes(), account = useAccount(), meta = useNoteMeta();
  const list = index?.notes.filter((x) => isMine(x, account?.id)) ?? [];
  if (!index) return <div className="upcoming-wait" />;
  if (!list.length) return <p className="mut">{t.empty}</p>;
  return (
    <ul className="subjects notes-list">
      {list.slice(0, limit).map((x) => {
        const who = accessOf(index, x).map((a) => personName(account, a.member)).filter(Boolean);
        return <Row key={x.id} note={x} info={info} sub={meta(x)}>{who.length ? <Avatars names={who} /> : account && <span className="mut only-me"><I k="lock" size={18} />{t.onlyMe}</span>}</Row>;
      })}
    </ul>
  );
}

/** Poznámky, ktoré ti ukázal niekto iný. Bez účtu ani keď žiadne nie sú, sa nezobrazí nič, ak nie je zadaný text empty. */
export function SharedNotes({ info, title, limit, empty }: { info: Info; title: string; limit?: number; empty?: string }) {
  const { t: all } = useT(), t = all.notes, index = useNotes(), account = useAccount();
  const list = account && index ? index.notes.filter((x) => !isMine(x, account.id)) : [];
  if (!account || (!list.length && !empty)) return null;
  return (
    <section>
      <h2>{title}</h2>
      {list.length ? (
        <ul className="subjects notes-list">
          {list.slice(0, limit).map((x) => {
            const who = personName(account, x.owner);
            return <Row key={x.id} note={x} info={info} sub={`${who}, ${canWrite(index!, x, account.id) ? t.iWrite : t.iRead}`}><Avatar name={who} size={30} /></Row>;
          })}
        </ul>
      ) : <p className="mut">{empty}</p>}
    </section>
  );
}

/** Kapitoly tohto týždňa: na prednáške stačí jedno ťuknutie. */
function ThisWeek({ info }: { info: Info }) {
  const { t: all, n } = useT(), t = all.notes, today = useToday(), index = useNotes(), me = useAccount()?.id, meta = useNoteMeta();
  const week = today && teachingWeek(today);
  if (!week || !index) return null;
  const list = currentSemester(today).subjects.flatMap((s) => { const c = weekChapter(info[s.slug], today); return c ? [{ s, c }] : []; });
  if (!list.length) return null;
  return (
    <section>
      <h2>{t.thisWeek(week)}</h2>
      <ul className="subjects notes-list">
        {list.map(({ s, c }) => {
          const note = index.notes.find((x) => x.subject === s.slug && x.chapter === c.slug && isMine(x, me));
          return (
            <li key={s.slug}>
              <b className="abbr">{s.abbr}</b>
              <span className="sub-text"><span>{c.title}</span><span className="mut">{note ? meta(note) : n(s.name)}</span></span>
              <Link className="btn ghost" href={openHref(s.slug, c.slug, "moje")} aria-label={`${note ? t.open : t.create}: ${c.title}`}><I k="pen" /><span>{note ? t.open : t.create}</span></Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Picker({ info }: { info: Info }) {
  const { t: all, n, lang } = useT(), t = all.notes, router = useRouter(), today = useToday();
  const [subject, setSubject] = useState(""), [chapter, setChapter] = useState("");
  const slug = subject || currentSemester(today).subjects.find((s) => info[s.slug])?.slug || "", chapters = info[slug]?.chapters ?? [];
  return (
    <form className="picker" onSubmit={(e) => { e.preventDefault(); router.push(`/${lang}${openHref(slug, chapter || chapters[0].slug, "moje")}`); }}>
      <label>{all.cal.subject}
        <select value={slug} onChange={(e) => { setSubject(e.target.value); setChapter(""); }}>
          {semesters.filter((x) => x.subjects.some((s) => info[s.slug])).map((x) => <optgroup key={x.n} label={all.semester(x.n)}>{x.subjects.filter((s) => info[s.slug]).map((s) => <option key={s.slug} value={s.slug}>{n(s.name)}</option>)}</optgroup>)}
        </select>
      </label>
      <label>{t.chapter}
        <select value={chapter || chapters[0]?.slug} onChange={(e) => setChapter(e.target.value)}>{chapters.map((c) => <option key={c.slug} value={c.slug}>{c.n}. {c.title}</option>)}</select>
      </label>
      <button className="btn"><I k="pen" />{t.open}</button>
    </form>
  );
}

export function NotesPage({ info }: { info: Info }) {
  const { t: all } = useT(), t = all.notes;
  return (
    <div className="wrap wide page">
      <h1>{all.notesNav}</h1>
      <p className="status">{t.about}</p>
      <div className="home-cols">
        <div className="home-side">
          <ThisWeek info={info} />
          <section><h2>{t.all}</h2><MyNotes info={info} /></section>
        </div>
        <div className="home-side">
          <section><h2>{t.new}</h2><Picker info={info} /></section>
          <SharedNotes info={info} title={t.withMe} empty={t.withMeEmpty} />
        </div>
      </div>
    </div>
  );
}
