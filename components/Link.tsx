"use client";

import NextLink from "next/link";
import { useT } from "./LangProvider";

/** Odkaz v rámci stránky. Jazyk si doplní sám: href="/plan" vedie na /sk/plan, /cs/plan alebo /en/plan. */
export default function Link({ href, ...rest }: Omit<React.ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  const { lang } = useT();
  return <NextLink href={`/${lang}${href === "/" ? "" : href}`} {...rest} />;
}
