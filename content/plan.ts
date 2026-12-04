import type { Semester, Subject } from "@/lib/types";

/**
 * Študijný plán B0688A270001, FMT VŠB-TUO, prezenčné štúdium, akademický rok 2025/2026.
 * Zdroj: IS Edison, studyPlanId=26999.
 */
const F = { z: "zápočet", k: "klasifikovaný zápočet", s: "zápočet a skúška" } as const;

const s = (
  slug: string, code: string, abbr: string, name: string,
  credits: number, finish: keyof typeof F, hours: string, optional?: true,
): Subject => ({ slug, abbr, name, optional, edison: { code, credits, finish: F[finish], hours } });

export const programme = {
  name: "Výpočtové technológie v materiálových vedách",
  code: "B0688A270001",
  planUrl: "https://edison.sso.vsb.cz/cz.vsb.edison.edu.study.prepare.web/StudyPlan.faces?studyPlanId=26999&locale=cs",
};

/** Opakovanie strednej školy. Nie je v študijnom pláne, preto nemá kredity, termíny ani body. */
export const preparation: Semester = {
  n: 0,
  subjects: [
    { slug: "priprava-matematika", abbr: "MAT", name: "Príprava z matematiky" },
    { slug: "priprava-fyzika", abbr: "FYZ", name: "Príprava z fyziky" },
    { slug: "priprava-chemia", abbr: "CHE", name: "Príprava z chémie" },
  ],
};

