"use client";

import { useEffect } from "react";
import type { ChapterInfo } from "@/lib/content";
import { toggleDone, toggleTopic, useStore, visit } from "@/lib/store";
import { Check } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";

export function Visit({ chapter }: { chapter: string }) {
  useEffect(() => visit(chapter), [chapter]);
  return null;
}

export function DoneButton({ chapter }: { chapter: string }) {
  const done = !!useStore().done[chapter], t = useT().t.chapter;
  return (
    <button type="button" className={`btn ${done ? "done" : ""}`} aria-pressed={done} onClick={() => toggleDone(chapter)}>
      {done && <Check />}{done ? t.isDone : t.markDone}
    </button>
  );
}

export function Topics({ chapter, topics }: { chapter: string; topics: string[] }) {
  const s = useStore();
  return (
    <ul className="topics">
      {topics.map((t, i) => (
        <li key={t}>
          <label>
            <input type="checkbox" checked={!!s.topics[`${chapter}/${i}`]} onChange={() => toggleTopic(`${chapter}/${i}`)} />
            <span>{t}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

export function Rail({ subject, name, chapters, extras, current }: { subject: string; name: string; chapters: ChapterInfo[]; extras: { slug: string; title: string }[]; current: string }) {
  const s = useStore(), t = useT().t.chapter;
  const item = (slug: string, title: string, n?: number) => (
    <li key={slug}>
      <Link href={`/predmet/${subject}/${slug}`} aria-current={slug === current ? "page" : undefined}>
        <span className="n num">{s.done[`${subject}/${slug}`] ? <Check size={15} /> : n}</span>{title}
      </Link>
    </li>
  );
  return (
    <nav className="rail" aria-label={t.list(name)}>
      <ol>{chapters.map((c) => item(c.slug, c.title, c.n))}</ol>
      {extras.length > 0 && <ul>{extras.map((x) => item(x.slug, x.title))}</ul>}
    </nav>
  );
}
