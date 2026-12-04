"use client";

import { usePathname } from "next/navigation";
import { type Lang, langNames, langs } from "@/i18n";
import { useAccount } from "@/lib/account";
import { useSaved } from "@/lib/store";
import { cloud } from "@/lib/supabase";
import { setTheme } from "@/lib/theme";
import { Avatar } from "./Avatar";
import { ChevronDown, Contrast, I } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";

function toggleTheme() {
  const now = document.documentElement.dataset.theme;
  setTheme((now ? now === "dark" : matchMedia("(prefers-color-scheme: dark)").matches) ? "light" : "dark");
}

/** Voľbu si pamätá cookie, podľa nej next.config.ts presmeruje adresy bez jazyka. */
export const rememberLang = (lang: Lang) => { document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`; };

/** /sk/plan -> /plan; rovnaká stránka v inom jazyku sa líši len začiatkom adresy */
export const usePath = () => (usePathname() ?? "").replace(/^\/(sk|cs|en)(?=\/|$)/, "");
const isOn = (path: string, to: string) => (to === "/" ? path === "" : path.startsWith(to) || (to === "/plan" && path.startsWith("/predmet")));
/** Prihlásenie a registrácia sú samostatné stránky bez menu. */
export const isBare = (path: string) => path === "/prihlasenie" || path === "/registracia";

export function Header() {
  const { lang, t } = useT(), path = usePath(), saved = useSaved(), account = useAccount();
  const links = [["/plan", t.subjects], ["/kalendar", t.calendar], ["/poznamky", t.notesNav], ...(account ? [] : [["/progres", t.progress]])];
  return (
    <>
      <a className="skip" href="#obsah">{t.skip}</a>
      {!isBare(path) && (
        <header className="site">
          <div className="wrap wide">
            <Link href="/" className="logo" aria-label={t.site}>{t.site}</Link>
            <nav aria-label={t.mainNav}>
              {links.map(([to, label]) => <Link key={to} href={to} aria-current={isOn(path, to) ? "page" : undefined}>{label}</Link>)}
            </nav>
            <button type="button" className="lang" popoverTarget="jazyk" aria-label={`${t.language}: ${langNames[lang]}`}>{lang.toUpperCase()}<ChevronDown /></button>
            <div id="jazyk" popover="auto" className="lang-menu">
              {langs.map((l) => (
                // obyčajný odkaz, aby sa celá stránka načítala v novom jazyku
                <a key={l} href={`/${l}${path}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} onClick={() => rememberLang(l)}>{langNames[l]}</a>
              ))}
            </div>
            <button type="button" className="plain" onClick={toggleTheme} aria-label={t.theme}><Contrast /></button>
            {account ? <Link href="/ucet" className="who" aria-label={`${t.account}: ${account.name}`} aria-current={path === "/ucet" ? "page" : undefined}><Avatar name={account.name} /><span>{account.name}</span></Link>
              : cloud && <Link href="/prihlasenie" className={`who ${account === undefined ? "wait" : ""}`}>{t.login}</Link>}
          </div>
        </header>
      )}
      {!saved && <p className="alert" role="alert">{t.saveFailed}</p>}
    </>
  );
}

/** Spodné menu na mobile. */
export function Tabs() {
  const { t } = useT(), path = usePath();
  if (isBare(path)) return null;
  const me = ["/ucet", "/progres", "/poznamky"].some((p) => path.startsWith(p));
  const tabs = [["/", t.homeNav, "home"], ["/plan", t.subjects, "book"], ["/kalendar", t.calendar, "cal"], ["/ucet", t.me, "user"]] as const;
  return (
    <nav className="tabbar" aria-label={t.mainNav}>
      {tabs.map(([to, label, icon]) => <Link key={to} href={to} aria-current={(to === "/ucet" ? me : isOn(path, to)) ? "page" : undefined}><I k={icon} size={22} />{label}</Link>)}
    </nav>
  );
}
