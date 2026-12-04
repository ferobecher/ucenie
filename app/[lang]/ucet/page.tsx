import type { Metadata } from "next";
import { AccountPage } from "@/components/Account";
import { dict, type Lang } from "@/i18n";
import { allInfo } from "@/lib/content";

type Props = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: dict((await params).lang as Lang).account });

export default async function Page({ params }: Props) {
  return <AccountPage info={allInfo((await params).lang as Lang)} />;
}
