import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DoneButton, Rail, Topics, Visit } from "@/components/ChapterTools";
import { Exam } from "@/components/Exam";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { Quiz } from "@/components/Quiz";
import { Variants } from "@/components/Variants";
import { subjectBySlug } from "@/content/plan";
import { subjectContent } from "@/content/subjects";
import { type Block, chapterBlocks, subjectInfo } from "@/lib/content";

type Props = { params: Promise<{ predmet: string; kapitola: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.entries(subjectContent).flatMap(([predmet, c]) => [...c!.chapters, ...(c!.extras ?? [])].map((x) => ({ predmet, kapitola: x.slug })));

const find = (predmet: string, kapitola: string) => {
  const c = subjectContent[predmet];
  const chapter = c?.chapters.find((x) => x.slug === kapitola), extra = c?.extras?.find((x) => x.slug === kapitola);
  return { chapter, title: chapter?.title ?? extra?.title };
};
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { predmet, kapitola } = await params;
  return { title: `${find(predmet, kapitola).title} (${subjectBySlug(predmet)?.abbr})` };
};

const render = (b: Block, i: number, key: string) => {
  switch (b.type) {
    case "html": return <div key={i} dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "quiz": return <Quiz key={i} chapter={key} questions={b.questions} batch={b.batch} />;
    case "variants": return <Variants key={i} variants={b.variants} />;
    case "exam": return <Exam key={i} chapter={key} minutes={b.minutes} pass={b.pass} items={b.items} />;
  }
};

export default async function Page({ params }: Props) {
  const { predmet, kapitola } = await params;
  const sub = subjectBySlug(predmet), info = subjectInfo(predmet);
  const { chapter, title } = find(predmet, kapitola);
  if (!sub || !info || !title) notFound();
  const key = `${predmet}/${kapitola}`, blocks = chapterBlocks(predmet, kapitola);
  const order = [...info.chapters, ...info.extras], at = order.findIndex((x) => x.slug === kapitola);
  const prev = order[at - 1], next = order[at + 1];
  return (
    <div className="wrap wide reading">
      {blocks && <Visit chapter={key} />}
      <Rail subject={predmet} name={sub.name} chapters={info.chapters} extras={info.extras} current={kapitola} />
      <article className="page">
        <p className="crumbs"><Link href={`/predmet/${predmet}`}>{sub.name}</Link></p>
        <h1>{title}</h1>
        {chapter && <p className="mut">{info.weekly ? "Týždeň" : "Kapitola"} {at + 1}{chapter.note && `. ${chapter.note}`}</p>}
        <div className="prose">
          {blocks ? blocks.map((b, i) => render(b, i, key)) : chapter && (
            <>
              <p className="lead">Táto kapitola má zatiaľ len osnovu. Odškrtni si, čo už vieš.</p>
              <Topics chapter={key} topics={chapter.topics} />
            </>
          )}
        </div>
        {chapter && <div className="finish"><DoneButton chapter={key} /></div>}
        <nav className="pager" aria-label="Ďalšie kapitoly">
          {prev ? <Link href={`/predmet/${predmet}/${prev.slug}`}><ChevronLeft />{prev.title}</Link> : <span />}
          {next && <Link href={`/predmet/${predmet}/${next.slug}`}>{next.title}<ChevronRight /></Link>}
        </nav>
      </article>
    </div>
  );
}
