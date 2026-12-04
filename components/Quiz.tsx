"use client";

import { useId, useState } from "react";
import type { Question } from "@/lib/content";
import { addAttempt, answer, clearAnswers, useStore } from "@/lib/store";

const H = ({ html, className }: { html: string; className?: string }) => <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;

export function Quiz({ chapter, questions, batch }: { chapter: string; questions: Question[]; batch: boolean }) {
  const s = useStore(), uid = useId();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const key = (q: Question) => `${chapter}/${q.id}`;
  const value = (q: Question) => (batch ? draft[q.id] : s.answers[key(q)]?.value);
  const revealed = (q: Question) => (batch ? checked : !!value(q));
  const ok = questions.filter((q) => value(q) === q.correct).length;
  const answered = questions.filter(value).length;
  const attempts = s.attempts.filter((a) => a.key === chapter && a.kind === "test");

  const choose = (q: Question, v: string) => {
    if (batch) setDraft((d) => ({ ...d, [q.id]: v }));
    else answer({ [key(q)]: { value: v, ok: v === q.correct } });
  };
  const evaluate = () => {
    answer(Object.fromEntries(questions.filter(value).map((q) => [key(q), { value: value(q)!, ok: value(q) === q.correct }])));
    addAttempt({ key: chapter, kind: "test", score: ok, max: questions.length });
    setChecked(true);
  };
  const reset = () => {
    if (batch) { setDraft({}); setChecked(false); } else clearAnswers(questions.map(key));
  };

  const done = batch ? checked : answered === questions.length;
  const share = ok / questions.length;
  return (
    <div className="quiz">
      {batch && attempts.length > 0 && (
        <p className="mut">Posledný pokus {attempts[0].score}/{attempts[0].max}, najlepší {Math.max(...attempts.map((a) => a.score))}/{attempts[0].max}.</p>
      )}
      {questions.map((q, i) => (
        <fieldset key={q.id} className="q" disabled={batch && checked}>
          <legend><span className="num">{i + 1}.</span> <H html={q.text} /></legend>
          {q.options.map((o) => {
            const on = value(q) === o.value, show = revealed(q);
            const mark = show && o.value === q.correct ? "ok" : show && on ? "bad" : "";
            return (
              <label key={o.value} className={mark}>
                <input type="radio" name={`${uid}${q.id}`} checked={on} onChange={() => choose(q, o.value)} />
                <H html={o.html} />
                {mark && <span className="verdict">{mark === "ok" ? "správne" : "nesprávne"}</span>}
              </label>
            );
          })}
          <div aria-live="polite">{revealed(q) && q.why && <p className="why" dangerouslySetInnerHTML={{ __html: q.why }} />}</div>
        </fieldset>
      ))}
      <div className="quiz-foot">
        {batch && !checked && <button type="button" className="btn" disabled={!answered} onClick={evaluate}>Vyhodnotiť test</button>}
        <p className="score" aria-live="polite">
          {done
            ? `${ok} z ${questions.length} správne. ${share >= 0.8 ? "Teória sedí." : share >= 0.55 ? "Dobrý základ, pozri si chyby." : "Vráť sa k teórii a skús znova."}`
            : answered ? `Zodpovedané ${answered} z ${questions.length}.` : ""}
        </p>
        {(batch ? checked : answered > 0) && <button type="button" className="btn ghost" onClick={reset}>Skúsiť znova</button>}
      </div>
    </div>
  );
}
