import type { Metadata } from "next";
import { Login } from "@/components/Auth";
import { dict, type Lang } from "@/i18n";

type Props = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: dict((await params).lang as Lang).auth.login });

export default function Page() {
  return <Login />;
}
