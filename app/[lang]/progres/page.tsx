import type { Metadata } from "next";
import { Progress } from "@/components/Progress";
import { dict, type Lang } from "@/i18n";
import { allInfo } from "@/lib/content";

type Props = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: dict((await params).lang as Lang).progress });

export default async function Page({ params }: Props) {
  const lang = (await params).lang as Lang;
  return <div className="wrap page"><h1>{dict(lang).progress}</h1><Progress info={allInfo(lang)} /></div>;
}
