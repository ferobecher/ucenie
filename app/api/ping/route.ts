/**
 * Bezplatný projekt Supabase sa po týždni bez používania uspí.
 * Vercel túto adresu raz denne otvorí (vercel.json) a databáza ostane hore aj cez prázdniny.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ database: "off" });
  const r = await fetch(`${url}/rest/v1/rpc/ping`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: "{}" }).catch(() => null);
  return Response.json({ database: r?.ok ? "ok" : "error" }, { status: r?.ok ? 200 : 502 });
}
