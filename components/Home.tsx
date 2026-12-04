"use client";

import Link from "next/link";
import { useState } from "react";
import { programme, semesters } from "@/content/plan";
import { daysBetween, plural } from "@/lib/dates";
import { chapterKey, doneCount, href, type Info, nextUp, weekChapter } from "@/lib/progress";
import { currentSemester, teachingWeek } from "@/lib/semester";
import { useStore, useToday } from "@/lib/store";
import { Bar } from "./Bar";
import { ArrowRight } from "./icons";
import { Upcoming } from "./Upcoming";

function status(today: string | null) {
  if (!today) return "";
  const sem = currentSemester(today);
  const week = teachingWeek(today);
  if (week) return `${sem.n}. semester, ${week}. týždeň. Do konca výučby ${plural(daysBetween(today, sem.teaching![1]), "deň", "dni", "dní")}.`;
  if (sem.exams && today <= sem.exams[1] && today > sem.teaching![1]) return `${sem.n}. semester, skúškové obdobie. Zostáva ${plural(daysBetween(today, sem.exams[1]), "deň", "dni", "dní")}.`;
  return `${sem.n}. semester, voľno medzi semestrami.`;
}

export function Home({ info }: { info: Info }) {
  const s = useStore(), today = useToday();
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
          <h1>Celé štúdium ako jedna matica</h1>
          <p>{programme.name}, VŠB-TUO. Stĺpec je semester, prvok je predmet. Za každým sú kapitoly, testy a tvoje výsledky.</p>
          {next && (
            <Link className="btn big" href={href(next.key)}>
              <span><small>{next.resumed ? "Pokračovať" : "Začať"}: {next.subject.name}</small>{next.title}</span>
              <ArrowRight />
            </Link>
          )}
          <p className="status">{status(today) || "\u00a0"}</p>
        </div>

        <div className="degree">
          <div className="degree-cols" aria-hidden="true">
            {semesters.map((x) => <span key={x.n} className={x.n === sem.n ? "now" : ""}>{x.n}. sem</span>)}
          </div>
          <div className="matrix" onMouseLeave={() => setActive(null)}>
            {columns.map((col, i) => (
              <ul key={i} className={i + 1 === sem.n ? "now" : ""} aria-label={`${i + 1}. semester`}>
                {Array.from({ length: rows }, (_, r) => {
                  const sub = col[r];
                  if (!sub) return <li key={r} className="zero" aria-hidden="true">0</li>;
                  const inf = info[sub.slug], done = doneCount(s, sub.slug, inf);
                  return (
                    <li key={r}>
                      <Link
                        href={`/predmet/${sub.slug}`} aria-label={sub.name}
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
              <><b>{shown.name}</b> {shownInfo ? `${doneCount(s, shown.slug, shownInfo)} z ${plural(shownInfo.chapters.length, "kapitoly", "kapitol", "kapitol")} hotových` : "zatiaľ bez kapitol"}</>
            ) : (
              <><i className="key ready" />s obsahom<i className="key outline" />osnova<i className="key later" />neskôr</>
            )}
          </p>
        </div>
      </section>

      <div className="wrap wide home-cols">
        <section>
          <h2>{sem.n}. semester</h2>
          <ul className="subjects">
            {sem.subjects.map((sub) => {
              const inf = info[sub.slug], done = doneCount(s, sub.slug, inf), week = weekChapter(inf, today);
              return (
                <li key={sub.slug}>
                  <Link className="name" href={`/predmet/${sub.slug}`}>{sub.name}</Link>
                  {inf ? (
                    <>
                      <span className="count num">{done}/{inf.chapters.length}</span>
                      <Bar value={done} max={inf.chapters.length} label={`Hotových ${done} z ${inf.chapters.length} kapitol`} />
                    </>
                  ) : <span className="count mut">bez kapitol</span>}
                  {week && <Link className="week" href={href(chapterKey(sub.slug, week.slug))}>Tento týždeň: {week.title}</Link>}
                </li>
              );
            })}
          </ul>
          <p><Link href="/plan">Všetky semestre a predmety</Link></p>
        </section>
        <section>
          <h2>Najbližšie termíny</h2>
          <Upcoming limit={6} empty="V kalendári nič nie je." />
          <p><Link href="/kalendar">Otvoriť kalendár a pridať termín</Link></p>
        </section>
      </div>
    </>
  );
}
