"use client";

import type { SubjectInfo } from "@/lib/content";
import { chapterKey, doneCount, quizScore, weekChapter } from "@/lib/progress";
import { useAccount } from "@/lib/account";
import { isMine, useNotes } from "@/lib/notes/store";
import { setPoints, useStore, useToday } from "@/lib/store";
import type { Assessment, SubjectContent } from "@/lib/types";
import { Check, HasVideo, I } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";

export function ChapterList({ subject, info }: { subject: string; info: SubjectInfo }) {
  const s = useStore(), today = useToday(), { t: all } = useT(), t = all.subject, index = useNotes(), me = useAccount()?.id;
  const week = weekChapter(info, today);
  const noted = new Set(index?.notes.filter((x) => x.subject === subject && isMine(x, me)).map((x) => x.chapter));
  return (
    <>
      <ol className="chapters">
        {info.chapters.map((c) => {
          const key = chapterKey(subject, c.slug), done = !!s.done[key], q = quizScore(s, key, c.questions), now = week?.slug === c.slug;
          const known = Array.from({ length: c.topics }, (_, i) => s.topics[`${key}/${i}`]).filter(Boolean).length;
          const [cls, state] = done ? ["res", t.stDone] : q.answered ? ["part", t.stQuiz(q.ok, q.total)] : !c.ready && known ? ["part", t.stTopics(known, c.topics)] : now ? ["now", t.stWeek] : ["", c.ready ? t.stNone : t.stOutline];
          return (
            <li key={c.slug} className={now ? "now" : undefined}>
              <span className={`box num ${done ? "done" : ""}`}>{done ? <><Check size={18} /><span className="sr">{c.n}</span></> : c.n}</span>
              <span className="ch-text">
                <Link href={`/predmet/${key}`}>{c.title}</Link>
                <span className="mut">{(info.weekly ? all.chapter.week : all.chapter.chapter)(c.n)}{c.tag && <span className="ch-tag"><i className={`key ${c.tag}`} />{t.tag[c.tag]}</span>}</span>
              </span>
              <span className="marks">
                {c.video && <span className="mut" title={t.hasVideo}><HasVideo /><span className="sr">{t.hasVideo}</span></span>}
                {noted.has(c.slug) && <span className="pen" title={t.hasNotes}><I k="pen" size={17} /><span className="sr">{t.hasNotes}</span></span>}
              </span>
              <span className={`state ${cls}`}>{state}</span>
            </li>
          );
        })}
      </ol>
      <p className="legend">
        {info.chapters.some((c) => c.video) && <span><HasVideo />{t.hasVideo}</span>}
        <span className="pen"><I k="pen" size={17} />{t.hasNotes}</span>
      </p>
    </>
  );
}

export function SubjectDone({ subject, info }: { subject: string; info: SubjectInfo }) {
  return <>{useT().t.doneOf(doneCount(useStore(), subject, info), info.chapters.length)}</>;
}

export function Points({ subject, assessments, min }: { subject: string; assessments: Assessment[]; min?: SubjectContent["min"] }) {
  const s = useStore(), { t: all, n } = useT(), t = all.subject;
  const val = (a: Assessment) => s.points[`${subject}/${a.id}`];
  const sum = (list: Assessment[]) => list.reduce((x, a) => x + (val(a) ?? 0), 0);
  const parts = (["zápočet", "skúška"] as const).filter((p) => assessments.some((a) => a.part === p));
  const total = sum(assessments), max = assessments.reduce((x, a) => x + a.max, 0);
  return (
    <div className="card points">
      {parts.map((p) => {
        const list = assessments.filter((a) => a.part === p), got = sum(list), need = min?.[p] ?? 0;
        const filled = list.some((a) => val(a) !== undefined);
        return (
          <div key={p} className="part">
            {list.map((a) => (
              <label key={a.id}>
                <span>{n(a.name)}{a.min ? <span className="mut">{t.min(a.min)}</span> : null}</span>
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
                {t.need(p === "skúška", need)} {filled && (got >= need ? t.have(got) : t.missing(need - got))}
              </p>
            )}
          </div>
        );
      })}
      {max === 100 && <p className="sum"><b className="num">{total} / 100</b> {total >= 51 ? t.enoughE : t.missingE(51 - total)}</p>}
      <p className="mut">{t.private}</p>
    </div>
  );
}

export function Attempts({ subject }: { subject: string }) {
  const t = useT().t.subject;
  const list = useStore().attempts.filter((a) => a.key.startsWith(`${subject}/`));
  if (!list.length) return null;
  const best = Math.max(...list.map((a) => a.score / a.max));
  return <p className="mut">{t.attempts(list.length, Math.round(best * 100))}</p>;
}
