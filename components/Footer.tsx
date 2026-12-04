"use client";

import { useAccount } from "@/lib/account";
import { isBare, usePath } from "./Header";
import { useT } from "./LangProvider";

export function Footer() {
  const { t } = useT(), account = useAccount(), path = usePath();
  if (isBare(path)) return null;
  return <footer className="wrap wide site-foot">{account === null && <p>{t.footer}</p>}</footer>;
}
