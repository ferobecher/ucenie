import "server-only";
import { subjectContent } from "@/content/subjects";
import type { SubjectContent } from "@/lib/types";
import type { Lang } from "./index";
import { cs } from "./outlines-cs";
import { en } from "./outlines-en";

/** Preklad osnovy jedného predmetu. Kľúče sú slugy zo slovenskej osnovy; čo chýba, ostane po slovensky. */
export type Outline = {
  about: string;
  chapters: Record<string, [title: string, topics: string, note?: string]>;
  extras?: Record<string, [title: string, about: string]>;
};
export type Outlines = Record<string, Outline | undefined>;

const all: Record<Lang, Outlines> = { sk: {}, cs, en };

export function outline(lang: Lang, subject: string): SubjectContent | undefined {
  const c = subjectContent[subject], t = all[lang][subject];
  if (!c || !t) return c;
  const unknown = [...Object.keys(t.chapters), ...Object.keys(t.extras ?? {})].filter((k) => ![...c.chapters, ...(c.extras ?? [])].some((x) => x.slug === k));
  if (unknown.length) throw new Error(`i18n/outlines-${lang}.ts: ${subject} nemá kapitolu ${unknown.join(", ")}`);
  return {
    ...c,
    about: t.about,
    chapters: c.chapters.map((x) => {
      const tr = t.chapters[x.slug];
      if (!tr) return x;
      const topics = tr[1].split(";").map((s) => s.trim());
      // Odškrtnuté témy sa ukladajú podľa poradia, preto musí počet sedieť.
      if (topics.length !== x.topics.length) throw new Error(`i18n/outlines-${lang}.ts: ${subject}/${x.slug} má iný počet tém ako slovenská osnova`);
      return { ...x, title: tr[0], topics, note: x.note && (tr[2] ?? x.note) };
    }),
    extras: c.extras?.map((x) => {
      const tr = t.extras?.[x.slug];
      return tr ? { ...x, title: tr[0], about: tr[1] } : x;
    }),
  };
}
