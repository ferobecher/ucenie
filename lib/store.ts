"use client";

import { useSyncExternalStore } from "react";
import { iso } from "./dates";
import type { CalendarEvent } from "./types";

/**
 * Všetko, čo si stránka pamätá, je v localStorage tohto prehliadača.
 * Pri zmene tvaru dát zvýš `v` a doplň prevod do `normalize`, aby sa staré výsledky nestratili.
 */
export type Answer = { value: string; ok: boolean; at: number };
export type Attempt = { id: string; key: string; kind: "test" | "skuska"; score: number; max: number; at: number };
export type ExamDraft = { left: number; endAt: number | null; points: Record<string, number>; theory: string[] };

export type State = {
  v: 1;
  /** kľúč: predmet/kapitola/otázka */
  answers: Record<string, Answer>;
  /** kľúč: predmet/kapitola, hodnota: kedy označená za hotovú */
  done: Record<string, number>;
  /** kľúč: predmet/kapitola/číslo témy */
  topics: Record<string, true>;
  attempts: Attempt[];
  exams: Record<string, ExamDraft>;
  /** kľúč: predmet/hodnotenie, hodnota: skutočné body zo školy */
  points: Record<string, number>;
  events: CalendarEvent[];
  /** kľúč: dátum, hodnota: počet zodpovedaných otázok a dokončených kapitol */
  activity: Record<string, number>;
  last: string | null;
};

const KEY = "ucenie";
const EMPTY: State = {
  v: 1, answers: {}, done: {}, topics: {}, attempts: [], exams: {}, points: {}, events: [], activity: {}, last: null,
};

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Vráti stav, alebo null, ak to nie sú dáta tejto stránky. */
function normalize(raw: unknown): State | null {
  if (!isRecord(raw) || raw.v !== 1) return null;
  const out: Record<string, unknown> = { ...EMPTY };
  for (const [k, empty] of Object.entries(EMPTY)) {
    const val = raw[k];
    if (val === undefined) continue;
    if (Array.isArray(empty) ? !Array.isArray(val) : isRecord(empty) ? !isRecord(val) : false) return null;
    out[k] = val;
  }
  const state = out as State;
  const eventsOk = state.events.every((e) => isRecord(e) && typeof e.id === "string" && typeof e.title === "string" && /^\d{4}-\d\d-\d\d$/.test(String(e.date)));
  const attemptsOk = state.attempts.every((a) => isRecord(a) && typeof a.key === "string" && typeof a.score === "number");
  if (!eventsOk || !attemptsOk) return null;
  if (typeof state.last !== "string") state.last = null;
  return state;
}

let state: State | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    let parsed: State | null = null;
    try { parsed = normalize(JSON.parse(raw)); } catch { /* poškodený JSON */ }
    if (!parsed) localStorage.setItem(`${KEY}-poskodene`, raw);
    return parsed ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

const get = () => (state ??= read());

/** false, ak sa zápis nepodaril (plné alebo zakázané úložisko). */
let saved = true;

export function update(fn: (s: State) => Partial<State>) {
  const s = get();
  state = { ...s, ...fn(s) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saved = true;
  } catch {
    saved = false;
  }
  emit();
}

function subscribe(l: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    state = null;
    emit();
  };
  if (!listeners.size) navigator.storage?.persist?.().catch(() => {});
  listeners.add(l);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export const useStore = () => useSyncExternalStore(subscribe, get, () => EMPTY);
export const useSaved = () => useSyncExternalStore(subscribe, () => saved, () => true);

/** Dnešný dátum; na serveri null, lebo stránka sa generuje vopred. */
export const useToday = () =>
  useSyncExternalStore(
    (l) => {
      // Každú minútu a hneď po návrate na kartu: uspaný tablet časovače nespúšťa.
      const t = setInterval(l, 60_000);
      document.addEventListener("visibilitychange", l);
      window.addEventListener("pageshow", l);
      return () => {
        clearInterval(t);
        document.removeEventListener("visibilitychange", l);
        window.removeEventListener("pageshow", l);
      };
    },
    () => iso(new Date()),
    () => null as string | null,
  );

const worked = (s: State, n = 1) => {
  const d = iso(new Date());
  return { activity: { ...s.activity, [d]: (s.activity[d] ?? 0) + n } };
};

export const visit = (key: string) => {
  if (get().last !== key) update(() => ({ last: key }));
};

export const answer = (entries: Record<string, { value: string; ok: boolean }>) =>
  update((s) => {
    const at = Date.now();
    const next = { ...s.answers };
    for (const [k, v] of Object.entries(entries)) next[k] = { ...v, at };
    return { answers: next, ...worked(s, Object.keys(entries).length) };
  });

export const clearAnswers = (keys: string[]) =>
  update((s) => {
    const next = { ...s.answers };
    for (const k of keys) delete next[k];
    return { answers: next };
  });

export const toggleDone = (key: string) =>
  update((s) => {
    const { [key]: was, ...rest } = s.done;
    return was ? { done: rest } : { done: { ...rest, [key]: Date.now() }, ...worked(s) };
  });

export const toggleTopic = (key: string) =>
  update((s) => {
    const { [key]: was, ...rest } = s.topics;
    return { topics: was ? rest : { ...rest, [key]: true } };
  });

export const addAttempt = (a: Omit<Attempt, "id" | "at">) =>
  update((s) => ({ attempts: [{ ...a, id: crypto.randomUUID(), at: Date.now() }, ...s.attempts] }));

export const setExam = (key: string, draft: ExamDraft | null) =>
  update((s) => {
    const { [key]: _, ...rest } = s.exams;
    return { exams: draft ? { ...rest, [key]: draft } : rest };
  });

export const setPoints = (key: string, value: number | null) =>
  update((s) => {
    const { [key]: _, ...rest } = s.points;
    return { points: value === null ? rest : { ...rest, [key]: value } };
  });

export const saveEvent = (e: CalendarEvent) =>
  update((s) => ({ events: [...s.events.filter((x) => x.id !== e.id), e] }));

export const deleteEvent = (id: string) => update((s) => ({ events: s.events.filter((x) => x.id !== id) }));

export const exportState = () => JSON.stringify(get(), null, 2);

export function importState(text: string): boolean {
  let next: State | null = null;
  try { next = normalize(JSON.parse(text)); } catch { /* nie je JSON */ }
  const valid = next;
  if (!valid) return false;
  update(() => valid);
  return true;
}

export const resetState = () => update(() => EMPTY);
