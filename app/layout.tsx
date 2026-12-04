import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Instrument_Sans } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Header } from "@/components/Header";

const body = Atkinson_Hyperlegible_Next({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-body" });
const head = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-head" });

export const metadata: Metadata = {
  title: { default: "Učenie: celé štúdium ako jedna matica", template: "%s | Učenie" },
  description: "Študijný zošit k programu Výpočtové technológie v materiálových vedách na VŠB-TUO: kapitoly, testy, kalendár a progres.",
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#111418" }],
};

const theme = `try{var t=localStorage.getItem("ucenie-tema");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sk" className={`${body.variable} ${head.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <Header />
        <main id="obsah">{children}</main>
        <footer className="wrap wide site-foot">
          <p>Výsledky sú uložené len v tomto prehliadači. Zálohu si stiahneš na stránke Progres.</p>
        </footer>
      </body>
    </html>
  );
}
