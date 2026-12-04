import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/Shell";
import { dict, type Lang, langs } from "@/i18n";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const t = dict((await params).lang as Lang);
  return { title: { default: t.siteTitle, template: `%s | ${t.site}` }, description: t.siteAbout };
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#111418" }],
};

export default async function Layout({ children, params }: Props) {
  return <Shell lang={(await params).lang as Lang}>{children}</Shell>;
}
