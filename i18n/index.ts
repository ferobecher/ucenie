import { cs } from "./cs";
import { en } from "./en";
import { names } from "./names";
import { type Dict, sk } from "./sk";

export const langs = ["sk", "cs", "en"] as const;
export type Lang = (typeof langs)[number];
export const langNames: Record<Lang, string> = { sk: "Slovenčina", cs: "Čeština", en: "English" };
export const isLang = (x: string | undefined): x is Lang => langs.includes(x as Lang);

const dicts: Record<Lang, Dict> = { sk, cs, en };
export const dict = (lang: Lang) => dicts[lang];

/** Preloží krátky názov z content/ (predmet, termín, hodnotenie). Texty, ktoré si napísal používateľ, nechá tak. */
export const name = (lang: Lang, text: string) => (lang === "sk" ? text : names[text]?.[lang === "cs" ? 0 : 1] ?? text);
