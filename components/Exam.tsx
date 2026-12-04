"use client";

import { useEffect, useState } from "react";
import type { ExamItem } from "@/lib/content";
import { addAttempt, type ExamDraft, setExam, useStore } from "@/lib/store";

/** Bodovanie teórie na skúške LA: obe správne 10, jedno správne 6, jedno správne a jedno nesprávne 4. */
const theoryScore = (picked: string[], correct: string[]) => {
  const good = picked.filter((x) => correct.includes(x)).length;
  if (picked.length === 2) return good === 2 ? 10 : good === 1 ? 4 : 0;
  return picked.length === 1 && good === 1 ? 6 : 0;
};

const clock = (ms: number) => {
  const t = Math.ceil(ms / 1000);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export function Exam({ chapter, minutes, pass, items }: { chapter: string; minutes: number; pass: number; items: ExamItem[] }) {
  const s = useStore();
  const full = minutes * 60_000;
  const d: ExamDraft = s.exams[chapter] ?? { left: full, endAt: null, points: {}, theory: [] };
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (!d.endAt) return;
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [d.endAt]);

  const left = d.endAt ? Math.min(full, Math.max(0, d.endAt - (now || d.endAt - d.left))) : d.left;
  const save = (p: Partial<ExamDraft>) => { setResult(null); setExam(chapter, { ...d, ...p }); };
  const toggleClock = () =>
    d.endAt ? save({ endAt: null, left: Math.max(0, d.endAt - Date.now()) }) : save({ endAt: Date.now() + d.left });

  const max = items.reduce((a, i) => a + i.max, 0);
  const total = items.reduce((a, it, i) => a + (it.theory ? theoryScore(d.theory, it.theory.correct) : d.points[i] ?? 0), 0);
  const touched = Object.keys(d.points).length > 0 || d.theory.length > 0;
  const attempts = s.attempts.filter((a) => a.key === chapter && a.kind === "skuska");

  const finish = () => {
    addAttempt({ key: chapter, kind: "skuska", score: total, max });
    setExam(chapter, null);
    setResult(`Uložené: ${total} z ${max}. ${total >= pass ? `Skúšku by si spravil, minimum je ${pass}.` : `Pod minimom ${pass} bodov. Pozri sa na príklady, kde si stratil najviac.`}`);
  };

  return (
    <div className="exam">
      <div className="timer">
        <span className="clock num" role="timer">{left === 0 ? "Čas!" : clock(left)}</span>
        {left > 0 && <button type="button" className="btn" onClick={toggleClock}>{d.endAt ? "Pauza" : d.left < full ? "Pokračovať" : "Spustiť čas"}</button>}
        {(d.endAt || d.left < full) && <button type="button" className="btn ghost" onClick={() => save({ endAt: null, left: full })}>Vynulovať čas</button>}
      </div>
      {attempts.length > 0 && <p className="mut">Najlepší výsledok {Math.max(...attempts.map((a) => a.score))}/{max}, počet pokusov: {attempts.length}.</p>}
      <ol className="sheet">
        {items.map((it, i) => (
          <li key={i}>
            <div dangerouslySetInnerHTML={{ __html: it.html }} />
            {it.theory ? (
              <>
                <div className="theory">
                  {it.theory.options.map((o) => (
                    <label key={o.value}>
                      <input
                        type="checkbox" checked={d.theory.includes(o.value)}
                        disabled={!d.theory.includes(o.value) && d.theory.length >= it.theory!.correct.length}
                        onChange={() => save({ theory: d.theory.includes(o.value) ? d.theory.filter((x) => x !== o.value) : [...d.theory, o.value] })}
                      />
                      <span dangerouslySetInnerHTML={{ __html: o.html }} />
                    </label>
                  ))}
                </div>
                {it.after && <div dangerouslySetInnerHTML={{ __html: it.after }} />}
              </>
            ) : (
              <label className="self">
                Moje body
                <input
                  type="number" min={0} max={it.max} inputMode="numeric" value={d.points[i] ?? ""}
                  onChange={(e) => {
                    const { [i]: _, ...rest } = d.points;
                    const v = Math.min(it.max, Math.max(0, Number(e.target.value)));
                    save({ points: e.target.value === "" || Number.isNaN(v) ? rest : { ...rest, [i]: v } });
                  }}
                />
                z {it.max}
              </label>
            )}
          </li>
        ))}
      </ol>
      <div className="quiz-foot">
        <button type="button" className="btn" disabled={!touched} onClick={finish}>Uložiť výsledok</button>
        <p className="score" aria-live="polite">{result ?? (touched ? "Body sa priebežne ukladajú, sčítajú sa po uložení." : "Obodúj sa pri príkladoch alebo zaškrtni teóriu.")}</p>
      </div>
    </div>
  );
}
