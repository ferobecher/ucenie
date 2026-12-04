"use client";

import { useEffect, useState } from "react";
import { officialEvents } from "@/content/calendar";
import { semesters, subjectBySlug } from "@/content/plan";
import { personName, useAccount } from "@/lib/account";
import { addDays, dayMonth, fullDate, iso, longDay, monthName, parse, weekday } from "@/lib/dates";
import { teachingWeek } from "@/lib/semester";
import { deleteEvent, saveEvent, useStore, useToday } from "@/lib/store";
import { cloud } from "@/lib/supabase";
import type { CalendarEvent } from "@/lib/types";
import { Dialog } from "./Dialog";
import { ChevronLeft, ChevronRight, I } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";
import { canEdit, EventRow, type Sort, sortOf } from "./Upcoming";

function EventForm({ event, isNew, onSaved, onRemove }: { event: CalendarEvent; isNew: boolean; onSaved: (date: string) => void; onRemove: () => Promise<boolean> }) {
  const { t: all, n } = useT(), t = all.cal, account = useAccount();
  const [e, set] = useState(event), [error, setError] = useState("");
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!e.title.trim()) return setError(t.errTitle);
    if (!e.date) return setError(t.errDate);
    if (e.end && e.end < e.date) return setError(t.errEnd);
    saveEvent({ ...e, title: e.title.trim(), end: e.end && e.end !== e.date ? e.end : undefined, time: e.time || undefined, subject: e.subject || undefined, note: e.note?.trim() || undefined });
    onSaved(e.date);
  };
  return (
    <form className="event-form" onSubmit={submit} noValidate>
      <label className="full">{t.name}<input autoFocus maxLength={200} value={e.title} onChange={(x) => set({ ...e, title: x.target.value })} placeholder={t.namePh} aria-invalid={error === t.errTitle} /></label>
      <label>{t.date}<input type="date" value={e.date} onChange={(x) => set({ ...e, date: x.target.value })} aria-invalid={error === t.errDate} /></label>
      <label>{t.time}<input type="time" value={e.time ?? ""} onChange={(x) => set({ ...e, time: x.target.value })} /></label>
      <label className="full">{t.subject}
        <select value={e.subject ?? ""} onChange={(x) => set({ ...e, subject: x.target.value })}>
          <option value="">{t.none}</option>
          {semesters.map((s) => <optgroup key={s.n} label={all.semester(s.n)}>{s.subjects.map((x) => <option key={x.slug} value={x.slug}>{n(x.name)}</option>)}</optgroup>)}
        </select>
      </label>
      {account ? (
        <fieldset className="full who-sees">
          <legend>{t.who}</legend>
          {([[true, t.all, t.allAbout, "people"], [false, t.only, t.onlyAbout, "lock"]] as const).map(([shared, title, about, icon]) => (
            <label key={title}><input type="radio" name="kto" checked={!!e.shared === shared} onChange={() => set({ ...e, shared })} /><span><b>{title}</b><span className="mut">{about}</span></span><I k={icon} /></label>
          ))}
        </fieldset>
      ) : cloud && <p className="full mut">{t.guest[0]}<Link href="/prihlasenie">{t.guest[1]}</Link>{t.guest[2]}</p>}
      <details className="full" open={!!(e.end || e.note)}>
        <summary>{t.more}</summary>
        <div>
          <label>{t.end}<input type="date" min={e.date} value={e.end ?? ""} onChange={(x) => set({ ...e, end: x.target.value })} aria-invalid={error === t.errEnd} /></label>
          <label>{t.note}<textarea rows={2} maxLength={2000} value={e.note ?? ""} onChange={(x) => set({ ...e, note: x.target.value })} placeholder={t.notePh} /></label>
        </div>
      </details>
      {error && <p className="error full" role="alert">{error}</p>}
      <button className="btn full">{isNew ? t.create : t.save}</button>
      {!isNew && <button type="button" className="link danger full" onClick={async () => { if (!(await onRemove())) setError(t.needOnline); }}>{t.remove}</button>}
    </form>
  );
}

type Filter = "all" | Sort;

