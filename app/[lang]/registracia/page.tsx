import type { Metadata } from "next";
import { Register } from "@/components/Auth";
import { dict, type Lang } from "@/i18n";

type Props = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: dict((await params).lang as Lang).auth.register });

export default function Page() {
  return <Register />;
}
