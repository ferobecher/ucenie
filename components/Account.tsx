"use client";

import { useEffect, useState } from "react";
import { langNames, langs } from "@/i18n";
import { type Account, logout, type Person, refreshAccount, useAccount } from "@/lib/account";
import { removeAllImages } from "@/lib/notes/cloud";
import { doneCount, type Info } from "@/lib/progress";
import { currentSemester } from "@/lib/semester";
import { useStore, useToday } from "@/lib/store";
import { cloud, db, ok } from "@/lib/supabase";
import { sync, useSyncStatus } from "@/lib/sync";
import { getTheme, setTheme, type Theme } from "@/lib/theme";
import { Field, Password } from "./Auth";
import { Avatar } from "./Avatar";
import { Bar } from "./Bar";
import { rememberLang } from "./Header";
import { I } from "./icons";
import { useT } from "./LangProvider";
import Link from "./Link";
import { MyNotes, SharedNotes } from "./notes/NotesList";

/** Formulár, ktorý niečo zmení na serveri a povie, ako to dopadlo. */
function useAction() {
  const { t } = useT();
  const [state, set] = useState<{ wait?: boolean; error?: string; done?: string }>({});
  /** fn vráti "ok" alebo kľúč chyby z t.auth.err */
  const run = async (fn: () => Promise<string>, done: string) => {
    set({ wait: true });
    try {
      const r = await fn();
      set(r === "ok" ? { done } : { error: (t.auth.err as Record<string, string>)[r] ?? r });
      return r === "ok";
    } catch { set({ error: t.auth.err.offline }); return false; }
  };
  return { ...state, run, fail: (error: string) => set({ error }) };
}
const Said = ({ a }: { a: { error?: string; done?: string } }) => <p className={a.error ? "error" : "res"} role="status">{a.error ?? a.done}</p>;

function Progress({ info }: { info: Info }) {
  const { t: all, n } = useT(), t = all.acc, s = useStore(), sem = currentSemester(useToday());
  return (
    <section>
      <h2>{t.myProgress}</h2>
      <div className="card my-progress">
        {sem.subjects.filter((x) => info[x.slug]).map((x) => {
          const total = info[x.slug].chapters.length, done = doneCount(s, x.slug, info[x.slug]);
          return <div key={x.slug}><Link className="name" href={`/predmet/${x.slug}`}>{n(x.name)}</Link><b className="num">{all.prog.of(done, total)}</b><Bar value={done} max={total} label="" /></div>;
        })}
        <p><Link href="/progres">{t.details}</Link></p>
        <p className="mut">{t.progressPrivate}</p>
      </div>
    </section>
  );
}

function Name({ account }: { account: Account }) {
  const { t: all } = useT(), t = all.acc, a = useAction(), [name, setName] = useState(account.name);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void a.run(async () => {
      const r = await ok((await db()).rpc("change_name", { p_name: name })) as string;
      if (r === "ok") await refreshAccount();
      return r;
    }, t.nameSaved);
  };
  return (
    <form onSubmit={submit}>
      <Field id="nove-meno" label={all.auth.publicName} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} autoComplete="off" error={a.error} />
      {name.trim() !== account.name && <button className="btn" disabled={a.wait}>{t.saveName}</button>}
      {!a.error && a.done && <Said a={a} />}
    </form>
  );
}

function NewPassword({ label, done, save }: { label: string; done: string; save: (password: string) => Promise<string> }) {
  const { t: all } = useT(), t = all.acc, a = useAction();
  const [open, setOpen] = useState(false), [value, setValue] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (value.length < 8) return a.fail(all.auth.err.password);
    if (await a.run(() => save(value), done)) { setOpen(false); setValue(""); }
  };
  if (!open) return <div><button type="button" className="btn ghost" onClick={() => setOpen(true)}>{label}</button>{a.done && <Said a={a} />}</div>;
  return (
    <form onSubmit={submit} noValidate>
      <Password id={`heslo-${label}`} label={t.newPassword} value={value} onChange={(e) => setValue(e.target.value)} autoComplete="new-password" autoFocus error={a.error} hint={all.auth.passwordHint} />
      <p className="actions"><button className="btn" disabled={a.wait}>{t.save}</button><button type="button" className="btn ghost" onClick={() => setOpen(false)}>{t.cancel}</button></p>
    </form>
  );
}

function Settings({ account }: { account: Account | null }) {
  const { t: all, lang } = useT(), t = all.acc, a = useAction();
  const [theme, set] = useState<Theme | null>(null);
  useEffect(() => set(getTheme()), []);
  const remove = async () => {
    if (!account || !confirm(t.confirmRemove)) return;
    if (await a.run(async () => {
      await sync();
      await removeAllImages();
      return ok((await db()).rpc("remove_member", { p_member: account.id })) as Promise<string>;
    }, "")) await logout();
  };
  return (
    <section>
      <h2>{t.settings}</h2>
      <div className="card settings">
        {account && <Name account={account} />}
        <fieldset>
          <legend>{t.theme}</legend>
          <div className="choice">{(["light", "dark", "auto"] as const).map((k) => <button key={k} type="button" aria-pressed={theme === k} onClick={() => { setTheme(k); set(k); }}>{t.themes[k]}</button>)}</div>
        </fieldset>
        <fieldset>
          <legend>{t.language}</legend>
          <div className="choice">{langs.map((l) => <a key={l} href={`/${l}/ucet`} lang={l} hrefLang={l} aria-current={l === lang ? "true" : undefined} onClick={() => rememberLang(l)}>{langNames[l]}</a>)}</div>
        </fieldset>
        {account && (
          <>
            <NewPassword label={t.changePassword} done={t.passwordSaved} save={async (password) => {
              const { error } = await (await db()).auth.updateUser({ password });
              if (error && error.code !== "same_password") throw error;
              return "ok";
            }} />
            <div><button type="button" className="link danger" onClick={remove} disabled={a.wait}>{t.remove}</button><Said a={a} /></div>
          </>
        )}
      </div>
    </section>
  );
}

