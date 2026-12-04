"use client";

import { useEffect, useRef } from "react";
import { I } from "./icons";
import { useT } from "./LangProvider";

/** Okno cez stránku. Zavrie ho Esc, krížik aj klik vedľa. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), { t } = useT();
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="dialog" aria-label={title} onClose={onClose} onMouseDown={(e) => e.target === ref.current && ref.current.close()}>
      <div className="dialog-in">
        <header><h2>{title}</h2><button type="button" className="plain" aria-label={t.close} onClick={() => ref.current?.close()}><I k="x" /></button></header>
        {children}
      </div>
    </dialog>
  );
}
