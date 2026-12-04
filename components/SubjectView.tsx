"use client";

import Link from "next/link";
import type { SubjectInfo } from "@/lib/content";
import { plural } from "@/lib/dates";
import { chapterKey, doneCount, quizScore, weekChapter } from "@/lib/progress";
import { setPoints, useStore, useToday } from "@/lib/store";
import type { Assessment, SubjectContent } from "@/lib/types";
import { Bar } from "./Bar";
import { Check } from "./icons";

const tagName = { z1: "1. zápočet", z2: "2. zápočet", sk: "skúška" };

export function ChapterMatrix({ subject, info }: { subject: string; info: SubjectInfo }) {
  const s = useStore(), today = useToday();
  const done = doneCount(s, subject, info), week = weekChapter(info, today);
  const tags = [...new Set(info.chapters.flatMap((c) => (c.tag ? [c.tag] : [])))];
  return (
    <>
      <div className="subject-progress">
        <Bar value={done} max={info.chapters.length} label="" />
        <span>Hotové {done} z {plural(info.chapters.length, "kapitoly", "kapitol", "kapitol")}</span>
      </div>
      <ol className="matrix chapters">
        {info.chapters.map((c) => {
          const key = chapterKey(subject, c.slug), isDone = !!s.done[key], q = quizScore(s, key, c.questions);
          const known = Array.from({ length: c.topics }, (_, i) => s.topics[`${key}/${i}`]).filter(Boolean).length;
          return (
            <li key={c.slug}>
              <Link href={`/predmet/${key}`} className={`${c.ready ? "ready" : "outline"} ${isDone ? "done" : ""}`}>
                <span className="top">
                  <b className="num">{c.n}</b>
                  {c.tag && <i className={`key ${c.tag}`} title={tagName[c.tag]} />}
                  {isDone && <span className="tick"><Check size={20} /><span className="sr">hotová</span></span>}
                </span>
                <span className="title">{c.title}</span>
                <span className="meta">
                  {week?.slug === c.slug ? "tento týždeň" : c.ready ? (q.answered ? `mini-test ${q.ok}/${q.total}` : "") : known ? `témy ${known}/${c.topics}` : "osnova"}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      {tags.length > 0 && <p className="legend">{tags.map((t) => <span key={t}><i className={`key ${t}`} />{tagName[t]}</span>)}</p>}
    </>
  );
}

export function Points({ subject, assessments, min }: { subject: string; assessments: Assessment[]; min?: SubjectContent["min"] }) {
  const s = useStore();
  const val = (a: Assessment) => s.points[`${subject}/${a.id}`];
  const sum = (list: Assessment[]) => list.reduce((x, a) => x + (val(a) ?? 0), 0);
  const parts = (["zápočet", "skúška"] as const).filter((p) => assessments.some((a) => a.part === p));
  const total = sum(assessments), max = assessments.reduce((x, a) => x + a.max, 0);
  return (
    <div className="points">
      {parts.map((p) => {
        const list = assessments.filter((a) => a.part === p), got = sum(list), need = min?.[p] ?? 0;
        const filled = list.some((a) => val(a) !== undefined);
        return (
          <div key={p} className="part">
            {list.map((a) => (
              <label key={a.id}>
                <span>{a.name}{a.min ? <span className="mut"> (min. {a.min})</span> : null}</span>
                <span className="entry">
                  <input
                    type="number" inputMode="decimal" step="0.5" min={0} max={a.max} value={val(a) ?? ""} placeholder="–"
                    onChange={(e) => setPoints(`${subject}/${a.id}`, e.target.value === "" ? null : Math.min(a.max, Math.max(0, Number(e.target.value))))}
                  />
                  <span className="num">/ {a.max}</span>
                </span>
              </label>
            ))}
            {need > 0 && (
              <p className={filled && got >= need ? "res" : "mut"}>
                {p === "zápočet" ? "Na zápočet" : "Na skúške"} treba aspoň {need}. {filled && (got >= need ? `Máš ${got}, minimum je splnené.` : `Chýba ${need - got}.`)}
              </p>
            )}
          </div>
        );
      })}
      {max === 100 && <p className="sum"><b className="num">{total} / 100</b> {total >= 51 ? "Na známku E máš dosť bodov." : `Do 51 bodov na E chýba ${51 - total}.`}</p>}
    </div>
  );
}

export function Attempts({ subject }: { subject: string }) {
  const list = useStore().attempts.filter((a) => a.key.startsWith(`${subject}/`));
  if (!list.length) return null;
  const best = Math.max(...list.map((a) => a.score / a.max));
  return <p className="mut">{plural(list.length, "pokus", "pokusy", "pokusov")} o test alebo skúšku, najlepší na {Math.round(best * 100)} %.</p>;
}
