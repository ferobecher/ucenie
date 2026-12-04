"use client";

import { usePathname } from "next/navigation";
import { type Lang, langNames, langs } from "@/i18n";
import { useSaved } from "@/lib/store";
import { ChevronDown, Contrast } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";

function toggleTheme() {
  const el = document.documentElement;
  const dark = el.dataset.theme ? el.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  el.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("ucenie-tema", el.dataset.theme); } catch { /* téma platí len do zatvorenia */ }
}

/** Voľbu si pamätá cookie, podľa nej next.config.ts presmeruje adresy bez jazyka. */
const remember = (lang: Lang) => { document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`; };

export function Header() {
  const { lang, t } = useT();
  const saved = useSaved();
  // /sk/plan -> /plan; rovnaká stránka v inom jazyku sa líši len začiatkom adresy
  const path = (usePathname() ?? "").replace(/^\/(sk|cs|en)(?=\/|$)/, "");
  const links = [["/plan", t.subjects], ["/kalendar", t.calendar], ["/progres", t.progress]] as const;
  return (
    <>
      <a className="skip" href="#obsah">{t.skip}</a>
      <header className="site">
        <div className="wrap">
          <Link href="/" className="logo" aria-label={t.site}>{t.site[0]}<span>{t.site.slice(1)}</span></Link>
          <nav aria-label={t.mainNav}>
            {links.map(([to, label]) => {
              const on = path.startsWith(to) || (to === "/plan" && path.startsWith("/predmet"));
              return <Link key={to} href={to} aria-current={on ? "page" : undefined}>{label}</Link>;
            })}
          </nav>
          <button type="button" className="lang" popoverTarget="jazyk" aria-label={`${t.language}: ${langNames[lang]}`}>{lang.toUpperCase()}<ChevronDown /></button>
          <div id="jazyk" popover="auto" className="lang-menu">
            {langs.map((l) => (
              // obyčajný odkaz, aby sa celá stránka načítala v novom jazyku
              <a key={l} href={`/${l}${path}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} onClick={() => remember(l)}>{langNames[l]}</a>
            ))}
          </div>
          <button type="button" className="plain" onClick={toggleTheme} aria-label={t.theme}><Contrast /></button>
        </div>
      </header>
      {!saved && <p className="alert" role="alert">{t.saveFailed}</p>}
    </>
  );
}
