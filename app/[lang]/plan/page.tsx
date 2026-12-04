import type { Metadata } from "next";
import { Plan } from "@/components/Plan";
import { programme } from "@/content/plan";
import { dict, type Lang, name } from "@/i18n";
import { allInfo } from "@/lib/content";

type Props = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: dict((await params).lang as Lang).subjects });

export default async function Page({ params }: Props) {
  const lang = (await params).lang as Lang, t = dict(lang);
  const [before, link, after] = t.plan.lead;
  return (
    <div className="wrap page">
      <h1>{t.subjects}</h1>
      <p className="lead">{name(lang, programme.name)}, {before}<a href={programme.planUrl}>{link}</a>{after}</p>
      <Plan info={allInfo(lang)} />
    </div>
  );
}