function Month({ today }: { today: string }) {
  const s = useStore(), { t: all, n } = useT(), t = all.cal, loc = all.locale, account = useAccount();
  const title = (e: CalendarEvent) => (sortOf(e) === "school" ? n(e.title) : e.title);
  const [selected, setSelected] = useState(today), [month, setMonth] = useState(today.slice(0, 7)), [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const blank = (date: string, subject?: string): CalendarEvent => ({ id: crypto.randomUUID(), title: "", date, subject });

  // Odkazy z úvodu a z predmetu rovno otvoria okno na pridanie.
  useEffect(() => {
    const q = new URLSearchParams(location.search), subject = q.get("predmet");
    if (!q.has("pridat") && !subject) return;
    setEditing(blank(today, subject && subjectBySlug(subject) ? subject : undefined));
    history.replaceState(null, "", location.pathname);
    // len pri otvorení stránky
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // O polnoci sa kalendár posunie na nový deň, ak bol vybraný dnešok a nič sa práve nepíše.
  const [shownDay, setShownDay] = useState(today);
  if (shownDay !== today) {
    setShownDay(today);
    if (selected === shownDay && !editing) {
      setSelected(today);
      if (month === shownDay.slice(0, 7)) setMonth(today.slice(0, 7));
    }
  }

  const [y, m] = month.split("-").map(Number);
  const first = `${month}-01`, start = addDays(first, -weekday(first)), last = iso(new Date(y, m, 0));
  const weeks = Math.ceil((weekday(first) + parse(last).getDate()) / 7);
  const events = [...officialEvents, ...s.events].filter((e) => filter === "all" || sortOf(e) === filter)
    .sort((a, b) => Number(!!b.end) - Number(!!a.end) || (a.time ?? "").localeCompare(b.time ?? ""));
  const on = (d: string) => events.filter((e) => e.date <= d && d <= (e.end ?? e.date));
  const shift = (k: number) => setMonth(iso(new Date(y, m - 1 + k, 1)).slice(0, 7));
  const pick = (d: string) => { setSelected(d); setMonth(d.slice(0, 7)); };

  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const d = addDays(selected, step);
    pick(d);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-day="${d}"]`)?.focus());
  };

  const remove = async (e: CalendarEvent) => {
    if (!confirm((e.shared ? t.confirmShared : t.confirm)(e.title))) return true;
    if (e.owner && e.owner !== account?.id) {
      try { await (await import("@/lib/sync")).removeEvent(e.id); } catch { return false; }
    }
    deleteEvent(e.id);
    setEditing(null);
    return true;
  };

  const row = (e: CalendarEvent) => (
    <EventRow
      key={e.id} event={e} sub={e.end && t.range(dayMonth(e.date, loc), dayMonth(e.end, loc))}
      right={<span className="ev-side">{e.time && <span className="mut num">{e.time.replace(/^0/, "")}</span>}{canEdit(e, account) && <button type="button" className="plain" aria-label={`${t.edit}: ${e.title}`} onClick={() => setEditing(e)}><I k="pen" size={18} /></button>}</span>}
    >
      {e.note && <span className="ev-note">{e.note}</span>}
    </EventRow>
  );

  // Mobil: zoznam dní, v ktorých niečo je. Viacdňová udalosť je pri prvom dni, ktorý ešte trvá.
  const from = month === today.slice(0, 7) ? today : first;
  const agenda = (a: string, b: string) => {
    const days = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      const d = e.date < a && (e.end ?? e.date) >= a ? a : e.date;
      if (d >= a && d <= b) days.set(d, [...(days.get(d) ?? []), e]);
    }
    return [...days].sort(([x], [z]) => x.localeCompare(z));
  };
  const earlier = from > first ? agenda(first, addDays(from, -1)).map(([d, l]) => [d, l.filter((e) => (e.end ?? e.date) < from)] as const).filter(([, l]) => l.length) : [];
  const days = (list: readonly (readonly [string, CalendarEvent[]])[]) => (
    <ol className="agenda-days">
      {list.map(([d, l]) => (
        <li key={d}>
          <p className={d === today ? "today" : ""}><b className="num">{parse(d).getDate()}</b><span>{d === today ? t.today.toLowerCase() : parse(d).toLocaleDateString(loc, { weekday: "long" })}</span></p>
          <ul className="events">{l.map(row)}</ul>
        </li>
      ))}
    </ol>
  );
  const now = agenda(from, last), isNew = !!editing && !s.events.some((e) => e.id === editing.id), week = teachingWeek(today);

  return (
    <>
      <div className="cal-head">
        <div>
          <h1 aria-live="polite">{monthName(y, m - 1, loc)}</h1>
          <p className="status">{all.todayIs(fullDate(today, loc))}{week && `, ${t.weekNo(week)}`}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn ghost square" aria-label={t.prev} onClick={() => shift(-1)}><ChevronLeft /></button>
          <button type="button" className="btn ghost" onClick={() => pick(today)}>{t.today}</button>
          <button type="button" className="btn ghost square" aria-label={t.next} onClick={() => shift(1)}><ChevronRight /></button>
          <button type="button" className="btn" onClick={() => setEditing(blank(selected.slice(0, 7) === month ? selected : first))}><I k="plus" /><span>{t.add}</span></button>
        </div>
      </div>

      <div className="choice filters" role="group" aria-label={t.filter}>
        {(["all", ...(cloud ? ["shared"] : []), "mine", "school"] as Filter[]).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f !== "all" && <I k={f === "shared" ? "people" : f === "mine" ? "lock" : "school"} size={18} />}{t.filters[f]}</button>
        ))}
      </div>

      <div className="calendar">
        <div className="month">
          <div className="grid" onKeyDown={onKey}>
            <span className="dow wk">{t.week}</span>
            {all.days.map((d) => <span key={d} className="dow">{d}</span>)}
            {Array.from({ length: weeks }, (_, w) => {
              const monday = addDays(start, w * 7), no = teachingWeek(monday);
              return [
                <span key={`w${monday}`} className="wk-no num" title={no ? t.weekNo(no) : undefined}>{no ? `${no}.` : ""}</span>,
                ...Array.from({ length: 7 }, (_, i) => {
                  const d = addDays(monday, i), list = on(d);
                  const cls = [d.slice(0, 7) !== month && "other", d === today && "today", d === selected && "selected"].filter(Boolean).join(" ");
                  return (
                    <button
                      key={d} type="button" data-day={d} className={`day ${cls}`} aria-pressed={d === selected} aria-current={d === today ? "date" : undefined} tabIndex={d === selected || (selected.slice(0, 7) !== month && d === first) ? 0 : -1}
                      aria-label={`${fullDate(d, loc)}${list.length ? `: ${list.map(title).join(", ")}` : ""}`} onClick={() => pick(d)}
                    >
                      <span className="num">{parse(d).getDate()}</span>
                      {s.activity[d] && <i className="studied" title={t.studied} />}
                      {list.slice(0, 2).map((e) => (
                        <span key={e.id} className={`ev ${sortOf(e)} ${e.end ? "range" : ""}`}>{!e.end || e.date === d || i === 0 ? title(e) : " "}</span>
                      ))}
                      {list.length > 2 && <span className="more">+{list.length - 2}</span>}
                    </button>
                  );
                }),
              ];
            })}
          </div>
          <p className="legend"><span><i className="studied" />{t.studied}</span></p>
        </div>

        <div className="agenda">
          {earlier.length > 0 && <details><summary>{t.earlier}</summary><div>{days(earlier)}</div></details>}
          {now.length ? days(now) : <p className="mut">{t.emptyMonth}</p>}
        </div>

        <div className="day-side">
          <section className="card day-panel">
            <h2>{longDay(selected, loc)}</h2>
            {on(selected).length ? <ul className="events">{on(selected).map(row)}</ul> : <p className="mut">{t.empty}</p>}
            {s.activity[selected] && <p className="mut">{t.steps(s.activity[selected])}</p>}
            <button type="button" className="btn ghost" onClick={() => setEditing(blank(selected))}><I k="plus" />{t.addDay}</button>
          </section>
          {account && <p className="mut">{t.about}</p>}
        </div>
      </div>

      {editing && (
        <Dialog title={isNew ? t.newTitle : t.editTitle} onClose={() => setEditing(null)}>
          <EventForm key={editing.id} event={editing} isNew={isNew} onSaved={(d) => { pick(d); setEditing(null); }} onRemove={() => remove(editing)} />
          {!isNew && editing.shared && <p className="mut">{t.sharedBy(personName(account, editing.owner))}</p>}
        </Dialog>
      )}
    </>
  );
}

export function Calendar() {
  const today = useToday();
  return today ? <Month today={today} /> : <div className="calendar-wait" />;
}
