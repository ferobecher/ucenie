"use client";

import { useRef, useState } from "react";
import { semesters } from "@/content/plan";
import { useAccount } from "@/lib/account";
import { addDays, dayMonth, iso, weekday } from "@/lib/dates";
import { doneCount, href, type Info, quizScore, resolve } from "@/lib/progress";
import { exportState, importState, resetState, useStore, useToday } from "@/lib/store";
import { Bar } from "./Bar";
import { useT } from "./LangProvider";
import Link from "./Link";

function Activity({ today, activity }: { today: string; activity: Record<string, number> }) {
  const { t: all } = useT(), t = all.prog;
  const start = addDays(today, -weekday(today) - 7 * 15);
  const level = (n = 0) => (n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : 3);
  const count = Object.entries(activity).filter(([d]) => d >= start).length;
  return (
    <>
      <p>{count ? t.active(count) : t.noActivity}</p>
      <div className="activity" role="img" aria-label={t.activityLabel(count)}>
        {Array.from({ length: 112 }, (_, i) => addDays(start, i)).map((d) => (
          <i key={d} className={d > today ? "future" : `l${level(activity[d])}`} title={`${dayMonth(d, all.locale)} ${activity[d] ?? 0}`} />
        ))}
      </div>
    </>
  );
}

function Backup() {
  const t = useT().t.prog, me = useAccount()?.id;
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportState(me)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `ucenie-${iso(new Date())}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg(t.downloaded);
  };
  const load = async (f?: File) => {
    if (!f) return;
    const text = await f.text();
    if (file.current) file.current.value = "";
    if (!confirm(t.confirmLoad)) return;
    setMsg(importState(text, me) ? t.loaded : t.badFile);
  };
  return (
    <>
      <p>{t.backupAbout}</p>
      <div className="actions">
        <button type="button" className="btn" onClick={download}>{t.download}</button>
        <button type="button" className="btn ghost" onClick={() => file.current?.click()}>{t.upload}</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => load(e.target.files?.[0])} />
        <button type="button" className="link danger" onClick={() => { if (confirm(t.confirmClear)) { resetState(false, me); setMsg(t.cleared); } }}>{t.clear}</button>
      </div>
      <p aria-live="polite">{msg}</p>
    </>
  );
}

export function Progress({ info }: { info: Info }) {
  const s = useStore(), today = useToday(), { t: all, n: nm } = useT(), t = all.prog;
  const weak = Object.entries(
    Object.entries(s.answers).filter(([, a]) => !a.ok).reduce<Record<string, number>>((acc, [k]) => {
      const key = k.split("/").slice(0, 2).join("/");
      return { ...acc, [key]: (acc[key] ?? 0) + 1 };
    }, {}),
  ).map(([key, n]) => ({ n, at: resolve(info, key) })).filter((x) => x.at).sort((a, b) => b.n - a.n);
  const withChapters = semesters.map((x) => ({ n: x.n, subjects: x.subjects.filter((y) => info[y.slug]) })).filter((x) => x.subjects.length);

  return (
    <>
      <section><h2>{t.when}</h2>{today && <Activity today={today} activity={s.activity} />}</section>

      <section>
        <h2>{t.repeat}</h2>
        {weak.length ? (
          <ul className="extras">
            {weak.map((w) => <li key={w.at!.key}><Link href={href(w.at!.key)}>{w.at!.title}</Link><span className="mut">{nm(w.at!.subject.name)}, {t.wrong(w.n)}</span></li>)}
          </ul>
        ) : <p className="mut">{t.noWrong}</p>}
      </section>

      <section>
        <h2>{all.subjects}</h2>
        <div className="scroll">
          <table>
            <thead><tr><th>{t.subject}</th><th>{t.chapters}</th><th className="wide-col"><span className="sr">{t.share}</span></th><th>{t.correct}</th></tr></thead>
            {withChapters.map((sem) => (
              <tbody key={sem.n}>
                <tr><th colSpan={4} scope="rowgroup">{all.semester(sem.n)}</th></tr>
                {sem.subjects.map((sub) => {
                  const i = info[sub.slug], done = doneCount(s, sub.slug, i);
                  const q = i.chapters.map((c) => quizScore(s, `${sub.slug}/${c.slug}`, c.questions)).reduce((a, b) => ({ ok: a.ok + b.ok, total: a.total + b.total }), { ok: 0, total: 0 });
                  return (
                    <tr key={sub.slug}>
                      <td><Link href={`/predmet/${sub.slug}`}>{nm(sub.name)}</Link></td>
                      <td className="num">{done}/{i.chapters.length}</td>
                      <td className="wide-col"><Bar value={done} max={i.chapters.length} label={t.of(done, i.chapters.length)} /></td>
                      <td className="num">{q.total ? `${q.ok}/${q.total}` : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <section>
        <h2>{t.tests}</h2>
        {s.attempts.length ? (
          <div className="scroll">
            <table>
              <thead><tr><th>{t.at}</th><th>{t.test}</th><th>{t.result}</th></tr></thead>
              <tbody>
                {s.attempts.map((a) => {
                  const r = resolve(info, a.key);
                  return <tr key={a.id}><td className="num">{dayMonth(iso(new Date(a.at)), all.locale)}</td><td>{r ? <Link href={href(a.key)}>{r.title}</Link> : a.key}</td><td className="num">{a.score}/{a.max} ({Math.round((a.score / a.max) * 100)} %)</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="mut">{t.noTests[0]}<Link href="/predmet/linearna-algebra/velky-test">{t.noTests[1]}</Link>{t.noTests[2]}</p>}
      </section>

      <section><h2>{t.backup}</h2><Backup /></section>
    </>
  );
}
