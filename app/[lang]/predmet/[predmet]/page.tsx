import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/Link";
import { Attempts, ChapterList, Points, SubjectDone } from "@/components/SubjectView";
import { Upcoming } from "@/components/Upcoming";
import { allSubjects, edisonUrl, semesterOf, subjectBySlug } from "@/content/plan";
import { dict, type Lang, name } from "@/i18n";
import { outline } from "@/i18n/outlines";
import { subjectInfo } from "@/lib/content";

type Props = { params: Promise<{ lang: string; predmet: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => allSubjects.map((s) => ({ predmet: s.slug }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, predmet } = await params;
  return { title: name(lang as Lang, subjectBySlug(predmet)?.name ?? "") };
};

export default async function Page({ params }: Props) {
  const { predmet, ...p } = await params;
  const lang = p.lang as Lang, t = dict(lang);
  const sub = subjectBySlug(predmet);
  if (!sub) notFound();
  const content = outline(lang, predmet), info = subjectInfo(lang, predmet);
  return (
    <div className="wrap wide page">
      <p className="crumbs"><Link href={`/plan#s${semesterOf(predmet).n}`}>{t.semester(semesterOf(predmet).n)}</Link></p>
      <h1>{name(lang, sub.name)}</h1>
      <p className="status">{t.credits(sub.credits)}, {name(lang, sub.finish)}. {info && <><SubjectDone subject={predmet} info={info} />.</>}</p>
      <p className="lead">{content?.about ?? t.subject.noOutline}</p>
      <p className="facts"><span>{sub.code}</span><span>{t.subject.hours(sub.hours)}</span><a href={edisonUrl(sub.code)}>{t.subject.edison}</a></p>

      <div className="subject-cols">
        {info && <section><h2>{t.subject.chapters}</h2><ChapterList subject={predmet} info={info} /></section>}
        <div className="home-side">
          {content?.assessments && (
            <section><h2>{t.subject.points}</h2><Points subject={predmet} assessments={content.assessments} min={content.min} /></section>
          )}
          {info && info.extras.length > 0 && (
            <section>
              <h2>{t.subject.before}</h2>
              <ul className="extras">
                {info.extras.map((x) => <li key={x.slug}><Link href={`/predmet/${predmet}/${x.slug}`}>{x.title}</Link><span className="mut">{x.about}</span></li>)}
              </ul>
              <Attempts subject={predmet} />
            </section>
          )}
          <section>
            <h2>{t.subject.dates}</h2>
            <Upcoming subject={predmet} empty={t.subject.noDates} />
            <p><Link href={`/kalendar?predmet=${predmet}`}>{t.cal.add}</Link></p>
          </section>
        </div>
      </div>
    </div>
  );
}
