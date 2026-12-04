import type { CalendarEvent } from "@/lib/types";

/** Harmonogram akademického roka 2026/2027, výber pre 1. ročník Bc. Každý rok sem doplň nový. */
export const calendarSource = "https://www.fmt.vsb.cz/cs/uchazec/harmonogram-akademickeho-roku/";

const e = (date: string, title: string, end?: string, kind: CalendarEvent["kind"] = "ine"): CalendarEvent => ({
  id: `fmt-${date}-${end ?? ""}-${kind}`, date, end, title, kind,
});

export const officialEvents: CalendarEvent[] = [
  e("2026-09-14", "Začiatok výučby v zimnom semestri"),
  e("2026-10-15", "Žiadosť o ubytovacie štipendium (júl až december)", "2026-10-31"),
  e("2026-12-12", "Posledný deň na udelenie zápočtov, koniec výučby", undefined, "zapocet"),
  e("2026-12-14", "Skúškové obdobie zimného semestra", "2027-02-06"),
  e("2026-12-24", "Vianočné prázdniny", "2027-01-03"),
  e("2027-02-06", "Posledný deň na klasifikované zápočty", undefined, "zapocet"),
  e("2027-02-08", "Zimné prázdniny", "2027-02-14"),
  e("2027-02-09", "Kontrola štúdia po 1. semestri"),
  e("2027-02-15", "Začiatok výučby v letnom semestri"),
  e("2027-04-01", "Žiadosť o ubytovacie štipendium (január až jún)", "2027-04-15"),
  e("2027-04-21", "Športový deň"),
  e("2027-05-15", "Koniec výučby v letnom semestri"),
  e("2027-05-17", "Skúškové obdobie letného semestra", "2027-06-26"),
  e("2027-06-28", "Letné prázdniny", "2027-08-31"),
  e("2027-07-02", "Kontrola štúdia po akademickom roku"),
];
