"use client";

import Link from "next/link";
import { semesters } from "@/content/plan";
import { plural } from "@/lib/dates";
import { doneCount, type Info } from "@/lib/progress";
import { currentSemester } from "@/lib/semester";
import { useStore, useToday } from "@/lib/store";
import { Bar } from "./Bar";

export function Plan({ info }: { info: Info }) {
  const s = useStore(), now = currentSemester(useToday()).n;
  return semesters.map((sem) => (
    <section key={sem.n} id={`s${sem.n}`} className="plan-sem">
      <h2>{sem.n}. semester{sem.n === now && <span className="now-tag">práve teraz</span>}</h2>
      {[false, true].map((optional) => {
        const list = sem.subjects.filter((x) => !!x.optional === optional);
        if (!list.length) return null;
        return (
          <div key={String(optional)}>
            {optional && <h3>Povinne voliteľné</h3>}
            <ul className="subjects">
              {list.map((sub) => {
                const inf = info[sub.slug], done = doneCount(s, sub.slug, inf);
                return (
                  <li key={sub.slug}>
                    <Link className="name" href={`/predmet/${sub.slug}`}>{sub.name}</Link>
                    <span className="count num">{inf ? `${done}/${inf.chapters.length}` : ""}</span>
                    {inf && <Bar value={done} max={inf.chapters.length} label={`Hotových ${done} z ${inf.chapters.length} kapitol`} />}
                    <span className="week mut">{plural(sub.credits, "kredit", "kredity", "kreditov")}, {sub.finish}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  ));
}
