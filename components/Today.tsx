"use client";

import { fullDate } from "@/lib/dates";
import { teachingWeek } from "@/lib/semester";
import { useToday } from "@/lib/store";
import { useT } from "./LangProvider";

/** Dnešný dátum a týždeň výučby. Prepne sa sám o polnoci aj po prebudení zariadenia (useToday). */
export function Today() {
  const { t } = useT(), today = useToday();
  const week = today && teachingWeek(today);
  return <p className="today-line">{today ? <>{t.todayIs("")}<b>{fullDate(today, t.locale)}</b>{week && <span className="mut">{t.cal.weekNo(week)}</span>}</> : "\u00a0"}</p>;
}
