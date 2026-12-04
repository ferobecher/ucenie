"use client";

import { semesters } from "@/content/plan";
import { doneCount, type Info } from "@/lib/progress";
import { currentSemester } from "@/lib/semester";
import { useStore, useToday } from "@/lib/store";
import { Bar } from "./Bar";
import { useT } from "./LangProvider";
import Link from "./Link";

export function Plan({ info }: { info: Info }) {
  const s = useStore(), now = currentSemester(useToday()).n, { t, n } = useT();
  return semesters.map((sem) => (
    <section key={sem.n} id={`s${sem.n}`} className="plan-sem">
      <h2>{t.semester(sem.n)}{sem.n === now && <span className="now-tag">{t.plan.now}</span>}</h2>
      {[false, true].map((optional) => {
        const list = sem.subjects.filter((x) => !!x.optional === optional);
        if (!list.length) return null;
        return (
          <div key={String(optional)}>
            {optional && <h3>{t.plan.optional}</h3>}
            <ul className="subjects">
              {list.map((sub) => {
                const inf = info[sub.slug], done = doneCount(s, sub.slug, inf);
                return (
                  <li key={sub.slug}>
                    <Link className="name" href={`/predmet/${sub.slug}`}>{n(sub.name)}</Link>
                    <span className="count num">{inf ? `${done}/${inf.chapters.length}` : ""}</span>
                    {inf && <Bar value={done} max={inf.chapters.length} label={t.doneOf(done, inf.chapters.length)} />}
                    <span className="week mut">{t.credits(sub.credits)}, {n(sub.finish)}</span>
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
