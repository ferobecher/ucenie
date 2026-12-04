import type { Metadata } from "next";
import { Calendar } from "@/components/Calendar";
import { Today } from "@/components/Today";
import { calendarSource } from "@/content/calendar";
import { dict, type Lang } from "@/i18n";

type Props = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: dict((await params).lang as Lang).calendar });

export default async function Page({ params }: Props) {
  const t = dict((await params).lang as Lang);
  const [before, link, after] = t.cal.source;
  return (
    <div className="wrap wide page">
      <h1>{t.calendar}</h1>
      <Today />
      <Calendar />
      <p className="mut">{before}<a href={calendarSource}>{link}</a>{after}</p>
    </div>
  );
}
