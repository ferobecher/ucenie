import { Atkinson_Hyperlegible_Next, Instrument_Sans } from "next/font/google";
import "katex/dist/katex.min.css";
import "@/app/globals.css";
import type { Lang } from "@/i18n";
import { Footer } from "./Footer";
import { Header, Tabs } from "./Header";
import { LangProvider } from "./LangProvider";
import { Sync } from "./Sync";

const body = Atkinson_Hyperlegible_Next({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-body" });
const head = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-head" });

const theme = `try{var t=localStorage.getItem("ucenie-tema");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export function Shell({ lang, detect, children }: { lang: Lang; detect?: boolean; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${body.variable} ${head.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <LangProvider lang={lang} detect={detect}>
          <Header />
          <main id="obsah">{children}</main>
          <Footer />
          <Tabs />
          <Sync />
        </LangProvider>
      </body>
    </html>
  );
}
