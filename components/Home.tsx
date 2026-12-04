"use client";

import { useState } from "react";
import { preparation, semesters } from "@/content/plan";
import type { Dict } from "@/i18n/sk";
import { daysBetween, longDay } from "@/lib/dates";
import { chapterKey, doneCount, href, type Info, nextUp, weekChapter } from "@/lib/progress";
import { beforeStart, currentSemester, teachingWeek } from "@/lib/semester";
import { useStore, useToday } from "@/lib/store";
import type { Semester } from "@/lib/types";
import { Bar } from "./Bar";
import { ArrowRight, I } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";
import { SharedNotes } from "./notes/NotesList";
import { Upcoming } from "./Upcoming";

function status(t: Dict["home"], today: string) {
  if (beforeStart(today)) return t.beforeStart(daysBetween(today, semesters[0].teaching![0]));
  const sem = currentSemester(today);
  const week = teachingWeek(today);
  if (week) return t.teaching(sem.n, week, daysBetween(today, sem.teaching![1]));
  if (sem.exams && today <= sem.exams[1] && today > sem.teaching![1]) return t.exams(sem.n, daysBetween(today, sem.exams[1]));
  return t.free(sem.n);
}

function SubjectList({ sem, info, today }: { sem: Semester; info: Info; today: string | null }) {
  const s = useStore(), { t, n } = useT();
  return (
    <>
      <h2>{t.semester(sem.n)}</h2>
      <ul className="subjects">
        {sem.subjects.map((sub) => {
          const inf = info[sub.slug], done = doneCount(s, sub.slug, inf), now = weekChapter(inf, today);
          return (
            <li key={sub.slug}>
              <b className="abbr">{sub.abbr}</b>
              <span className="sub-text">
                <Link className="name" href={`/predmet/${sub.slug}`}>{n(sub.name)}</Link>
                <span className="mut">{inf ? t.home.count(done, inf.chapters.length) : t.home.noChapters}{now && <>, <Link href={href(chapterKey(sub.slug, now.slug))}>{t.home.thisWeek(now.title)}</Link></>}</span>
              </span>
              {inf && <Bar value={done} max={inf.chapters.length} label={t.doneOf(done, inf.chapters.length)} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Home({ info }: { info: Info }) {
  const s = useStore(), today = useToday(), { t, n } = useT();
  const sem = currentSemester(today);
  const next = nextUp(s, info, today);
  const [active, setActive] = useState<string | null>(null);

  const columns = semesters.map((x) => x.subjects.filter((y) => !y.optional));
  const rows = Math.max(...columns.map((c) => c.length));
  const shown = columns.flat().find((x) => x.slug === active);
  const shownInfo = shown && info[shown.slug];

  const week = today ? teachingWeek(today) : null;
  return (
    <>
      <section className="hero wrap wide">
        <div className="hero-text">
          <h1>{today ? longDay(today, t.locale) : "\u00a0"}</h1>
          <p className="status">{today ? status(t.home, today) : "\u00a0"}</p>
          {next && (
            <Link className="btn big" href={href(next.key)}>
              <span><small>{next.resumed ? t.home.resume : t.home.start}: {n(next.subject.name)}</small>{next.title}</span>
              <ArrowRight />
            </Link>
          )}
          <p className="actions">
            <Link className="btn ghost" href="/poznamky"><I k="pen" />{week ? t.home.notesWeek(week) : t.notesNav}</Link>
            <Link className="btn ghost" href="/kalendar?pridat=1"><I k="plus" />{t.cal.add}</Link>
          </p>
        </div>

        <div className="degree">
          <div className="degree-cols" aria-hidden="true">
            {semesters.map((x) => <span key={x.n} className={x.n === sem.n ? "now" : ""}>{t.semShort(x.n)}</span>)}
          </div>
          <div className="matrix" onMouseLeave={() => setActive(null)}>
            {columns.map((col, i) => (
              <ul key={i} className={i + 1 === sem.n ? "now" : ""} aria-label={t.semester(i + 1)}>
                {Array.from({ length: rows }, (_, r) => {
                  const sub = col[r];
                  if (!sub) return <li key={r} className="zero" aria-hidden="true">0</li>;
                  const inf = info[sub.slug], done = doneCount(s, sub.slug, inf);
                  const current = next?.subject.slug === sub.slug;
                  return (
                    <li key={r}>
                      <Link
                        href={`/predmet/${sub.slug}`} aria-label={n(sub.name)}
                        className={`${inf?.chapters.some((c) => c.ready) ? "ready" : inf ? "outline" : "later"} ${current ? "current" : ""}`}
                        onMouseEnter={() => setActive(sub.slug)} onFocus={() => setActive(sub.slug)} onBlur={() => setActive(null)}
                      >
                        <span className="fill" style={{ transform: `scaleY(${inf ? done / inf.chapters.length : 0})` }} />
                        <span className="abbr">{sub.abbr}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
          <p className="readout" aria-hidden="true">
            {shown ? (
              <><b>{n(shown.name)}</b> {shownInfo ? t.home.readout(doneCount(s, shown.slug, shownInfo), shownInfo.chapters.length) : t.home.noChaptersYet}</>
            ) : (
              <><i className="key" />{t.home.ready}<i className="key later" />{t.home.later}</>
            )}
          </p>
        </div>
      </section>

      <div className="wrap wide home-cols">
        <section>
          {(beforeStart(today) ? [preparation, sem] : sem.n === 1 ? [sem, preparation] : [sem]).map((x) => <SubjectList key={x.n} sem={x} info={info} today={today} />)}
          <p><Link href="/plan">{t.home.allSubjects}</Link></p>
        </section>
        <div className="home-side">
          <section>
            <h2>{t.home.upcoming}</h2>
            <Upcoming limit={5} empty={t.home.nothing} />
            <p><Link href="/kalendar">{t.home.openCalendar}</Link></p>
          </section>
          <SharedNotes info={info} limit={4} title={t.home.sharedWithYou} />
        </div>
      </div>
    </>
  );
}
