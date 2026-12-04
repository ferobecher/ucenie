import type { Metadata } from "next";
import { Plan } from "@/components/Plan";
import { programme } from "@/content/plan";
import { allInfo } from "@/lib/content";

export const metadata: Metadata = { title: "Predmety" };

export default function Page() {
  return (
    <div className="wrap page">
      <h1>Predmety</h1>
      <p className="lead">{programme.name}, 6 semestrov. Zoznam je podľa <a href={programme.planUrl}>študijného plánu 2025/2026 v Edisone</a>; ak sa tvoj plán líši, platí Edison.</p>
      <Plan info={allInfo()} />
    </div>
  );
}
