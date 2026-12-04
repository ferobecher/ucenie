"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "../LangProvider";

/** Šírka okolia, aby písmo v grafe ostalo na mobile čitateľné. */
export function useWidth(start = 640) {
  const box = useRef<HTMLDivElement>(null), [W, setW] = useState(start);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  return [box, W] as const;
}

export function useNumber() {
  const { lang } = useT();
  return (v: number, n = 0) => { const s = v.toFixed(n).replace("-", "−"); return lang === "en" ? s : s.replace(".", ","); };
}

/** Výber zadania. */
export function Versions({ count, value, onPick }: { count: number; value: number; onPick: (i: number) => void }) {
  const { t } = useT();
  return (
    <label className="plot-range"><span>{t.tasks.version}</span>
      <select value={value} onChange={(e) => onPick(Number(e.target.value))}>{Array.from({ length: count }, (_, i) => <option key={i} value={i}>{i + 1}</option>)}</select>
    </label>
  );
}

/** Tlačidlo, ktoré ukáže a skryje riešenie. */
export function Reveal({ open, set, children }: { open: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  const { t } = useT();
  return (
    <>
      <p className="task-go"><button type="button" className="btn" aria-expanded={open} onClick={() => set(!open)}>{open ? t.phase.hide : t.phase.show}</button></p>
      {open && <div className="task-out">{children}</div>}
    </>
  );
}