export const semesters: Semester[] = [
  {
    n: 1,
    teaching: ["2026-09-14", "2026-12-12"],
    exams: ["2026-12-14", "2027-02-06"],
    subjects: [
      s("linearna-algebra", "470-2205/03", "LA", "Lineárna algebra", 7, "s", "3+3"),
      s("matematicka-analyza-1", "470-2110/07", "MA1", "Matematická analýza 1", 6, "s", "3+3"),
      s("nauka-o-materialoch", "653-2002/04", "NOM", "Náuka o materiáloch", 7, "s", "4+3"),
      s("uvod-do-programovania", "653-2247/01", "UP", "Úvod do programovania", 4, "s", "1+3"),
      s("zakladne-koncepty", "653-2230/01", "ZKT", "Základné koncepty technického myslenia a výpočtovej fyziky", 4, "k", "3+1"),
      s("anglictina-1", "712-2145/01", "AJ1", "Anglický jazyk c/I", 2, "z", "0+2"),
      s("telesna-vychova-a", "713-0012/01", "TVA", "Telesná výchova A", 1, "z", "0+2"),
    ],
  },
  {
    n: 2,
    teaching: ["2027-02-15", "2027-05-15"],
    exams: ["2027-05-17", "2027-06-26"],
    subjects: [
      s("matematicka-analyza-2", "470-2111/10", "MA2", "Matematická analýza 2", 6, "s", "3+3"),
      s("numericka-linearna-algebra", "470-2210/01", "NLA", "Numerická lineárna algebra 1", 6, "s", "2+2"),
      s("fyzika-1", "480-8110/01", "FYI", "Fyzika I: mechanika, molekulová fyzika", 5, "s", "3+2"),
      s("zaklady-chemie", "651-0018/03", "ZCH", "Základy chémie", 5, "s", "2+2"),
      s("sily-a-pohyb", "653-2231/01", "SaP", "Sily a pohyb", 2, "s", "1+1"),
      s("informacne-nastroje", "653-2232/01", "INP", "Informačné nástroje na publikovanie", 2, "z", "1+1"),
      s("anglictina-2", "712-2146/01", "AJ2", "Anglický jazyk c/II", 2, "z", "0+2"),
      s("telesna-vychova-b", "713-0013/01", "TVB", "Telesná výchova B", 1, "z", "0+2"),
    ],
  },
  {
    n: 3,
    subjects: [
      s("kmity-a-vlny", "653-2233/01", "KaV", "Kmity a vlny", 7, "s", "3+3"),
      s("priprava-nanomaterialov", "651-0005/01", "PCN", "Príprava a charakterizácia nanomateriálov", 5, "k", "1+3"),
      s("zaklady-statistiky", "639-2013/01", "ZAS", "Základy aplikovanej štatistiky", 4, "s", "2+2"),
      s("prototypizacia-3d-tlac", "653-2245/01", "3DT", "Prototypizácia a dizajn pomocou 3D tlače", 4, "z", "1+3"),
      s("anglictina-3", "712-2147/01", "AJ3", "Anglický jazyk c/III", 2, "z", "0+2"),
      s("modelovanie-materialu", "653-2019/01", "MSM", "Modelovanie a simulácia správania materiálu", 4, "s", "2+2", true),
      s("priemyselna-optika", "653-2235/01", "PO", "Priemyselná optika", 4, "s", "2+2", true),
      s("vedecka-komunikacia", "660-2027/01", "VK", "Vedecká komunikácia", 3, "z", "2+1", true),
      s("blockchain-a-bitcoin", "653-2234/01", "BTB", "Blockchainové technológie a bitcoin", 2, "z", "1+1", true),
    ],
  },
  {
    n: 4,
    subjects: [
      s("vlastnosti-materialov", "653-2236/01", "EMO", "Elektrické, magnetické a optické vlastnosti materiálov", 6, "s", "3+3"),
      s("spracovanie-dat", "653-2239/01", "ZED", "Spracovanie experimentálnych dát", 5, "k", "2+3"),
      s("odborna-prax", "653-2014/04", "OP", "Odborná prax", 5, "z", "0+5 h/s"),
      s("komplexna-premenna", "470-2116/02", "FKP", "Funkcie komplexnej premennej", 4, "s", "2+2"),
      s("riadenie-experimentu", "653-2238/01", "RAE", "Riadenie a algoritmizácia experimentu a priemyselných procesov", 3, "k", "0+3"),
      s("anglictina-4", "712-2148/01", "AJ4", "Anglický jazyk c/IV", 2, "s", "0+2"),
      s("tenzorova-analyza", "653-2240/01", "TAM", "Tenzorová analýza pre anizotropie materiálov", 5, "s", "3+2", true),
      s("molekulove-modelovanie", "9600-2001/01", "UMM", "Úvod do molekulového modelovania", 5, "k", "2+2", true),
      s("fyzikalna-chemia", "651-3332/02", "VKF", "Vybrané kapitoly z fyzikálnej chémie", 5, "s", "2+2", true),
    ],
  },
  {
    n: 5,
    subjects: [
      s("bakalarsky-seminar-1", "653-2209/04", "BS1", "Bakalársky seminár I", 8, "z", "0+8 h/s"),
      s("fyzika-pevnych-latok", "653-2246/01", "FPL", "Fyzika pevných látok", 6, "s", "3+3"),
      s("strojove-ucenie", "653-2248/01", "PSU", "Praktický úvod do strojového učenia", 5, "s", "2+2"),
      s("priprava-nanostruktur", "653-2243/01", "PCH", "Príprava a charakterizácia nanoštruktúr", 5, "k", "2+3"),
      s("optimalizacia-uloh", "653-2242/01", "OIU", "Optimalizácia inžinierskych úloh", 4, "s", "1+3"),
      s("soft-skills-1", "711-0527/11", "SS1", "Soft Skills I", 2, "z", "0+2"),
    ],
  },
  {
    n: 6,
    subjects: [
      s("bakalarsky-seminar-2", "653-2212/04", "BS2", "Bakalársky seminár II", 15, "z", "0+1"),
      s("kvantova-fyzika-1", "480-2049/02", "KF1", "Kvantová fyzika I", 5, "s", "3+2"),
      s("chemia-pre-prax", "653-2244/01", "CHP", "Chémia pre technickú prax", 4, "s", "2+2"),
      s("virtualna-realita", "653-2237/01", "VR", "Virtuálna realita", 4, "s", "2+2"),
      s("soft-skills-2", "711-0528/02", "SS2", "Soft Skills II", 2, "z", "0+2"),
    ],
  },
];

/** Príprava a po nej semestre, v poradí, v akom sa učia. */
export const stages = [preparation, ...semesters];
export const allSubjects = stages.flatMap((sem) => sem.subjects);
export const subjectBySlug = (slug: string) => allSubjects.find((x) => x.slug === slug);
export const semesterOf = (slug: string) => stages.find((sem) => sem.subjects.some((x) => x.slug === slug))!;
export const edisonUrl = (code: string) =>
  `https://edison.sso.vsb.cz/cz.vsb.edison.edu.study.prepare.web/SubjectVersion.faces?version=${code}&studyPlanId=26999&locale=cs`;
