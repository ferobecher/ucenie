"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSaved } from "@/lib/store";
import { Contrast } from "./icons";

const links = [
  ["/plan", "Predmety"],
  ["/kalendar", "Kalendár"],
  ["/progres", "Progres"],
] as const;

function toggleTheme() {
  const el = document.documentElement;
  const dark = el.dataset.theme ? el.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  el.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("ucenie-tema", el.dataset.theme); } catch { /* téma platí len do zatvorenia */ }
}

export function Header() {
  const path = usePathname();
  const saved = useSaved();
  return (
    <>
      <a className="skip" href="#obsah">Preskočiť na obsah</a>
      <header className="site">
        <div className="wrap">
          <Link href="/" className="logo">Učenie</Link>
          <nav aria-label="Hlavná navigácia">
            {links.map(([to, label]) => {
              const on = path.startsWith(to) || (to === "/plan" && path.startsWith("/predmet"));
              return <Link key={to} href={to} aria-current={on ? "page" : undefined}>{label}</Link>;
            })}
          </nav>
          <button type="button" className="plain" onClick={toggleTheme} aria-label="Prepnúť svetlý a tmavý režim"><Contrast /></button>
        </div>
      </header>
      {!saved && <p className="alert" role="alert">Prehliadač odmietol uložiť zmeny. Uvoľni miesto alebo vypni anonymný režim, inak o ne po zatvorení prídeš.</p>}
    </>
  );
}
