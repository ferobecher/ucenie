import type { Dict } from "./sk";

const pl = (n: number, one: string, few: string, many: string) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
const days = (n: number) => pl(n, "den", "dny", "dní");
const ofChapters = (n: number) => pl(n, "kapitoly", "kapitol", "kapitol");

export const cs: Dict = {
  locale: "cs-CZ",
  site: "Učenie",
  siteTitle: "Učenie: celé studium jako jedna matice",
  siteAbout: "Studijní sešit k programu Výpočetní technologie v materiálových vědách na VŠB-TUO: kapitoly, testy, kalendář a pokrok.",
  skip: "Přeskočit na obsah",
  mainNav: "Hlavní navigace",
  theme: "Přepnout světlý a tmavý režim",
  language: "Jazyk",
  subjects: "Předměty",
  calendar: "Kalendář",
  progress: "Pokrok",
  saveFailed: "Prohlížeč odmítl uložit změny. Uvolni místo nebo vypni anonymní režim, jinak o ně po zavření přijdeš.",
  footer: "Výsledky jsou uložené jen v tomto prohlížeči. Zálohu si stáhneš na stránce Pokrok.",
  notFound: { title: "Tato stránka neexistuje", text: "Kapitola se mohla přejmenovat. Najdeš ji v seznamu předmětů.", open: "Otevřít předměty" },

  semester: (n) => `${n}. semestr`,
  semShort: (n) => `${n}. sem`,
  credits: (n) => pl(n, "kredit", "kredity", "kreditů"),
  doneOf: (a, n) => `Hotovo ${a} z ${ofChapters(n)}`,
  days: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
  todayIs: (d) => `Dnes je ${d}`,
  inDays: (n) => (n === 0 ? "dnes" : n === 1 ? "zítra" : n < 0 ? "probíhá" : `za ${days(n)}`),

  home: {
    h1: "Celé studium jako jedna matice",
    lead: (p) => `${p}, VŠB-TUO. Sloupec je semestr, prvek je předmět. Za každým jsou kapitoly, testy a tvoje výsledky.`,
    resume: "Pokračovat", start: "Začít",
    teaching: (sem, week, left) => `${sem}. semestr, ${week}. týden. Do konce výuky ${days(left)}.`,
    exams: (sem, left) => `${sem}. semestr, zkouškové období. Zbývá ${days(left)}.`,
    free: (sem) => `${sem}. semestr, volno mezi semestry.`,
    readout: (a, n) => `${a} z ${ofChapters(n)} hotovo`,
    noChaptersYet: "zatím bez kapitol", noChapters: "bez kapitol",
    ready: "s obsahem", outline: "osnova", later: "později",
    thisWeek: (c) => `Tento týden: ${c}`,
    allSubjects: "Všechny semestry a předměty",
    upcoming: "Nejbližší termíny", nothing: "V kalendáři nic není.", openCalendar: "Otevřít kalendář a přidat termín",
  },

  plan: {
    lead: ["6 semestrů. Seznam je podle ", "studijního plánu 2025/2026 v Edisonu", "; pokud se tvůj plán liší, platí Edison."],
    now: "právě teď", optional: "Povinně volitelné",
  },

  subject: {
    noOutline: "Tento předmět zatím nemá osnovu. Přibude, až se k němu dostaneš.",
    hours: (h) => `rozsah ${h}`, edison: "Předmět v Edisonu",
    chapters: "Kapitoly", tests: "Testy a opakování", points: "Moje body ze školy",
    dates: "Termíny", noDates: "K tomuto předmětu ještě nemáš žádný termín.", addDate: "Přidat termín",
    tag: { z1: "1. zápočet", z2: "2. zápočet", sk: "zkouška" },
    doneOf: (a, n) => `Hotovo ${a} z ${ofChapters(n)}`,
    done: "hotová", thisWeek: "tento týden", outline: "osnova",
    quiz: (a, n) => `mini-test ${a}/${n}`, topics: (a, n) => `témata ${a}/${n}`,
    min: (n) => ` (min. ${n})`,
    need: (exam, n) => `${exam ? "U zkoušky" : "Na zápočet"} je třeba aspoň ${n}.`,
    have: (n) => `Máš ${n}, minimum je splněno.`, missing: (n) => `Chybí ${n}.`,
    enoughE: "Na známku E máš dost bodů.", missingE: (n) => `Do 51 bodů na E chybí ${n}.`,
    attempts: (n, best) => `${pl(n, "pokus", "pokusy", "pokusů")} o test nebo zkoušku, nejlepší na ${best} %.`,
  },

  chapter: {
    week: (n) => `${n}. týden`, chapter: (n) => `${n}. kapitola`,
    outlineOnly: "Tato kapitola má zatím jen osnovu. Odškrtni si, co už umíš.",
    notTranslated: "Tato kapitola ještě není přeložená, proto je slovensky.",
    more: "Další kapitoly", list: (s) => `Kapitoly: ${s}`,
    isDone: "Kapitola je hotová", markDone: "Označit jako hotovou",
  },

  video: {
    title: "Video", play: (t) => `Přehrát video ${t}`, open: "Otevřít na YouTube", other: "Jiné vysvětlení téže látky",
    lang: { sk: "slovensky", cs: "česky", en: "anglicky" },
  },

  quiz: {
    attempts: (last, best, max) => `Poslední pokus ${last}/${max}, nejlepší ${best}/${max}.`,
    ok: "správně", bad: "špatně", check: "Vyhodnotit test", retry: "Zkusit znovu",
    score: (ok, n) => `${ok} z ${n} správně.`,
    great: "Teorie sedí.", good: "Dobrý základ, podívej se na chyby.", poor: "Vrať se k teorii a zkus to znovu.",
    answered: (a, n) => `Zodpovězeno ${a} z ${n}.`,
  },

  exam: {
    saved: (a, max) => `Uloženo: ${a} z ${max}.`,
    passed: (min) => `U zkoušky by to stačilo, minimum je ${min}.`,
    failed: (min) => `Pod minimem ${min} bodů. Podívej se na příklady, kde chybí nejvíc bodů.`,
    timeUp: "Čas!", pause: "Pauza", resume: "Pokračovat", start: "Spustit čas", reset: "Vynulovat čas",
    best: (best, max, n) => `Nejlepší výsledek ${best}/${max}, počet pokusů: ${n}.`,
    myPoints: "Moje body", outOf: (n) => `z ${n}`, save: "Uložit výsledek",
    draft: "Body se průběžně ukládají, sečtou se po uložení.", empty: "Oboduj se u příkladů nebo zaškrtni teorii.",
  },

  cal: {
    source: ["Školní termíny jsou z ", "harmonogramu FMT 2026/2027", ". Číslo vlevo je týden výuky."],
    kinds: { skuska: "Zkouška", zapocet: "Zápočet", odovzdanie: "Odevzdání", ucenie: "Učení", ine: "Jiné" },
    errTitle: "Napiš název termínu.", errDate: "Vyber datum.", errEnd: "Konec je dřív než začátek.",
    name: "Název", namePh: "Zkouška z lineární algebry", kind: "Typ", subject: "Předmět", none: "Žádný",
    date: "Datum", time: "Čas", end: "Konec, pokud trvá víc dní", note: "Poznámka", notePh: "Místnost, co si přinést",
    save: "Uložit termín", cancel: "Zrušit", today: "Dnes", prev: "Předchozí měsíc", next: "Následující měsíc",
    weekNo: (n) => `${n}. týden výuky`, studied: "Den s učením",
    steps: (n) => `V tento den: ${pl(n, "krok", "kroky", "kroků")} v učení (odpovědi a hotové kapitoly).`,
    empty: "Na tento den nemáš nic naplánováno.", official: "harmonogram FMT", range: (a, b) => `${a} až ${b}`,
    edit: "Upravit", remove: "Smazat", confirm: (t) => `Smazat termín „${t}“?`, add: "Přidat termín",
  },

  prog: {
    when: "Dny s učením",
    active: (n) => `Za posledních 16 týdnů: ${days(n)} s učením.`,
    noActivity: "Až odpovíš na první otázku nebo dokončíš kapitolu, vybarví se tu dnešní den.",
    activityLabel: (n) => `Aktivita za 16 týdnů, ${pl(n, "aktivní den", "aktivní dny", "aktivních dní")}`,
    repeat: "Co zopakovat", wrong: (n) => pl(n, "špatná odpověď", "špatné odpovědi", "špatných odpovědí"),
    noWrong: "Tady se objeví kapitoly, ve kterých máš špatné odpovědi. Až je opravíš, zmizí.",
    subject: "Předmět", chapters: "Kapitoly", share: "Podíl", correct: "Otázky správně", of: (a, n) => `${a} z ${n}`,
    tests: "Testy a simulace", at: "Kdy", test: "Test", result: "Výsledek",
    noTests: ["Zatím žádný pokus. Zkus ", "velký test z lineární algebry", "."],
    backup: "Záloha",
    backupAbout: "Výsledky, body i termíny jsou jen v tomto prohlížeči. Pokud smažeš jeho data, zmizí. Na jiné zařízení je přeneseš souborem.",
    download: "Stáhnout zálohu", upload: "Nahrát zálohu", clear: "Smazat všechno",
    downloaded: "Záloha je stažená.", loaded: "Záloha je nahraná.", badFile: "Tento soubor není záloha z této stránky. Nic se nezměnilo.",
    confirmLoad: "Záloha nahradí všechny výsledky v tomto prohlížeči. Pokračovat?",
    confirmClear: "Opravdu smazat všechny výsledky, body a termíny? Nejde to vrátit.", cleared: "Všechno je smazané.",
  },
};
