import type { Metadata } from "next";
import { Calendar } from "@/components/Calendar";
import { calendarSource } from "@/content/calendar";

export const metadata: Metadata = { title: "Kalendár" };

export default function Page() {
  return (
    <div className="wrap wide page">
      <h1>Kalendár</h1>
      <Calendar />
      <p className="mut">Školské termíny sú z <a href={calendarSource}>harmonogramu FMT 2026/2027</a>. Číslo vľavo je týždeň výučby.</p>
    </div>
  );
}
