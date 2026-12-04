"use client";

import { officialEvents } from "@/content/calendar";
import { subjectBySlug } from "@/content/plan";
import { dayMonth, daysBetween } from "@/lib/dates";
import { useStore, useToday } from "@/lib/store";
import { useT } from "./LangProvider";

export function useUpcoming(limit: number, subject?: string) {
  const s = useStore(), today = useToday();
  if (!today) return { today, events: [] };
  const events = [...officialEvents, ...s.events]
    .filter((e) => (e.end ?? e.date) >= today && (!subject || e.subject === subject))
    .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")))
    .slice(0, limit);
  return { today, events };
}

export function Upcoming({ limit = 5, subject, empty }: { limit?: number; subject?: string; empty: string }) {
  const { t, n } = useT();
  const { today, events } = useUpcoming(limit, subject);
  if (!today) return <div className="upcoming-wait" />;
  if (!events.length) return <p className="mut">{empty}</p>;
  return (
    <ul className="upcoming">
      {events.map((e) => (
        <li key={e.id}>
          <b className="num">{dayMonth(e.date, t.locale)}{e.time && ` ${e.time}`}</b>
          <span><i className={`dot ${e.kind}`} aria-hidden="true" />{e.id.startsWith("fmt-") ? n(e.title) : e.title}{e.subject && !subject && ` (${subjectBySlug(e.subject)?.abbr ?? ""})`}</span>
          <span className="mut">{t.inDays(daysBetween(today, e.date))}</span>
        </li>
      ))}
    </ul>
  );
}
