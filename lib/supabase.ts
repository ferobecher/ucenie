import type { SupabaseClient } from "@supabase/supabase-js";

// Supabase ukazuje adresu aj s koncovkou /rest/v1/, knižnica ju chce bez nej
export const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/(rest\/v1\/?)?$/, "");
// nový názov kľúča v Supabase, alebo starší
export const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();

/** Bez adresy a kľúča stránka funguje ako doteraz: bez účtov a len v tomto prehliadači. */
export const cloud = !!(url && key);

let client: Promise<SupabaseClient> | null = null;

/** Knižnica sa stiahne, až keď ju treba, teda prihláseným a na prihlasovacej stránke. */
export const db = () =>
  (client ??= import("@supabase/supabase-js").then(
    (m) => m.createClient(url!, key!, { auth: { storageKey: "ucenie-prihlasenie", detectSessionInUrl: false } }),
    (e) => { client = null; throw e; },
  ));

/** Vráti dáta, alebo vyhodí chybu. */
export async function ok<T>(q: PromiseLike<{ data: T; error: unknown }>): Promise<NonNullable<T>> {
  const { data, error } = await q;
  if (error) throw error;
  return data as NonNullable<T>;
}