function Member({ p, me }: { p: Person; me: string }) {
  const { t: all } = useT(), t = all.acc, a = useAction();
  const call = (fn: string, args: object) => a.run(async () => {
    const r = await ok((await db()).rpc(fn, args)) as string;
    if (r === "ok") await refreshAccount();
    return r;
  }, "");
  return (
    <li>
      <Avatar name={p.name} size={36} />
      <span className="sub-text"><b>{p.name}</b><span className="mut">{t.role[p.role]}{p.id === me && `, ${t.you}`}</span></span>
      <div className="member-actions">
        <button type="button" className="link" disabled={a.wait} onClick={() => call("admin_set_role", { p_member: p.id, p_role: p.role === "admin" ? "member" : "admin" })}>{p.role === "admin" ? t.makeMember : t.makeAdmin}</button>
        {p.id !== me && (
          <>
            <NewPassword label={t.setPassword} done={t.passwordForDone(p.name)} save={async (password) => ok((await db()).rpc("admin_set_password", { p_member: p.id, p_password: password })) as Promise<string>} />
            <button type="button" className="link danger" disabled={a.wait} onClick={() => confirm(t.confirmKick(p.name)) && call("remove_member", { p_member: p.id })}>{t.kick}</button>
          </>
        )}
      </div>
      {a.error && <Said a={a} />}
    </li>
  );
}

function Group({ account }: { account: Account }) {
  const { t: all } = useT(), t = all.acc, a = useAction(), [code, setCode] = useState<string | null>(null), [saved, setSaved] = useState("");
  useEffect(() => {
    void (async () => {
      try { const [r] = await ok((await db()).from("settings").select("class_code")); setCode(r.class_code); setSaved(r.class_code); } catch { /* bez internetu sa kód neukáže */ }
    })();
  }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = (code ?? "").trim();
    if (next.length < 6 || next.length > 40) return a.fail(t.codeBad);
    if (await a.run(async () => { await ok((await db()).from("settings").update({ class_code: next }).eq("id", true).select("id")); return "ok"; }, t.codeSaved)) setSaved(next);
  };
  return (
    <section>
      <h2>{t.group}</h2>
      <div className="card settings">
        {code !== null && (
          <form onSubmit={submit} noValidate>
            <Field id="kod-kruzku" label={t.code} value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" spellCheck={false} hint={t.codeAbout} error={a.error} />
            {code.trim() !== saved && <button className="btn" disabled={a.wait}>{t.save}</button>}
            {a.done && <Said a={a} />}
          </form>
        )}
        <h3>{t.members(account.people.length)}</h3>
        <ul className="members">{account.people.map((p) => <Member key={p.id} p={p} me={account.id} />)}</ul>
      </div>
    </section>
  );
}

export function AccountPage({ info }: { info: Info }) {
  const { t: all } = useT(), t = all.acc, account = useAccount(), status = useSyncStatus(), sem = currentSemester(useToday());
  const [wait, setWait] = useState(false);
  if (account === undefined) return <div className="wrap wide page upcoming-wait" />;
  const admins = account?.people.filter((p) => p.role === "admin").map((p) => p.name).join(", ") ?? "";
  const leave = async () => {
    setWait(true);
    if ((await sync()) || confirm(t.logoutOffline)) await logout();
    setWait(false);
  };
  return (
    <div className="wrap wide page">
      <div className="me">
        {account && <Avatar name={account.name} size={88} />}
        <div>
          <h1>{account ? account.name : cloud ? t.guest : all.me}</h1>
          <p className="status">{account ? `${all.semester(sem.n)}, ${account.role === "admin" ? t.admin.toLowerCase() : t.adminIs(admins)}. ${t.sync[status]}` : t.guestAbout}</p>
        </div>
        {account ? <button type="button" className="btn ghost" onClick={leave} disabled={wait}>{t.logout}</button>
          : cloud && <p className="actions"><Link className="btn" href="/prihlasenie">{all.login}</Link><Link className="btn ghost" href="/registracia">{all.auth.register}</Link></p>}
      </div>
      <div className="home-cols">
        <div className="home-side">
          <section>
            <div className="h2-row"><h2>{all.notes.all}</h2><Link className="btn ghost" href="/poznamky"><I k="plus" />{all.notes.new}</Link></div>
            <MyNotes info={info} limit={6} />
            <p><Link href="/poznamky">{t.allNotes}</Link></p>
          </section>
          <SharedNotes info={info} title={all.notes.withMe} limit={6} />
          {account?.role === "admin" && <Group account={account} />}
        </div>
        <div className="home-side">
          <Progress info={info} />
          <Settings account={account} />
        </div>
      </div>
    </div>
  );
}
