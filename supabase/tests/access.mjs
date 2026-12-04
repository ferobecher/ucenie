/**
 * Overí prihlásenie a pravidlá prístupu na lokálnej databáze (npx supabase start).
 * Spustenie: npm run test:db. Zmaže všetky účty v lokálnej databáze, na ostrú sa nepripája.
 */
import { execSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

globalThis.WebSocket ??= class {}; // Node 20 ho nemá a test ho nepotrebuje

const env = JSON.parse(execSync("npx supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).match(/\{[\s\S]*\}/)[0]);
const url = env.API_URL, key = env.PUBLISHABLE_KEY ?? env.ANON_KEY;
if (!/127\.0\.0\.1|localhost/.test(url)) throw new Error("Test beží len na lokálnej databáze.");
const opts = { auth: { persistSession: false } };
const root = createClient(url, env.SECRET_KEY ?? env.SERVICE_ROLE_KEY, opts);
const anon = createClient(url, key, opts);

let failed = 0;
const ok = (name, cond, info) => { if (!cond) failed++; console.log(cond ? "ok   " : "CHYBA", name, cond ? "" : JSON.stringify(info)); };
const sql = (q) => execSync(`docker exec -i supabase_db_${process.env.DB_CONTAINER ?? "Ucenie"} psql -U postgres -At`, { input: q, encoding: "utf8" }).trim();

sql("delete from auth.users;");
const reg = async (name, password) => (await anon.rpc("register", { p_name: name, p_password: password })).data;
const login = async (name, password) => {
  const { data: email } = await anon.rpc("login_email", { p_name: name });
  const c = createClient(url, key, opts);
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  return error ? null : Object.assign(c, { id: data.user.id });
};

// účty
ok("prázdne heslo neprejde", (await reg("Ema", "")) === "password");
ok("priveľmi dlhé heslo neprejde", (await reg("Ema", "x".repeat(73))) === "password");
ok("krátke meno neprejde", (await reg("E", "heslo12345")) === "name");
ok("účet vznikne", (await reg("Ema", "heslo12345")) === "ok");
ok("meno bez dĺžňov a veľkosti písmen je to isté", (await reg(" éMA ", "heslo12345")) === "taken");
await reg("Tomáš K", "heslo12345"); await reg("Lucia", "7");
const ema = await login("ema", "heslo12345"), tom = await login("tomas k", "heslo12345"), luc = await login("LUCIA", "7");
ok("prihlásenie menom", ema && tom && luc);
ok("zlé heslo neprejde", !(await login("Ema", "ine-heslo-1")) && !(await login("Lucia", "8")));
ok("bežná registrácia Supabase je zavretá", !!(await anon.auth.signUp({ email: "niekto@gmail.com", password: "heslo12345" })).error);
const people = (await tom.from("profiles").select("name, role").order("name")).data;
ok("prvý účet je správca, ostatní nie", people.length === 3 && people.filter((p) => p.role === "admin").map((p) => p.name).join() === "Ema", people);
for (const t of ["profiles", "events", "progress", "notes", "note_pages", "note_access"]) {
  const r = await anon.from(t).select("*");
  ok(`bez prihlásenia sa nedá čítať ${t}`, r.error || r.data.length === 0, r.data);
}
await tom.from("profiles").update({ role: "admin" }).eq("id", tom.id);
ok("člen sa nepovýši sám", (await tom.from("profiles").select("role").eq("id", tom.id)).data[0].role === "member");
ok("člen nezmení cudzie heslo", !!(await tom.rpc("admin_set_password", { p_member: ema.id, p_password: "hacknute123" })).error);
ok("člen nezmaže cudzí účet", !!(await tom.rpc("remove_member", { p_member: luc.id })).error);
ok("premenovanie na obsadené meno", (await tom.rpc("change_name", { p_name: "Lucia" })).data === "taken");

// výsledky
await ema.from("progress").upsert({ key: "done/a", value: 1 });
ok("výsledky vidí vlastník", (await ema.from("progress").select("*")).data.length === 1);
ok("výsledky nevidí iný ani správca", (await tom.from("progress").select("*")).data.length === 0);
ok("výsledok sa nedá zapísať inému", !!(await tom.from("progress").upsert({ owner: ema.id, key: "done/a", value: 5 })).error);

// kalendár
const add = async (c, e) => (await c.from("events").insert(e).select().single()).data;
const priv = await add(tom, { title: "Zubár", date: "2026-12-16" }), pub = await add(tom, { title: "Projekt", date: "2026-12-08", shared: true });
const seen = async (c) => (await c.from("events").select("title")).data.map((x) => x.title).sort().join();
ok("autor vidí obe udalosti", (await seen(tom)) === "Projekt,Zubár");
ok("ostatní vidia len spoločnú", (await seen(luc)) === "Projekt" && (await seen(ema)) === "Projekt");
await luc.from("events").update({ title: "X" }).eq("id", pub.id); await luc.from("events").delete().eq("id", pub.id);
ok("cudziu spoločnú nezmení ani nezmaže člen", (await seen(tom)) === "Projekt,Zubár");
await ema.from("events").update({ title: "Projekt UP" }).eq("id", pub.id);
ok("spoločnú upraví správca", (await seen(tom)) === "Projekt UP,Zubár");
await ema.from("events").delete().eq("id", priv.id);
ok("súkromnú nezmaže ani správca", (await seen(tom)) === "Projekt UP,Zubár");
ok("udalosť sa nedá pridať za iného", !!(await luc.from("events").insert({ title: "x", date: "2026-12-01", owner: tom.id, shared: true })).error);

// poznámky
const note = (await tom.from("notes").insert({ subject: "linearna-algebra", chapter: "matice" }).select().single()).data;
const page = (await tom.from("note_pages").insert({ note: note.id, position: 1, data: "a" }).select().single()).data;
const other = (await tom.from("notes").insert({ subject: "linearna-algebra", chapter: "sustavy" }).select().single()).data;
const pages = async (c) => (await c.from("note_pages").select("id, data, rev")).data;
const write = async (c, rev, data) => (await c.from("note_pages").update({ data }).eq("id", page.id).eq("rev", rev).select("rev")).data?.[0]?.rev;
ok("poznámky nevidí nikto iný", (await pages(ema)).length === 0 && (await ema.from("notes").select("*")).data.length === 0);
const acc = (await tom.from("note_access").insert({ member: luc.id, note: note.id }).select().single()).data;
ok("pozvaný číta", (await pages(luc)).length === 1 && (await luc.from("notes").select("*")).data.length === 1);
ok("pozvaný na čítanie nezapíše", (await write(luc, 1, "b")) === undefined);
ok("cudzie poznámky sa nedajú nazdieľať", !!(await luc.from("note_access").insert({ member: ema.id, note: note.id })).error);
await luc.from("note_access").update({ can_write: true }).eq("id", acc.id);
ok("pozvaný si nepridá právo písať", (await write(luc, 1, "b")) === undefined);
await tom.from("note_access").update({ can_write: true }).eq("id", acc.id);
ok("s právom písať zapíše a zvýši sa verzia", (await write(luc, 1, "b")) === 2);
ok("zápis do starej verzie sa odmietne", (await write(tom, 1, "c")) === undefined && (await pages(tom))[0].data === "b");
ok("vlastník vidí, že tam niekto píše", (await tom.rpc("note_state", { p_note: note.id })).data[0].busy === true);
ok("autorovi sa jeho zápis ako cudzí neukáže", (await luc.rpc("note_state", { p_note: note.id })).data[0].busy === false);
await luc.from("note_pages").delete().eq("id", page.id);
ok("pozvaný nezmaže stranu", (await pages(tom)).length === 1);
await tom.from("note_access").insert({ member: ema.id, subject: "linearna-algebra" });
ok("zdieľaný predmet otvorí všetky jeho poznámky", (await ema.from("notes").select("id")).data.length === 2);
const later = (await tom.from("notes").insert({ subject: "linearna-algebra", chapter: "determinanty" }).select().single()).data;
await tom.from("notes").insert({ subject: "fyzika-1", chapter: "kinematika" });
ok("aj tie, čo vznikli neskôr, ale nie iný predmet", (await ema.from("notes").select("id")).data.length === 3 && !!later && !!other);

// obrázky
const img = new Blob([new Uint8Array(64)], { type: "image/webp" }), path = `${note.id}/${crypto.randomUUID()}`;
const up = (c, p) => c.storage.from("note-images").upload(p, img, { contentType: "image/webp" });
const r1 = await up(tom, path); ok("vlastník vloží obrázok", !r1.error, r1.error?.message);
ok("pozvaný ho stiahne", !!(await luc.storage.from("note-images").download(path)).data);
ok("pozvaný len na čítanie ho nevloží", !!(await up(ema, `${note.id}/${crypto.randomUUID()}`)).error);
ok("bez prihlásenia sa obrázok nestiahne", !(await anon.storage.from("note-images").download(path)).data);
ok("obrázok mimo poznámok sa nevloží", !!(await up(tom, "nic/nic")).error);
ok("pozvaný ho nezmaže", !(await luc.storage.from("note-images").remove([path])).data?.length);
ok("vlastník ho zmaže", (await tom.storage.from("note-images").remove([path])).data?.length === 1);
await tom.from("note_access").delete().eq("id", acc.id);
ok("po odobratí prístupu je koniec", (await pages(luc)).length === 0);

// správca
ok("správca zmení zabudnuté heslo", (await ema.rpc("admin_set_password", { p_member: luc.id, p_password: "n" })).data === "ok" && !!(await login("Lucia", "n")) && !(await login("Lucia", "7")));
const tom2 = await login("Tomáš K", "heslo12345"), own = await tom.rpc("change_password", { p_password: "m" });
ok("heslo si zmení aj sám", own.data === "ok" && !!(await login("Tomáš K", "m")) && !(await login("Tomáš K", "heslo12345")), own.error?.message);
ok("ostatné zariadenia sa tým odhlásia, toto nie", !!(await tom2.auth.refreshSession()).error && !(await tom.auth.refreshSession()).error);
ok("bez prihlásenia sa heslo nezmení", !!(await anon.rpc("change_password", { p_password: "x" })).error);
ok("jediný správca sa nedá zmazať", (await ema.rpc("remove_member", { p_member: ema.id })).data === "last_admin");
ok("jediný správca sa nevzdá roly", (await ema.rpc("admin_set_role", { p_member: ema.id, p_role: "member" })).data === "last_admin");
ok("správca odstráni člena aj s údajmi", (await ema.rpc("remove_member", { p_member: tom.id })).data === "ok" && (await seen(ema)) === "" && (await root.from("notes").select("id")).data?.length === 0);
ok("ping funguje bez prihlásenia", !!(await anon.rpc("ping")).data);

sql("delete from auth.users;");
console.log(failed ? `\n${failed} chýb` : "\nVšetko v poriadku.");
process.exit(failed ? 1 : 0);
