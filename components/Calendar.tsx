"use client";

import { useEffect, useRef, useState } from "react";
import { officialEvents } from "@/content/calendar";
import { semesters, subjectBySlug } from "@/content/plan";
import { addDays, dayMonth, fullDate, iso, monthName, parse, plural, weekday } from "@/lib/dates";
import { teachingWeek } from "@/lib/semester";
import { deleteEvent, saveEvent, useStore, useToday } from "@/lib/store";
import type { CalendarEvent, EventKind } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "./icons";

const kinds: Record<EventKind, string> = { skuska: "Skúška", zapocet: "Zápočet", odovzdanie: "Odovzdanie", ucenie: "Učenie", ine: "Iné" };
const days = ["Po", "Ut", "St", "Št", "Pi", "So", "Ne"];
const isOfficial = (e: CalendarEvent) => e.id.startsWith("fmt-");

function EventForm({ event, onClose }: { event: CalendarEvent; onClose: (date?: string) => void }) {
  const [e, set] = useState(event);
  const [error, setError] = useState("");
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => first.current?.focus(), []);
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!e.title.trim()) return setError("Napíš názov termínu.");
    if (!e.date) return setError("Vyber dátum.");
    if (e.end && e.end < e.date) return setError("Koniec je skôr ako začiatok.");
    saveEvent({ ...e, title: e.title.trim(), end: e.end && e.end !== e.date ? e.end : undefined, time: e.time || undefined, subject: e.subject || undefined, note: e.note?.trim() || undefined });
    onClose(e.date);
  };
  return (
    <form className="event-form" onSubmit={submit} noValidate>
      <label className="full">Názov<input ref={first} value={e.title} onChange={(x) => set({ ...e, title: x.target.value })} placeholder="Skúška z lineárnej algebry" /></label>
      <label>Typ
        <select value={e.kind} onChange={(x) => set({ ...e, kind: x.target.value as EventKind })}>
          {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label>Predmet
        <select value={e.subject ?? ""} onChange={(x) => set({ ...e, subject: x.target.value })}>
          <option value="">Žiadny</option>
          {semesters.map((s) => <optgroup key={s.n} label={`${s.n}. semester`}>{s.subjects.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</optgroup>)}
        </select>
      </label>
      <label>Dátum<input type="date" value={e.date} onChange={(x) => set({ ...e, date: x.target.value })} /></label>
      <label>Čas<input type="time" value={e.time ?? ""} onChange={(x) => set({ ...e, time: x.target.value })} /></label>
      <label className="full">Koniec, ak trvá viac dní<input type="date" min={e.date} value={e.end ?? ""} onChange={(x) => set({ ...e, end: x.target.value })} /></label>
      <label className="full">Poznámka<textarea rows={2} value={e.note ?? ""} onChange={(x) => set({ ...e, note: x.target.value })} placeholder="Miestnosť, čo si priniesť" /></label>
      {error && <p className="error full" role="alert">{error}</p>}
      <div className="full actions">
        <button className="btn">Uložiť termín</button>
        <button type="button" className="btn ghost" onClick={() => onClose()}>Zrušiť</button>
      </div>
    </form>
  );
}

function Month({ today }: { today: string }) {
  const s = useStore();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const blank = (date: string, subject?: string): CalendarEvent => ({ id: crypto.randomUUID(), title: "", date, kind: "skuska", subject });

  useEffect(() => {
    const subject = new URLSearchParams(location.search).get("predmet");
    if (subject && subjectBySlug(subject)) setEditing(blank(today, subject));
    // len pri otvorení stránky
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [y, m] = month.split("-").map(Number);
  const first = `${month}-01`, start = addDays(first, -weekday(first));
  const last = iso(new Date(y, m, 0)), weeks = Math.ceil((weekday(first) + parse(last).getDate()) / 7);
  const events = [...officialEvents, ...s.events].sort((a, b) => Number(!!b.end) - Number(!!a.end) || (a.time ?? "").localeCompare(b.time ?? ""));
  const on = (d: string) => events.filter((e) => e.date <= d && d <= (e.end ?? e.date));
  const shift = (n: number) => setMonth(iso(new Date(y, m - 1 + n, 1)).slice(0, 7));
  const pick = (d: string) => { setSelected(d); setMonth(d.slice(0, 7)); setEditing(null); };

  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const d = addDays(selected, step);
    pick(d);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-day="${d}"]`)?.focus());
  };
  const studied = s.activity[selected];

  return (
    <div className="calendar">
      <div className="month">
        <div className="month-head">
          <h2 aria-live="polite">{monthName(y, m - 1)}</h2>
          <button type="button" className="btn ghost" onClick={() => pick(today)}>Dnes</button>
          <button type="button" className="plain" aria-label="Predchádzajúci mesiac" onClick={() => shift(-1)}><ChevronLeft /></button>
          <button type="button" className="plain" aria-label="Nasledujúci mesiac" onClick={() => shift(1)}><ChevronRight /></button>
        </div>
        <div className="grid" onKeyDown={onKey}>
          <span className="wk-no" aria-hidden="true" />
          {days.map((d) => <span key={d} className="dow">{d}</span>)}
          {Array.from({ length: weeks }, (_, w) => {
            const monday = addDays(start, w * 7), no = teachingWeek(monday);
            return [
              <span key={`w${monday}`} className="wk-no num" title={no ? `${no}. týždeň výučby` : undefined}>{no ? `${no}.` : ""}</span>,
              ...Array.from({ length: 7 }, (_, i) => {
                const d = addDays(monday, i), list = on(d);
                const cls = [d.slice(0, 7) !== month && "other", d === today && "today", d === selected && "selected"].filter(Boolean).join(" ");
                return (
                  <button
                    key={d} type="button" data-day={d} className={`day ${cls}`} aria-pressed={d === selected} tabIndex={d === selected || (selected.slice(0, 7) !== month && d === first) ? 0 : -1}
                    aria-label={`${fullDate(d)}${list.length ? `: ${list.map((e) => e.title).join(", ")}` : ""}`} onClick={() => pick(d)}
                  >
                    <span className="num">{parse(d).getDate()}</span>
                    {s.activity[d] && <i className="studied" title="V tento deň si sa učil" />}
                    {list.slice(0, 3).map((e) => (
                      <span key={e.id} className={`ev ${e.kind} ${e.end ? "range" : ""}`}>{!e.end || e.date === d || i === 0 ? e.title : "\u00a0"}</span>
                    ))}
                    {list.length > 3 && <span className="more">+{list.length - 3}</span>}
                  </button>
                );
              }),
            ];
          })}
        </div>
        <p className="legend">
          {Object.entries(kinds).map(([k, v]) => <span key={k}><i className={`dot ${k}`} />{v}</span>)}
          <span><i className="studied" />deň, keď si sa učil</span>
        </p>
      </div>

      <section className="day-panel">
        <h2>{fullDate(selected)}</h2>
        {studied && <p className="mut">V tento deň: {plural(studied, "krok", "kroky", "krokov")} v učení (odpovede a hotové kapitoly).</p>}
        {editing ? (
          <EventForm key={editing.id} event={editing} onClose={(d) => (d ? pick(d) : setEditing(null))} />
        ) : (
          <>
            {on(selected).length === 0 && <p className="mut">Na tento deň nemáš nič naplánované.</p>}
            <ul className="day-events">
              {on(selected).map((e) => (
                <li key={e.id}>
                  <b><i className={`dot ${e.kind}`} aria-hidden="true" />{e.title}</b>
                  <p className="mut">{[kinds[e.kind], e.time, e.end && `${dayMonth(e.date)} až ${dayMonth(e.end)}`, e.subject && subjectBySlug(e.subject)?.name, isOfficial(e) && "harmonogram FMT"].filter(Boolean).join(", ")}</p>
                  {e.note && <p>{e.note}</p>}
                  {!isOfficial(e) && (
                    <div className="actions">
                      <button type="button" className="link" onClick={() => setEditing(e)}>Upraviť</button>
                      <button type="button" className="link danger" onClick={() => confirm(`Zmazať termín „${e.title}“?`) && deleteEvent(e.id)}>Zmazať</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <button type="button" className="btn" onClick={() => setEditing(blank(selected))}>Pridať termín</button>
          </>
        )}
      </section>
    </div>
  );
}

export function Calendar() {
  const today = useToday();
  return today ? <Month today={today} /> : <div className="calendar-wait" />;
}
