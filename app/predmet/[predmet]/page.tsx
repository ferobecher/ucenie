import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Attempts, ChapterMatrix, Points } from "@/components/SubjectView";
import { Upcoming } from "@/components/Upcoming";
import { allSubjects, edisonUrl, semesterOf, subjectBySlug } from "@/content/plan";
import { subjectContent } from "@/content/subjects";
import { subjectInfo } from "@/lib/content";
import { plural } from "@/lib/dates";

type Props = { params: Promise<{ predmet: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => allSubjects.map((s) => ({ predmet: s.slug }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: subjectBySlug((await params).predmet)?.name });

export default async function Page({ params }: Props) {
  const { predmet } = await params;
  const sub = subjectBySlug(predmet);
  if (!sub) notFound();
  const content = subjectContent[predmet], info = subjectInfo(predmet);
  return (
    <div className="wrap wide page">
      <p className="crumbs"><Link href={`/plan#s${semesterOf(predmet).n}`}>{semesterOf(predmet).n}. semester</Link></p>
      <h1>{sub.name}</h1>
      <p className="lead">{content?.about ?? "Tento predmet zatiaľ nemá osnovu. Pribudne, keď sa k nemu dostaneš."}</p>
      <p className="facts">
        <span>{sub.code}</span><span>{plural(sub.credits, "kredit", "kredity", "kreditov")}</span><span>{sub.finish}</span><span>rozsah {sub.hours}</span>
        <a href={edisonUrl(sub.code)}>Predmet v Edisone</a>
      </p>

      {info && <section><h2 className="sr">Kapitoly</h2><ChapterMatrix subject={predmet} info={info} /></section>}

      {info && info.extras.length > 0 && (
        <section>
          <h2>Testy a opakovanie</h2>
          <Attempts subject={predmet} />
          <ul className="extras">
            {info.extras.map((x) => <li key={x.slug}><Link href={`/predmet/${predmet}/${x.slug}`}>{x.title}</Link><span className="mut">{x.about}</span></li>)}
          </ul>
        </section>
      )}

      <div className="home-cols">
        {content?.assessments && (
          <section>
            <h2>Moje body zo školy</h2>
            <Points subject={predmet} assessments={content.assessments} min={content.min} />
          </section>
        )}
        <section>
          <h2>Termíny</h2>
          <Upcoming subject={predmet} empty="K tomuto predmetu ešte nemáš žiadny termín." />
          <p><Link href={`/kalendar?predmet=${predmet}`}>Pridať termín</Link></p>
        </section>
      </div>
    </div>
  );
}
