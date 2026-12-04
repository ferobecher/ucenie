"use client";

import { officialEvents } from "@/content/calendar";
import { subjectBySlug } from "@/content/plan";
import { type Account, personName, useAccount } from "@/lib/account";
import { daysBetween } from "@/lib/dates";
import { useStore, useToday } from "@/lib/store";
import type { CalendarEvent } from "@/lib/types";
import { I } from "./icons";
import { useT } from "./LangProvider";

export type Sort = "shared" | "mine" | "school";
export const sortOf = (e: CalendarEvent): Sort => (e.id.startsWith("fmt-") ? "school" : e.shared ? "shared" : "mine");
/** Meniť môže autor, spoločné aj správca. */
export const canEdit = (e: CalendarEvent, a?: Account | null) => sortOf(e) !== "school" && (!e.owner || e.owner === a?.id || a?.role === "admin");
const ICON = { shared: "people", mine: "lock", school: "school" } as const;

export const EventIcon = ({ sort }: { sort: Sort }) => <span className={`ev-icon ${sort}`}><I k={ICON[sort]} /></span>;

/** Riadok udalosti: čo to je, kto ju pridal a vpravo čas alebo koľko dní zostáva. */
export function EventRow({ event: e, sub, right, children }: { event: CalendarEvent; sub?: string; right?: React.ReactNode; children?: React.ReactNode }) {
  const { t, n } = useT(), account = useAccount(), sort = sortOf(e);
  const by = sort === "school" ? t.cal.school : sort === "mine" ? t.cal.mineOnly : t.cal.addedBy(personName(account, e.owner));
  return (
    <li>
      <EventIcon sort={sort} />
      <span className="ev-text"><b>{sort === "school" ? n(e.title) : e.title}</b><span className="mut">{[by, e.subject && subjectBySlug(e.subject)?.abbr, sub].filter(Boolean).join(", ")}</span>{children}</span>
      {right}
    </li>
  );
}

export function Upcoming({ limit = 5, subject, empty }: { limit?: number; subject?: string; empty: string }) {
  const { t } = useT(), s = useStore(), today = useToday();
  if (!today) return <div className="upcoming-wait" />;
  const events = [...officialEvents, ...s.events]
    .filter((e) => (e.end ?? e.date) >= today && (!subject || e.subject === subject))
    .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")))
    .slice(0, limit);
  if (!events.length) return <p className="mut">{empty}</p>;
  return (
    <ul className="events">
      {events.map((e) => <EventRow key={e.id} event={e} sub={e.time} right={<span className="mut ev-when">{t.inDays(daysBetween(today, e.date))}</span>} />)}
    </ul>
  );
}
