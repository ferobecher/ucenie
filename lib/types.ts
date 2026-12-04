/** Časť hodnotenia, ktorej sa kapitola týka. */
export type Tag = "z1" | "z2" | "sk";

export type Chapter = {
  /** URL a názov súboru s obsahom: content/subjects/<predmet>/<slug>.html */
  slug: string;
  title: string;
  /** Body osnovy. Kým kapitola nemá obsah, zobrazia sa ako zoznam na odškrtávanie. */
  topics: string[];
  note?: string;
  tag?: Tag;
};

/** Testy, písomky, zhrnutia. Nepočítajú sa do progresu kapitol. */
export type Extra = { slug: string; title: string; about: string };

export type Assessment = { id: string; name: string; max: number; min?: number; part: "zápočet" | "skúška" };

export type SubjectContent = {
  about: string;
  /** Kapitola č. N sa učí v N-tom týždni semestra. */
  weekly?: boolean;
  chapters: Chapter[];
  extras?: Extra[];
  assessments?: Assessment[];
  /** Minimum za celý zápočet a celú skúšku. */
  min?: { zápočet?: number; skúška?: number };
};

export type Subject = {
  slug: string;
  abbr: string;
  name: string;
  optional?: boolean;
  /** Údaje z Edisonu. Príprava pred štúdiom ich nemá. */
  edison?: { code: string; credits: number; finish: "zápočet" | "klasifikovaný zápočet" | "zápočet a skúška"; hours: string };
};

export type Semester = {
  /** 0 je príprava pred prvým semestrom. */
  n: number;
  subjects: Subject[];
  /** Výučba a skúškové, ak je známy harmonogram. */
  teaching?: [from: string, to: string];
  exams?: [from: string, to: string];
};

export type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  end?: string;
  time?: string;
  subject?: string;
  note?: string;
  /** Účet, ktorý udalosť pridal. Bez účtu chýba. */
  owner?: string;
  /** Vidí ju každý, kto má účet. */
  shared?: boolean;
};
