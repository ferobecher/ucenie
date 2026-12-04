"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { dict, isLang, type Lang, name } from "@/i18n";

const Ctx = createContext<Lang>("sk");

/** detect je pre stránku 404: je jedna pre všetky jazyky, tak si jazyk zistí až z adresy. */
export function LangProvider({ lang, detect, children }: { lang: Lang; detect?: boolean; children: React.ReactNode }) {
  const [found, setFound] = useState(lang);
  useEffect(() => {
    const l = location.pathname.split("/")[1];
    if (!detect || !isLang(l)) return;
    setFound(l);
    document.documentElement.lang = l;
  }, [detect]);
  return <Ctx value={detect ? found : lang}>{children}</Ctx>;
}

/** t sú texty stránky, n preloží názov predmetu, termínu alebo hodnotenia z content/. */
export function useT() {
  const lang = useContext(Ctx);
  return { lang, t: dict(lang), n: (text: string) => name(lang, text) };
}
