import "server-only";
import fs from "node:fs";
import path from "node:path";
import katex from "katex";
import { type HTMLElement, NodeType, parse } from "node-html-parser";
import { subjectContent } from "@/content/subjects";
import { videos } from "@/content/videos";
import type { Lang } from "@/i18n";
import { outline } from "@/i18n/outlines";
import type { CellSpec } from "@/components/Cell";
import { drawing } from "./drawings";
import { vecSvg } from "./vec";
import { parsePhase, type PhaseSpec } from "./phase";
import { parsePlot, type PlotSpec } from "./plot";
import { type TaskName, taskNames } from "./tasks";

/**
 * Číta kapitoly z content/subjects/<predmet>/<kapitola>.html, preklady z podpriečinkov cs a en.
 * Formát je opísaný v CLAUDE.md. Chyba v obsahu zhodí build, takže sa rozbitá kapitola nenasadí.
 */
export type Question = { id: string; correct: string; text: string; options: { value: string; html: string }[]; why?: string };
export type ExamItem = { html: string; max: number; after?: string; theory?: { correct: string[]; options: { value: string; html: string }[] } };
export type Block =
  | { type: "html"; html: string }
  | { type: "quiz"; batch: boolean; questions: Question[] }
  | { type: "plot"; spec: PlotSpec }
  | { type: "phase"; spec: PhaseSpec }
  | { type: "cell"; spec: CellSpec }
  | { type: "task"; name: TaskName; caption?: string }
  | { type: "variants"; variants: { name: string; html: string }[] }
  | { type: "exam"; minutes: number; pass: number; items: ExamItem[] };

const file = (lang: Lang, subject: string, chapter: string) => path.join(process.cwd(), "content/subjects", subject, lang === "sk" ? "" : lang, `${chapter}.html`);
export const hasBody = (subject: string, chapter: string) => fs.existsSync(file("sk", subject, chapter));
export const isTranslated = (lang: Lang, subject: string, chapter: string) => fs.existsSync(file(lang, subject, chapter));

const unescape = (s: string) => s.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

const cache = new Map<string, Block[]>();

/** Čo musí mať preklad rovnaké ako originál, aby uložené odpovede a body platili vo všetkých jazykoch. */
const shape = (blocks: Block[]) =>
  JSON.stringify(blocks.map((b) =>
    b.type === "quiz" ? b.questions.map((q) => [q.id, q.correct, q.options.map((o) => o.value)])
    : b.type === "exam" ? [b.minutes, b.pass, b.items.map((i) => [i.max, i.theory?.correct, i.theory?.options.map((o) => o.value)])]
    : b.type === "plot" ? b.spec.f.map((f) => f.e)
    : b.type === "phase" ? [b.spec.d, b.spec.c, b.spec.t, b.spec.fill]
    : b.type === "cell" ? [b.spec.h, b.spec.u]
    : b.type === "task" ? b.name
    : b.type === "variants" ? b.variants.length : "html"));

