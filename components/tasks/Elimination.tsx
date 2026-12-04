"use client";

import { useId, useMemo, useState } from "react";
import { congruence, determinant, given, identity, invert, isZero, lu, matrix, parseQ, q, solveSystem, type M, type Mode, type Op, type Q, type Step } from "@/lib/la";
import { useT } from "../LangProvider";

const sub = (i: number) => String.fromCharCode(8321 + i);
const plain = (v: Q) => `${v.n < 0 ? "−" : ""}${Math.abs(v.n)}${v.d > 1 ? `/${v.d}` : ""}`;

function Num({ v }: { v: Q }) {
  if (v.d === 1) return <>{plain(v)}</>;
  return <>{v.n < 0 && "−"}<span className="fr"><span>{Math.abs(v.n)}</span><span className="sr">/</span><span>{v.d}</span></span></>;
}

/** Matica v hranatých zátvorkách, zvislá čiara je pred stĺpcom `bar`. */
function Matrix({ m, bar, pivot }: { m: M; bar?: number; pivot?: [number, number] }) {
  return (
    <table className="mx"><tbody>{m.map((r, i) => (
      <tr key={i}>{r.map((v, j) => <td key={j} className={[bar === j && j ? "split" : "", pivot?.[0] === i && pivot[1] === j ? "pivot" : ""].join(" ").trim() || undefined}><Num v={v} /></td>)}</tr>
    ))}</tbody></table>
  );
}

const times = (v: Q, name: string) => (v.d === 1 && Math.abs(v.n) === 1 ? name : `${plain({ n: Math.abs(v.n), d: v.d })}${v.d > 1 ? "·" : ""}${name}`);
function opText(o: Op) {
  const x = o.col ? "s" : "r", me = x + sub(o.i), other = x + sub(o.j ?? 0);
  if (o.swap) return `${me} ↔ ${other}`;
  const a = o.a ?? q(1);
  return `${me} := ${a.n < 0 ? "−" : ""}${times(a, me)}${o.b ? ` ${o.b.n < 0 ? "−" : "+"} ${times(o.b, other)}` : ""}`;
}

const Vec = ({ v }: { v: Q[] }) => <span className="nowrap">({v.map((x, i) => <span key={i}>{i > 0 && "; "}<Num v={x} /></span>)})</span>;

function Result({ mode, a }: { mode: Mode; a: M }) {
  const { t } = useT(), w = t.la;
  if (mode === "system") {
    const r = solveSystem(a);
    return (
      <>
        <p>h(A) = {r.hA}, h(A|b) = {r.hAb}, {w.unknowns}: {r.n}</p>
        {!r.x ? <p className="res">{w.none}</p> : (
          <p className="res">{r.free.length ? w.many(r.free.length) : w.one}: x = <Vec v={r.x} />{r.free.map((f, i) => <span key={f.at}> + {"tsuvw"[i]}·<Vec v={f.v} /></span>)}</p>
        )}
      </>
    );
  }
  if (mode === "inverse") {
    const r = invert(a);
    return r.inverse ? <div className="res mxs">A⁻¹ = <Matrix m={r.inverse} /></div> : <p className="res">{w.singular}</p>;
  }
  if (mode === "lu") {
    const r = lu(a);
    return r.L ? <><div className="mxs"><span>P = <Matrix m={r.P!} /></span><span>L = <Matrix m={r.L} /></span><span>U = <Matrix m={r.U!} /></span></div><p className="res">AP = LU</p></> : <p className="res">{w.singular}</p>;
  }
  if (mode === "det") {
    const r = determinant(a);
    return <p className="res">det A = {isZero(r.det) ? "0" : <>{r.swaps % 2 ? "−" : ""}{r.diag.map((v, i) => <span key={i}>{i > 0 && " · "}{v.n < 0 || v.d > 1 ? <>(<Num v={v} />)</> : <Num v={v} />}</span>)} = <Num v={r.det} /></>}</p>;
  }
  const r = congruence(a);
  return (
    <>
      <div className="mxs"><span>D = <Matrix m={r.D} /></span><span>T = <Matrix m={r.T} /></span><span><span>TAT<sup>T</sup> = D</span></span></div>
      <p>{w.signs(r.plus, r.minus, a.length - r.plus - r.minus)}</p>
      <p className="res">{w.kinds[r.kind]}</p>
    </>
  );
}

const run = (mode: Mode, a: M): Step[] =>
  mode === "system" ? solveSystem(a).steps : mode === "inverse" ? invert(a).steps : mode === "lu" ? lu(a).steps : mode === "det" ? determinant(a).steps : congruence(a).steps;

