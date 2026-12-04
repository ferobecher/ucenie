"use client";

import { useEffect } from "react";
import { useAccount } from "@/lib/account";

/** Prihláseným na pozadí zosúlaďuje výsledky, kalendár a poznámky. Ostatným sa nič nestiahne. */
export function Sync() {
  const id = useAccount()?.id;
  useEffect(() => {
    if (!id) return;
    let stop: (() => void) | undefined, on = true;
    void import("@/lib/sync").then((m) => { if (on) stop = m.startSync(); }).catch(() => {});
    return () => { on = false; stop?.(); };
  }, [id]);
  return null;
}
