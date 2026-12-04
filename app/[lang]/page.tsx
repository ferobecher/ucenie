import { Home } from "@/components/Home";
import type { Lang } from "@/i18n";
import { allInfo } from "@/lib/content";

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <Home info={allInfo((await params).lang as Lang)} />;
}