/** Kapitola v danom jazyku. Keď preklad chýba, vráti slovenský originál. */
export function chapterBlocks(lang: Lang, subject: string, chapter: string): Block[] | null {
  if (!hasBody(subject, chapter)) return null;
  if (lang !== "sk" && !isTranslated(lang, subject, chapter)) return chapterBlocks("sk", subject, chapter);
  const where = `${subject}/${lang === "sk" ? "" : `${lang}/`}${chapter}`;
  if (cache.has(where)) return cache.get(where)!;

  // Vzorce najprv vybrať: obsahujú < a &, ktoré by HTML parser pokazil.
  const math: string[] = [];
  const raw = fs.readFileSync(file(lang, subject, chapter), "utf8").replace(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g, (_, inline, display) => {
    const tex = unescape(inline ?? display);
    let html: string;
    try {
      html = katex.renderToString(tex, { displayMode: display !== undefined, throwOnError: true, strict: "ignore" });
    } catch (e) {
      throw new Error(`${where}: chybný vzorec ${tex}\n${(e as Error).message}`);
    }
    if (inline !== undefined && tex.includes("\\begin")) html = `<span class="mx-scroll">${html}</span>`;
    math.push(html);
    return `@@M${math.length - 1}@@`;
  }).replace(/(\d) (?=°C|%)/g, "$1&nbsp;").replace(/% (?=[A-Z][a-z]?\b)/g, "%&nbsp;")
    .replaceAll('href="/predmet/', `href="/${lang}/predmet/`);
  const fill = (s: string) => s.replace(/@@M(\d+)@@/g, (_, i) => math[+i]).trim();

  const options = (el: HTMLElement) =>
    el.querySelectorAll("label").map((l) => {
      const input = l.querySelector("input");
      const value = input?.getAttribute("value");
      if (!input || !value) throw new Error(`${where}: odpoveď bez <input value>`);
      input.remove();
      return { value, html: fill(l.innerHTML) };
    });

  const question = (el: HTMLElement): Question => {
    const id = el.getAttribute("data-id"), correct = el.getAttribute("data-a"), text = el.querySelector(".qt");
    if (!id || !correct || !text) throw new Error(`${where}: otázke chýba data-id, data-a alebo .qt`);
    const why = el.querySelector(".why");
    const q = { id, correct, text: fill(text.innerHTML), options: options(el), why: why ? fill(why.innerHTML) : undefined };
    if (!q.options.some((o) => o.value === correct)) throw new Error(`${where}: otázka ${id} nemá správnu odpoveď medzi možnosťami`);
    return q;
  };

  const examItem = (li: HTMLElement): ExamItem => {
    const max = Number(li.getAttribute("data-points"));
    if (!max) throw new Error(`${where}: príkladu v simulácii chýba data-points`);
    const th = li.querySelector(".theory");
    if (!th) return { html: fill(li.innerHTML), max };
    const theory = { correct: (th.getAttribute("data-correct") ?? "").split(","), options: options(th) };
    const [html, after] = li.innerHTML.split(th.outerHTML);
    return { html: fill(html), after: fill(after ?? ""), max, theory };
  };

  const blocks: Block[] = [];
  let buffer = "";
  const caption = (el: HTMLElement) => { const c = el.querySelector("figcaption"); return c ? fill(c.innerHTML) : undefined; };
  const flush = () => {
    if (buffer.trim()) blocks.push({ type: "html", html: fill(buffer) });
    buffer = "";
  };
  for (const node of parse(raw).childNodes) {
    const el = node.nodeType === NodeType.ELEMENT_NODE ? (node as HTMLElement) : null;
    if (el?.classList.contains("quiz")) {
      flush();
      blocks.push({ type: "quiz", batch: el.getAttribute("data-mode") === "batch", questions: el.querySelectorAll(".q").map(question) });
    } else if (el?.classList.contains("plot")) {
      flush();
      try {
        const spec = parsePlot((k) => el.getAttribute(`data-${k}`));
        spec.caption = caption(el);
        for (const x of spec.f) if (x.label) x.label = fill(x.label);
        blocks.push({ type: "plot", spec });
      } catch (e) {
        throw new Error(`${where}: graf ${(e as Error).message}`);
      }
    } else if (el?.classList.contains("phase")) {
      flush();
      blocks.push({ type: "phase", spec: { ...parsePhase((k) => el.getAttribute(`data-${k}`)), caption: caption(el) } });
    } else if (el?.classList.contains("cell")) {
      flush();
      const index = (k: string) => {
        const v = el.getAttribute(`data-${k}`)?.split(",").map(Number);
        if (v && (v.length !== 3 || v.some((n) => !Number.isInteger(n) || Math.abs(n) > 5))) throw new Error(`${where}: data-${k} majú byť tri celé čísla od -5 do 5`);
        return v as CellSpec["h"];
      };
      blocks.push({ type: "cell", spec: { h: index("h"), u: index("u"), caption: caption(el) } });
    } else if (el?.classList.contains("task")) {
      flush();
      const name = taskNames.find((n) => n === el.getAttribute("data-n"));
      if (!name) throw new Error(`${where}: neznáma úloha ${el.getAttribute("data-n")}`);
      blocks.push({ type: "task", name, caption: caption(el) });
    } else if (el?.classList.contains("drawing")) {
      const svg = drawing(el.getAttribute("data-n") ?? "", lang), text = el.querySelector("figcaption")?.toString() ?? "";
      if (!svg) throw new Error(`${where}: neznámy obrázok ${el.getAttribute("data-n")}`);
      buffer += `<figure class="drawing">${svg}${text}</figure>`;
    } else if (el?.classList.contains("vec")) {
      const kids = el.childNodes.filter((n): n is HTMLElement => n.nodeType === NodeType.ELEMENT_NODE && (n as HTMLElement).hasAttribute("data-items"));
      const text = el.querySelector("figcaption")?.toString() ?? "";
      buffer += `<figure class="drawing vec">${vecSvg(el, kids, where)}${text}</figure>`;
    } else if (el?.classList.contains("variants")) {
      flush();
      blocks.push({ type: "variants", variants: el.querySelectorAll(".sheet").map((s) => ({ name: s.getAttribute("data-name") ?? "", html: fill(s.innerHTML) })) });
    } else if (el?.classList.contains("exam")) {
      flush();
      blocks.push({
        type: "exam", minutes: Number(el.getAttribute("data-minutes")), pass: Number(el.getAttribute("data-pass")),
        items: el.childNodes.filter((n): n is HTMLElement => n.nodeType === NodeType.ELEMENT_NODE).map(examItem),
      });
    } else buffer += node.toString();
  }
  flush();

  const ids = blocks.flatMap((b) => (b.type === "quiz" ? b.questions.map((q) => q.id) : []));
  if (new Set(ids).size !== ids.length) throw new Error(`${where}: dve otázky majú rovnaké data-id`);
  if (lang !== "sk" && shape(blocks) !== shape(chapterBlocks("sk", subject, chapter)!))
    throw new Error(`${where}: preklad má iné otázky, odpovede alebo body ako slovenský originál`);
  cache.set(where, blocks);
  return blocks;
}

export const questionIds = (subject: string, chapter: string) =>
  (chapterBlocks("sk", subject, chapter) ?? []).flatMap((b) => (b.type === "quiz" ? b.questions.map((q) => q.id) : []));

/** Ľahký prehľad kapitol pre klientské komponenty. */
export type ChapterInfo = { slug: string; n: number; title: string; ready: boolean; questions: string[]; topics: number; video: boolean; tag?: "z1" | "z2" | "sk" };
export type SubjectInfo = { weekly: boolean; chapters: ChapterInfo[]; extras: { slug: string; title: string; about: string }[] };

export function subjectInfo(lang: Lang, slug: string): SubjectInfo | null {
  const c = outline(lang, slug);
  if (!c) return null;
  return {
    weekly: !!c.weekly,
    chapters: c.chapters.map((x, i) => ({
      slug: x.slug, n: i + 1, title: x.title, ready: hasBody(slug, x.slug), questions: questionIds(slug, x.slug), topics: x.topics.length, video: !!videos[`${slug}/${x.slug}`], tag: x.tag,
    })),
    extras: c.extras ?? [],
  };
}

export const allInfo = (lang: Lang) =>
  Object.fromEntries(Object.keys(subjectContent).map((slug) => [slug, subjectInfo(lang, slug)!])) as Record<string, SubjectInfo>;
