import type { Assessment, Chapter } from "@/lib/types";
export type { SubjectContent } from "@/lib/types";

/** ch("slug", "Názov", "téma; téma; téma", { tag, note }) */
export const ch = (slug: string, title: string, topics: string, rest: Pick<Chapter, "tag" | "note"> = {}): Chapter => ({
  slug, title, topics: topics.split(";").map((t) => t.trim()), ...rest,
});

/** Najčastejšie hodnotenie: jeden zápočet a jedna skúška. */
export const credit = (max: number): Assessment => ({ id: "zapocet", name: "Zápočet", max, part: "zápočet" });
export const exam = (max: number): Assessment => ({ id: "skuska", name: "Skúška", max, part: "skúška" });