/** Vlastné zadanie. Pri symetrickej matici sa dolná polovica dopĺňa sama. */
function Editor({ mode, onMatrix }: { mode: Mode; onMatrix: (m: M | null) => void }) {
  const { t } = useT(), w = t.la;
  const [n, setN] = useState(3), cols = mode === "system" ? n + 1 : n;
  const [cells, setCells] = useState<Record<string, string>>({});
  const at = (c: Record<string, string>, i: number, j: number) => { const [a, b] = mode === "congruence" && i > j ? [j, i] : [i, j]; return c[`${a}${b}`] ?? (a === b ? "1" : "0"); };
  const send = (c: Record<string, string>, size: number) => {
    const m = Array.from({ length: size }, (_, i) => Array.from({ length: mode === "system" ? size + 1 : size }, (_, j) => parseQ(at(c, i, j))));
    onMatrix(m.every((r) => r.every(Boolean)) ? (m as M) : null);
  };
  return (
    <div className="mx-edit">
      <label className="plot-range"><span>{w.size}</span>
        <select value={n} onChange={(e) => { const v = Number(e.target.value); setN(v); send(cells, v); }}>{[2, 3, 4].map((v) => <option key={v} value={v}>{v} × {v}</option>)}</select>
      </label>
      <div className="mx-cells" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 62px))` }}>
        {Array.from({ length: n * cols }, (_, k) => {
          const i = Math.floor(k / cols), j = k % cols, v = at(cells, i, j), b = mode === "system" && j === n;
          return (
            <input key={`${i}${j}`} className={b ? "rhs" : undefined} value={v} maxLength={5} aria-label={b ? `b${i + 1}` : `a${i + 1}${j + 1}`} aria-invalid={!parseQ(v)} readOnly={mode === "congruence" && i > j}
              onFocus={(e) => e.target.select()} onChange={(e) => { const c = { ...cells, [`${i}${j}`]: e.target.value }; setCells(c); send(c, n); }} />
          );
        })}
      </div>
      <p className="mut">{w.hint}</p>
    </div>
  );
}

const blank = (mode: Mode) => (mode === "system" ? identity(3).map((r) => [...r, q(0)]) : identity(3));

/** Postup po krokoch: ďalší krok sa ukáže až na kliknutie, aby sa dal najprv skúsiť na papieri. */
function Elimination({ mode }: { mode: Mode }) {
  const { t } = useT(), w = t.la, id = useId();
  const [pick, setPick] = useState(0), [own, setOwn] = useState<M | null>(null), [shown, setShown] = useState(1);
  const isOwn = pick === given[mode].length;
  const a = useMemo(() => (isOwn ? own : matrix(given[mode][pick])), [isOwn, own, mode, pick]);
  const steps = useMemo(() => (a ? run(mode, a) : []), [a, mode]);
  const done = shown > steps.length;
  return (
    <>
      <div className="plot-tools">
        <label className="plot-range" htmlFor={id}><span>{t.tasks.version}</span>
          <select id={id} value={pick} onChange={(e) => { const v = Number(e.target.value); setPick(v); setShown(1); if (v === given[mode].length) setOwn(blank(mode)); }}>
            {given[mode].map((_, i) => <option key={i} value={i}>{i + 1}</option>)}
            <option value={given[mode].length}>{w.own}</option>
          </select>
        </label>
      </div>
      {isOwn && <Editor mode={mode} onMatrix={(m) => { setOwn(m); setShown(1); }} />}
      {a && (
        <>
          <ol className="steps" aria-live="polite">
            {steps.slice(0, shown).map((s, i) => (
              <li key={i}>
                {s.part === "L" && steps[i - 1]?.part !== "L" && <p className="steps-note">{w.second}</p>}
                <div className="steps-row">
                  <Matrix m={s.m} bar={mode === "det" ? undefined : s.bar} pivot={shown > i + 1 ? s.pivot : undefined} />
                  {shown > i + 1 && s.ops.length > 0 && <p className="ops">{s.ops.map((o, k) => <span key={k}>{opText(o)}</span>)}</p>}
                </div>
              </li>
            ))}
          </ol>
          {done && <div className="task-out"><Result mode={mode} a={a} /></div>}
          <p className="task-go">
            {!done && <button type="button" className="btn" onClick={() => setShown(shown + 1)}>{shown < steps.length ? w.next : w.result}</button>}
            {!done && shown < steps.length && <button type="button" className="btn ghost" onClick={() => setShown(steps.length + 1)}>{w.all}</button>}
            {shown > 1 && <button type="button" className="btn ghost" onClick={() => setShown(1)}>{w.again}</button>}
          </p>
        </>
      )}
    </>
  );
}

export const System = () => <Elimination mode="system" />;
export const Inverse = () => <Elimination mode="inverse" />;
export const Lu = () => <Elimination mode="lu" />;
export const Det = () => <Elimination mode="det" />;
export const Congruence = () => <Elimination mode="congruence" />;
