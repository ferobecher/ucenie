import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoneButton, Rail, Topics, Visit } from "@/components/ChapterTools";
import { Exam } from "@/components/Exam";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import Link from "@/components/Link";
import { NotesSection } from "@/components/notes/NotesSection";
import { Plot } from "@/components/Plot";
import { Phase } from "@/components/Phase";
import { Cell } from "@/components/Cell";
import { Quiz } from "@/components/Quiz";
import { Task } from "@/components/tasks/Task";
import { Variants } from "@/components/Variants";
import { Videos } from "@/components/Videos";
import { subjectBySlug } from "@/content/plan";
import { subjectContent } from "@/content/subjects";
import { pageSources } from "@/content/sources";
import { videos } from "@/content/videos";
import { dict, type Lang, name } from "@/i18n";
import { outline } from "@/i18n/outlines";
import { type Block, chapterBlocks, isTranslated, subjectInfo } from "@/lib/content";

type Props = { params: Promise<{ lang: string; predmet: string; kapitola: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.entries(subjectContent).flatMap(([predmet, c]) => [...c!.chapters, ...(c!.extras ?? [])].map((x) => ({ predmet, kapitola: x.slug })));

const find = (lang: Lang, predmet: string, kapitola: string) => {
  const c = outline(lang, predmet);
  const chapter = c?.chapters.find((x) => x.slug === kapitola), extra = c?.extras?.find((x) => x.slug === kapitola);
  return { chapter, title: chapter?.title ?? extra?.title };
};
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, predmet, kapitola } = await params;
  return { title: `${find(lang as Lang, predmet, kapitola).title} (${subjectBySlug(predmet)?.abbr})` };
};

const render = (b: Block, i: number, key: string) => {
  switch (b.type) {
    case "html": return <div key={i} dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "plot": return <Plot key={i} spec={b.spec} />;
    case "phase": return <Phase key={i} spec={b.spec} />;
    case "cell": return <Cell key={i} spec={b.spec} />;
    case "task": return <Task key={i} name={b.name} caption={b.caption} />;
    case "quiz": return <Quiz key={i} chapter={key} questions={b.questions} batch={b.batch} />;
    case "variants": return <Variants key={i} variants={b.variants} />;
    case "exam": return <Exam key={i} chapter={key} minutes={b.minutes} pass={b.pass} items={b.items} />;
  }
};

/** Video a poznámky patria za výklad, teda pred nadpis prvého testu. Bez testu idú na koniec. */
function splitForVideo(blocks: Block[]): [Block[], Block[]] {
  const at = blocks.findIndex((b) => b.type === "quiz"), before = blocks[at - 1];
  if (at < 0) return [blocks, []];
  if (before?.type !== "html") return [blocks.slice(0, at), blocks.slice(at)];
  const cut = before.html.lastIndexOf("<h3");
  if (cut < 0) return [blocks.slice(0, at), blocks.slice(at)];
  const part = (html: string): Block[] => (html.trim() ? [{ type: "html", html }] : []);
  return [[...blocks.slice(0, at - 1), ...part(before.html.slice(0, cut))], [...part(before.html.slice(cut)), ...blocks.slice(at)]];
}

export default async function Page({ params }: Props) {
  const { predmet, kapitola, ...p } = await params;
  const lang = p.lang as Lang, t = dict(lang);
  const sub = subjectBySlug(predmet), info = subjectInfo(lang, predmet);
  const { chapter, title } = find(lang, predmet, kapitola);
  if (!sub || !info || !title) notFound();
  const key = `${predmet}/${kapitola}`, blocks = chapterBlocks(lang, predmet, kapitola), list = videos[key];
  const used = blocks && sub.edison && pageSources(lang, predmet, kapitola);
  const [explain, rest] = splitForVideo(blocks ?? []);
  const order = [...info.chapters, ...info.extras], at = order.findIndex((x) => x.slug === kapitola);
  const prev = order[at - 1], next = order[at + 1];
  return (
    <div className="wrap wide reading">
      {blocks && <Visit chapter={key} />}
      <Rail subject={predmet} name={name(lang, sub.name)} chapters={info.chapters} extras={info.extras} current={kapitola} />
      <article className="page">
        <p className="crumbs"><Link href={`/predmet/${predmet}`}>{name(lang, sub.name)}</Link></p>
        <h1>{title.replace("Fe-C", "Fe\u2011C")}</h1>
        {chapter && <p className="mut">{(info.weekly ? t.chapter.week : t.chapter.chapter)(at + 1)}{chapter.note && `. ${chapter.note}`}</p>}
        {used && <p className="mut used">{t.sources.page(used.names, used.own)}</p>}
        {blocks && list && <p><a href="#video">{t.video.title}</a></p>}
        {blocks && !isTranslated(lang, predmet, kapitola) && <p className="idea">{t.chapter.notTranslated}</p>}
        <div className="prose">
          {explain.map((b, i) => render(b, i, key))}
          {!blocks && chapter && (
            <>
              <p className="lead">{t.chapter.outlineOnly}</p>
              <Topics chapter={key} topics={chapter.topics} />
            </>
          )}
          {list && <Videos videos={list} />}
          {chapter && <NotesSection subject={predmet} chapter={kapitola} n={at + 1} weekly={info.weekly} />}
          {rest.map((b, i) => render(b, i, key))}
        </div>
        {chapter && <div className="finish"><DoneButton chapter={key} /></div>}
        <nav className="pager" aria-label={t.chapter.more}>
          {prev ? <Link href={`/predmet/${predmet}/${prev.slug}`}><ChevronLeft />{prev.title}</Link> : <span />}
          {next && <Link href={`/predmet/${predmet}/${next.slug}`}>{next.title}<ChevronRight /></Link>}
        </nav>
      </article>
    </div>
  );
}
