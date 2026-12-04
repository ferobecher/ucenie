import type { NextConfig } from "next";

/**
 * Adresy bez jazyka (aj staré záložky) presmeruje na /sk, /cs alebo /en:
 * podľa voľby v hlavičke stránky, potom podľa jazykov prehliadača, inak slovensky.
 */
const pages = ["/", "/plan", "/kalendar", "/progres", "/poznamky", "/ucet", "/prihlasenie", "/registracia", "/predmet/:path*"];
const rules: { lang: string; has?: { type: "cookie" | "header"; key: string; value: string }[] }[] = [
  { lang: ":l", has: [{ type: "cookie", key: "lang", value: "(?<l>sk|cs|en)" }] },
  { lang: "sk", has: [{ type: "header", key: "accept-language", value: "(?:.*[ ,])?sk.*" }] },
  { lang: "cs", has: [{ type: "header", key: "accept-language", value: "(?:.*[ ,])?cs.*" }] },
  { lang: "en", has: [{ type: "header", key: "accept-language", value: "en.*" }] },
  { lang: "sk" },
];

const config: NextConfig = {
  reactStrictMode: true,
  experimental: { globalNotFound: true },
  // Mafs si kvôli popiskom, ktoré nepoužívame, ťahá do prehliadača celý KaTeX. Vzorce vykresľuje server.
  turbopack: { resolveAlias: { katex: { browser: "./lib/empty.ts" } } },
  redirects: async () =>
    rules.flatMap(({ lang, has }) => pages.map((p) => ({ source: p, destination: `/${lang}${p === "/" ? "" : p}`, has, permanent: false }))),
};

export default config;
