import { preparation, semesters, subjectBySlug } from "@/content/plan";
import type { ChapterInfo, SubjectInfo } from "./content";
import { beforeStart, currentSemester, teachingWeek } from "./semester";
import type { State } from "./store";

export type Info = Record<string, SubjectInfo>;
export const chapterKey = (subject: string, chapter: string) => `${subject}/${chapter}`;
export const href = (key: string) => `/predmet/${key}`;

export const doneCount = (s: State, subject: string, info?: SubjectInfo | null) =>
  info ? info.chapters.filter((c) => s.done[chapterKey(subject, c.slug)]).length : 0;

export function quizScore(s: State, key: string, questions: string[]) {
  const given = questions.map((q) => s.answers[`${key}/${q}`]).filter(Boolean);
  return { answered: given.length, ok: given.filter((a) => a.ok).length, total: questions.length };
}

/** Nájde kapitolu alebo test podľa kľúča predmet/kapitola. */
export function resolve(info: Info, key: string) {
  const [subject, slug] = key.split("/");
  const sub = subjectBySlug(subject), i = info[subject];
  const c = i?.chapters.find((x) => x.slug === slug);
  const title = c?.title ?? i?.extras.find((x) => x.slug === slug)?.title;
  return sub && title ? { key, subject: sub, title, n: c?.n } : null;
}

export const weekChapter = (info: SubjectInfo | undefined, today: string | null): ChapterInfo | undefined => {
  const w = today && info?.weekly ? teachingWeek(today) : null;
  return w ? info!.chapters[w - 1] : undefined;
};

/** Kam ťa má poslať tlačidlo na úvodnej stránke. */
export function nextUp(s: State, info: Info, today: string | null) {
  if (s.last && !s.done[s.last]) {
    const last = resolve(info, s.last);
    if (last) return { ...last, resumed: true };
  }
  const order = [...(beforeStart(today) ? [preparation] : []), currentSemester(today), ...semesters, preparation].flatMap((x) => x.subjects.map((y) => y.slug)).filter((x) => info[x]);
  const open = (slug: string, c?: ChapterInfo) => !!c?.ready && !s.done[chapterKey(slug, c.slug)];
  for (const slug of order) {
    const c = weekChapter(info[slug], today);
    if (open(slug, c)) return { ...resolve(info, chapterKey(slug, c!.slug))!, resumed: false };
  }
  for (const slug of order) {
    const c = info[slug].chapters.find((x) => open(slug, x));
    if (c) return { ...resolve(info, chapterKey(slug, c.slug))!, resumed: false };
  }
  return null;
}
