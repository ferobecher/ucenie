import { semesters } from "@/content/plan";
import { daysBetween } from "./dates";

/** Semester, v ktorom práve si: posledný, ktorého výučba sa už začala. */
export const currentSemester = (today: string | null) =>
  [...semesters].reverse().find((s) => s.teaching && today && s.teaching[0] <= today) ?? semesters[0];

/** Výučba prvého semestra sa ešte nezačala, je čas na prípravu. */
export const beforeStart = (today: string | null) => !!today && today < semesters[0].teaching![0];

/** Číslo výučbového týždňa, alebo null mimo výučby. */
export const teachingWeek = (date: string) => {
  const sem = semesters.find((s) => s.teaching && s.teaching[0] <= date && date <= s.teaching[1]);
  return sem ? Math.floor(daysBetween(sem.teaching![0], date) / 7) + 1 : null;
};
