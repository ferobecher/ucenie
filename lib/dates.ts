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

export const dayMonth = (s: string, locale: string) => {
  const d = parse(s);
  return locale.startsWith("en") ? d.toLocaleDateString(locale, { day: "numeric", month: "short" }) : `${d.getDate()}.\u00a0${d.getMonth() + 1}.`;
};

export const fullDate = (s: string, locale: string) =>
  parse(s).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const monthName = (y: number, m: number, locale: string) => {
  const t = new Date(y, m, 1).toLocaleDateString(locale, { month: "long" });
  return `${t[0].toUpperCase()}${t.slice(1)} ${y}`;
};

/** Piatok 4. decembra */
export const longDay = (s: string, locale: string) => {
  const t = parse(s).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  return t[0].toUpperCase() + t.slice(1);
};

export const clock = (at: number, locale: string) => new Date(at).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
