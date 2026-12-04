"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { login, register, useAccount } from "@/lib/account";
import { cloud, db } from "@/lib/supabase";
import { useT } from "./LangProvider";
import Link from "./Link";

type Err = keyof ReturnType<typeof useT>["t"]["auth"]["err"];

export function Field({ id, label, hint, error, ...rest }: { id: string; label: string; hint?: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-chyba` : hint ? `${id}-rada` : undefined} {...rest} />
      {error ? <p id={`${id}-chyba`} className="error" role="alert">{error}</p> : hint && <p id={`${id}-rada`} className="mut">{hint}</p>}
    </div>
  );
}

export function Password(props: React.ComponentProps<typeof Field>) {
  const { t } = useT(), [show, setShow] = useState(false);
  return (
    <div className="password">
      <Field {...props} type={show ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button type="button" className="link" onClick={() => setShow(!show)}>{show ? t.auth.hide : t.auth.show}</button>
    </div>
  );
}

function Frame({ title, about, children }: { title: string; about: string; children: React.ReactNode }) {
  const { t, lang } = useT(), router = useRouter(), account = useAccount();
  useEffect(() => { if (account) router.replace(`/${lang}`); }, [account, lang, router]);
  useEffect(() => { if (cloud) void db().catch(() => {}); }, []); // knižnica sa stiahne, kým píšeš meno
  return (
    <div className="auth wrap wide">
      <div>
        <Link href="/" className="logo">{t.site}</Link>
        <h1>{title}</h1>
        <p className="status">{about}</p>
      </div>
      <div className="matrix">{cloud ? children : <div className="auth-form"><p>{t.auth.off}</p><p><Link className="btn" href="/">{t.auth.without}</Link></p></div>}</div>
    </div>
  );
}

export function Login() {
  const { t: all } = useT(), t = all.auth;
  const [name, setName] = useState(""), [password, setPassword] = useState(""), [error, setError] = useState<Err | "">(""), [wait, setWait] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWait(true); setError("");
    const r = name.trim() && password ? await login(name, password) : "bad";
    if (r !== "ok") { setError(r); setWait(false); }
  };
  return (
    <Frame title={t.loginH1} about={t.loginAbout}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="meno" label={t.name} value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <Password id="heslo" label={t.password} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" error={error && t.err[error]} />
        <button className="btn" disabled={wait}>{wait ? t.wait : t.login}</button>
        <p className="auth-links"><Link href="/registracia">{t.register}</Link><Link href="/">{t.without}</Link></p>
        <p className="mut">{t.forgot}</p>
      </form>
    </Frame>
  );
}

export function Register() {
  const { t: all } = useT(), t = all.auth;
  const [name, setName] = useState(""), [password, setPassword] = useState(""), [code, setCode] = useState(""), [error, setError] = useState<Err | "">(""), [wait, setWait] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWait(true); setError("");
    const len = name.trim().length;
    const r = len < 2 || len > 24 ? "name" : password.length < 8 ? "password" : !code.trim() ? "code" : await register(name, password, code);
    if (r !== "ok") { setError(r); setWait(false); }
  };
  const at = (...k: Err[]) => (error && k.includes(error) ? t.err[error] : undefined);
  return (
    <Frame title={t.registerH1} about={t.registerAbout}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="meno" label={t.publicName} value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" maxLength={40} error={at("name", "taken")} />
        <Password id="heslo" label={t.password} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" hint={t.passwordHint} error={at("password")} />
        <Field id="kod" label={t.code} value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} error={at("code", "offline", "bad")} />
        <button className="btn" disabled={wait}>{wait ? t.wait : t.register}</button>
        <p className="auth-links"><Link href="/prihlasenie">{t.have}</Link><Link href="/">{t.without}</Link></p>
      </form>
    </Frame>
  );
}
