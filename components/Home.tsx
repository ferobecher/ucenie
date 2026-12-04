"use client";

import { useState } from "react";
import { programme, semesters } from "@/content/plan";
import type { Dict } from "@/i18n/sk";
import { daysBetween, fullDate } from "@/lib/dates";
import { chapterKey, doneCount, href, type Info, nextUp, weekChapter } from "@/lib/progress";
import { currentSemester, teachingWeek } from "@/lib/semester";
import { useStore, useToday } from "@/lib/store";
import { Bar } from "./Bar";
import { ArrowRight } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";
import { Upcoming } from "./Upcoming";

function status(t: Dict["home"], today: string) {
  const sem = currentSemester(today);
  const week = teachingWeek(today);
  if (week) return t.teaching(sem.n, week, daysBetween(today, sem.teaching![1]));
  if (sem.exams && today <= sem.exams[1] && today > sem.teaching![1]) return t.exams(sem.n, daysBetween(today, sem.exams[1]));
  return t.free(sem.n);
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

  return (
    <>
      <section className="hero wrap wide">
        <div className="hero-text">
          <h1>{t.home.h1}</h1>
          <p>{t.home.lead(n(programme.name))}</p>
          {next && (
            <Link className="btn big" href={href(next.key)}>
              <span><small>{next.resumed ? t.home.resume : t.home.start}: {n(next.subject.name)}</small>{next.title}</span>
              <ArrowRight />
            </Link>
          )}
          <p className="status">{today ? <>{t.todayIs(fullDate(today, t.locale))}.<br />{status(t.home, today)}</> : <>&nbsp;<br />&nbsp;</>}</p>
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
                  return (
                    <li key={r}>
                      <Link
                        href={`/predmet/${sub.slug}`} aria-label={n(sub.name)}
                        className={inf?.chapters.some((c) => c.ready) ? "ready" : inf ? "outline" : "later"}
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
              <><i className="key ready" />{t.home.ready}<i className="key outline" />{t.home.outline}<i className="key later" />{t.home.later}</>
            )}
          </p>
        </div>
      </section>

      <div className="wrap wide home-cols">
        <section>
          <h2>{t.semester(sem.n)}</h2>
          <ul className="subjects">
            {sem.subjects.map((sub) => {
              const inf = info[sub.slug], done = doneCount(s, sub.slug, inf), week = weekChapter(inf, today);
              return (
                <li key={sub.slug}>
                  <Link className="name" href={`/predmet/${sub.slug}`}>{n(sub.name)}</Link>
                  {inf ? (
                    <>
                      <span className="count num">{done}/{inf.chapters.length}</span>
                      <Bar value={done} max={inf.chapters.length} label={t.doneOf(done, inf.chapters.length)} />
                    </>
                  ) : <span className="count mut">{t.home.noChapters}</span>}
                  {week && <Link className="week" href={href(chapterKey(sub.slug, week.slug))}>{t.home.thisWeek(week.title)}</Link>}
                </li>
              );
            })}
          </ul>
          <p><Link href="/plan">{t.home.allSubjects}</Link></p>
        </section>
        <section>
          <h2>{t.home.upcoming}</h2>
          <Upcoming limit={6} empty={t.home.nothing} />
          <p><Link href="/kalendar">{t.home.openCalendar}</Link></p>
        </section>
      </div>
    </>
  );
}
