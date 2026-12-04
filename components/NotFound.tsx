"use client";

import { useT } from "./LangProvider";
import Link from "./Link";

export function NotFound() {
  const t = useT().t.notFound;
  return (
    <div className="wrap page">
      <h1>{t.title}</h1>
      <p>{t.text}</p>
      <p><Link className="btn" href="/plan">{t.open}</Link></p>
    </div>
  );
}
