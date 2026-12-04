export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Poludnie, aby zmena času neposunula deň. */
export const parse = (s: string) => new Date(`${s}T12:00:00`);

export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5);

/** 0 = pondelok */
export const weekday = (s: string) => (parse(s).getDay() + 6) % 7;

export const dayMonth = (s: string) => {
  const d = parse(s);
  return `${d.getDate()}. ${d.getMonth() + 1}.`;
};

export const fullDate = (s: string) =>
  parse(s).toLocaleDateString("sk-SK", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const monthName = (y: number, m: number) => {
  const t = new Date(y, m, 1).toLocaleDateString("sk-SK", { month: "long" });
  return `${t[0].toUpperCase()}${t.slice(1)} ${y}`;
};

/** Slovenské skloňovanie: plural(3, "deň", "dni", "dní") */
export const plural = (n: number, one: string, few: string, many: string) =>
  `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;

export const inDays = (from: string, to: string) => {
  const n = daysBetween(from, to);
  if (n === 0) return "dnes";
  if (n === 1) return "zajtra";
  return n < 0 ? "prebieha" : `o ${plural(n, "deň", "dni", "dní")}`;
};
