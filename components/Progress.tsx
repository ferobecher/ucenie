"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { semesters } from "@/content/plan";
import { addDays, dayMonth, iso, plural, weekday } from "@/lib/dates";
import { doneCount, href, type Info, quizScore, resolve } from "@/lib/progress";
import { exportState, importState, resetState, useStore, useToday } from "@/lib/store";
import { Bar } from "./Bar";

function Activity({ today, activity }: { today: string; activity: Record<string, number> }) {
  const start = addDays(today, -weekday(today) - 7 * 15);
  const level = (n = 0) => (n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : 3);
  const count = Object.entries(activity).filter(([d]) => d >= start).length;
  return (
    <>
      <p>{count ? `Za posledných 16 týždňov si sa učil ${plural(count, "deň", "dni", "dní")}.` : "Keď odpovieš na prvú otázku alebo dokončíš kapitolu, zafarbí sa tu dnešný deň."}</p>
      <div className="activity" role="img" aria-label={`Aktivita za 16 týždňov, ${plural(count, "aktívny deň", "aktívne dni", "aktívnych dní")}`}>
        {Array.from({ length: 112 }, (_, i) => addDays(start, i)).map((d) => (
          <i key={d} className={d > today ? "future" : `l${level(activity[d])}`} title={`${dayMonth(d)} ${activity[d] ?? 0}`} />
        ))}
      </div>
    </>
  );
}

function Backup() {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportState()], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `ucenie-${iso(new Date())}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg("Záloha je stiahnutá.");
  };
  const load = async (f?: File) => {
    if (!f) return;
    const text = await f.text();
    if (file.current) file.current.value = "";
    if (!confirm("Záloha nahradí všetky výsledky v tomto prehliadači. Pokračovať?")) return;
    setMsg(importState(text) ? "Záloha je nahratá." : "Tento súbor nie je záloha z tejto stránky. Nič sa nezmenilo.");
  };
  return (
    <>
      <p>Výsledky, body aj termíny sú len v tomto prehliadači. Ak vymažeš jeho dáta, zmiznú. Na iné zariadenie ich prenesieš súborom.</p>
      <div className="actions">
        <button type="button" className="btn" onClick={download}>Stiahnuť zálohu</button>
        <button type="button" className="btn ghost" onClick={() => file.current?.click()}>Nahrať zálohu</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => load(e.target.files?.[0])} />
        <button type="button" className="link danger" onClick={() => { if (confirm("Naozaj vymazať všetky výsledky, body a termíny? Nedá sa to vrátiť.")) { resetState(); setMsg("Všetko je vymazané."); } }}>Vymazať všetko</button>
      </div>
      <p aria-live="polite">{msg}</p>
    </>
  );
}

export function Progress({ info }: { info: Info }) {
  const s = useStore(), today = useToday();
  const weak = Object.entries(
    Object.entries(s.answers).filter(([, a]) => !a.ok).reduce<Record<string, number>>((acc, [k]) => {
      const key = k.split("/").slice(0, 2).join("/");
      return { ...acc, [key]: (acc[key] ?? 0) + 1 };
    }, {}),
  ).map(([key, n]) => ({ n, at: resolve(info, key) })).filter((x) => x.at).sort((a, b) => b.n - a.n);
  const withChapters = semesters.map((x) => ({ n: x.n, subjects: x.subjects.filter((y) => info[y.slug]) })).filter((x) => x.subjects.length);

  return (
    <>
      <section><h2>Kedy si sa učil</h2>{today && <Activity today={today} activity={s.activity} />}</section>

      <section>
        <h2>Čo zopakovať</h2>
        {weak.length ? (
          <ul className="extras">
            {weak.map((w) => <li key={w.at!.key}><Link href={href(w.at!.key)}>{w.at!.title}</Link><span className="mut">{w.at!.subject.name}, {plural(w.n, "nesprávna odpoveď", "nesprávne odpovede", "nesprávnych odpovedí")}</span></li>)}
          </ul>
        ) : <p className="mut">Tu sa objavia kapitoly, v ktorých máš nesprávne odpovede. Keď ich opravíš, zmiznú.</p>}
      </section>

      <section>
        <h2>Predmety</h2>
        <div className="scroll">
          <table>
            <thead><tr><th>Predmet</th><th>Kapitoly</th><th className="wide-col"><span className="sr">Podiel</span></th><th>Otázky správne</th></tr></thead>
            {withChapters.map((sem) => (
              <tbody key={sem.n}>
                <tr><th colSpan={4} scope="rowgroup">{sem.n}. semester</th></tr>
                {sem.subjects.map((sub) => {
                  const i = info[sub.slug], done = doneCount(s, sub.slug, i);
                  const q = i.chapters.map((c) => quizScore(s, `${sub.slug}/${c.slug}`, c.questions)).reduce((a, b) => ({ ok: a.ok + b.ok, total: a.total + b.total }), { ok: 0, total: 0 });
                  return (
                    <tr key={sub.slug}>
                      <td><Link href={`/predmet/${sub.slug}`}>{sub.name}</Link></td>
                      <td className="num">{done}/{i.chapters.length}</td>
                      <td className="wide-col"><Bar value={done} max={i.chapters.length} label={`${done} z ${i.chapters.length}`} /></td>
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
        <h2>Testy a simulácie</h2>
        {s.attempts.length ? (
          <div className="scroll">
            <table>
              <thead><tr><th>Kedy</th><th>Test</th><th>Výsledok</th></tr></thead>
              <tbody>
                {s.attempts.map((a) => {
                  const r = resolve(info, a.key);
                  return <tr key={a.id}><td className="num">{dayMonth(iso(new Date(a.at)))}</td><td>{r ? <Link href={href(a.key)}>{r.title}</Link> : a.key}</td><td className="num">{a.score}/{a.max} ({Math.round((a.score / a.max) * 100)} %)</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="mut">Zatiaľ žiadny pokus. Skús <Link href="/predmet/linearna-algebra/velky-test">veľký test z lineárnej algebry</Link>.</p>}
      </section>

      <section><h2>Záloha</h2><Backup /></section>
    </>
  );
}
