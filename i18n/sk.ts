/** Slovenské texty stránky. cs.ts a en.ts musia mať rovnaké kľúče, inak neprejde build. */
const pl = (n: number, one: string, few: string, many: string) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
const days = (n: number) => pl(n, "deň", "dni", "dní");
const ofChapters = (n: number) => pl(n, "kapitoly", "kapitol", "kapitol");

export const sk = {
  locale: "sk-SK",
  site: "Učenie",
  siteTitle: "Učenie: celé štúdium ako jedna matica",
  siteAbout: "Študijný zošit k programu Výpočtové technológie v materiálových vedách na VŠB-TUO: kapitoly, testy, kalendár a progres.",
  skip: "Preskočiť na obsah",
  mainNav: "Hlavná navigácia",
  theme: "Prepnúť svetlý a tmavý režim",
  language: "Jazyk",
  subjects: "Predmety",
  calendar: "Kalendár",
  progress: "Progres",
  saveFailed: "Prehliadač odmietol uložiť zmeny. Uvoľni miesto alebo vypni anonymný režim, inak o ne po zatvorení prídeš.",
  footer: "Výsledky sú uložené len v tomto prehliadači. Zálohu si stiahneš na stránke Progres.",
  notFound: { title: "Táto stránka neexistuje", text: "Kapitola sa mohla premenovať. Nájdeš ju v zozname predmetov.", open: "Otvoriť predmety" },

  semester: (n: number) => `${n}. semester`,
  semShort: (n: number) => `${n}. sem`,
  credits: (n: number) => pl(n, "kredit", "kredity", "kreditov"),
  doneOf: (a: number, n: number) => `Hotových ${a} z ${ofChapters(n)}`,
  days: ["Po", "Ut", "St", "Št", "Pi", "So", "Ne"],
  todayIs: (d: string) => `Dnes je ${d}`,
  inDays: (n: number) => (n === 0 ? "dnes" : n === 1 ? "zajtra" : n < 0 ? "prebieha" : `o ${days(n)}`),

  home: {
    h1: "Celé štúdium ako jedna matica",
    lead: (p: string) => `${p}, VŠB-TUO. Stĺpec je semester, prvok je predmet. Za každým sú kapitoly, testy a tvoje výsledky.`,
    resume: "Pokračovať", start: "Začať",
    teaching: (sem: number, week: number, left: number) => `${sem}. semester, ${week}. týždeň. Do konca výučby ${days(left)}.`,
    exams: (sem: number, left: number) => `${sem}. semester, skúškové obdobie. Zostáva ${days(left)}.`,
    free: (sem: number) => `${sem}. semester, voľno medzi semestrami.`,
    readout: (a: number, n: number) => `${a} z ${ofChapters(n)} hotových`,
    noChaptersYet: "zatiaľ bez kapitol", noChapters: "bez kapitol",
    ready: "s obsahom", outline: "osnova", later: "neskôr",
    thisWeek: (c: string) => `Tento týždeň: ${c}`,
    allSubjects: "Všetky semestre a predmety",
    upcoming: "Najbližšie termíny", nothing: "V kalendári nič nie je.", openCalendar: "Otvoriť kalendár a pridať termín",
  },

  plan: {
    lead: ["6 semestrov. Zoznam je podľa ", "študijného plánu 2025/2026 v Edisone", "; ak sa tvoj plán líši, platí Edison."],
    now: "práve teraz", optional: "Povinne voliteľné",
  },

  subject: {
    noOutline: "Tento predmet zatiaľ nemá osnovu. Pribudne, keď sa k nemu dostaneš.",
    hours: (h: string) => `rozsah ${h}`, edison: "Predmet v Edisone",
    chapters: "Kapitoly", tests: "Testy a opakovanie", points: "Moje body zo školy",
    dates: "Termíny", noDates: "K tomuto predmetu ešte nemáš žiadny termín.", addDate: "Pridať termín",
    tag: { z1: "1. zápočet", z2: "2. zápočet", sk: "skúška" },
    doneOf: (a: number, n: number) => `Hotové ${a} z ${ofChapters(n)}`,
    done: "hotová", thisWeek: "tento týždeň", outline: "osnova",
    quiz: (a: number, n: number) => `mini-test ${a}/${n}`, topics: (a: number, n: number) => `témy ${a}/${n}`,
    min: (n: number) => ` (min. ${n})`,
    need: (exam: boolean, n: number) => `${exam ? "Na skúške" : "Na zápočet"} treba aspoň ${n}.`,
    have: (n: number) => `Máš ${n}, minimum je splnené.`, missing: (n: number) => `Chýba ${n}.`,
    enoughE: "Na známku E máš dosť bodov.", missingE: (n: number) => `Do 51 bodov na E chýba ${n}.`,
    attempts: (n: number, best: number) => `${pl(n, "pokus", "pokusy", "pokusov")} o test alebo skúšku, najlepší na ${best} %.`,
  },

  chapter: {
    week: (n: number) => `${n}. týždeň`, chapter: (n: number) => `${n}. kapitola`,
    outlineOnly: "Táto kapitola má zatiaľ len osnovu. Odškrtni si, čo už vieš.",
    notTranslated: "Táto kapitola ešte nie je preložená, preto je po slovensky.",
    more: "Ďalšie kapitoly", list: (s: string) => `Kapitoly: ${s}`,
    isDone: "Kapitola je hotová", markDone: "Označiť ako hotovú",
  },

  video: {
    title: "Video", play: (t: string) => `Prehrať video ${t}`, open: "Otvoriť na YouTube", other: "Iné vysvetlenie tej istej látky",
    lang: { sk: "slovensky", cs: "česky", en: "anglicky" },
  },

  quiz: {
    attempts: (last: number, best: number, max: number) => `Posledný pokus ${last}/${max}, najlepší ${best}/${max}.`,
    ok: "správne", bad: "nesprávne", check: "Vyhodnotiť test", retry: "Skúsiť znova",
    score: (ok: number, n: number) => `${ok} z ${n} správne.`,
    great: "Teória sedí.", good: "Dobrý základ, pozri si chyby.", poor: "Vráť sa k teórii a skús znova.",
    answered: (a: number, n: number) => `Zodpovedané ${a} z ${n}.`,
  },

  exam: {
    saved: (a: number, max: number) => `Uložené: ${a} z ${max}.`,
    passed: (min: number) => `Na skúške by to stačilo, minimum je ${min}.`,
    failed: (min: number) => `Pod minimom ${min} bodov. Pozri sa na príklady, kde chýba najviac bodov.`,
    timeUp: "Čas!", pause: "Pauza", resume: "Pokračovať", start: "Spustiť čas", reset: "Vynulovať čas",
    best: (best: number, max: number, n: number) => `Najlepší výsledok ${best}/${max}, počet pokusov: ${n}.`,
    myPoints: "Moje body", outOf: (n: number) => `z ${n}`, save: "Uložiť výsledok",
    draft: "Body sa priebežne ukladajú, sčítajú sa po uložení.", empty: "Oboduj sa pri príkladoch alebo zaškrtni teóriu.",
  },

  cal: {
    source: ["Školské termíny sú z ", "harmonogramu FMT 2026/2027", ". Číslo vľavo je týždeň výučby."],
    kinds: { skuska: "Skúška", zapocet: "Zápočet", odovzdanie: "Odovzdanie", ucenie: "Učenie", ine: "Iné" },
    errTitle: "Napíš názov termínu.", errDate: "Vyber dátum.", errEnd: "Koniec je skôr ako začiatok.",
    name: "Názov", namePh: "Skúška z lineárnej algebry", kind: "Typ", subject: "Predmet", none: "Žiadny",
    date: "Dátum", time: "Čas", end: "Koniec, ak trvá viac dní", note: "Poznámka", notePh: "Miestnosť, čo si priniesť",
    save: "Uložiť termín", cancel: "Zrušiť", today: "Dnes", prev: "Predchádzajúci mesiac", next: "Nasledujúci mesiac",
    weekNo: (n: number) => `${n}. týždeň výučby`, studied: "Deň s učením",
    steps: (n: number) => `V tento deň: ${pl(n, "krok", "kroky", "krokov")} v učení (odpovede a hotové kapitoly).`,
    empty: "Na tento deň nemáš nič naplánované.", official: "harmonogram FMT", range: (a: string, b: string) => `${a} až ${b}`,
    edit: "Upraviť", remove: "Zmazať", confirm: (t: string) => `Zmazať termín „${t}“?`, add: "Pridať termín",
  },

  prog: {
    when: "Dni s učením",
    active: (n: number) => `Za posledných 16 týždňov: ${days(n)} s učením.`,
    noActivity: "Keď odpovieš na prvú otázku alebo dokončíš kapitolu, zafarbí sa tu dnešný deň.",
    activityLabel: (n: number) => `Aktivita za 16 týždňov, ${pl(n, "aktívny deň", "aktívne dni", "aktívnych dní")}`,
    repeat: "Čo zopakovať", wrong: (n: number) => pl(n, "nesprávna odpoveď", "nesprávne odpovede", "nesprávnych odpovedí"),
    noWrong: "Tu sa objavia kapitoly, v ktorých máš nesprávne odpovede. Keď ich opravíš, zmiznú.",
    subject: "Predmet", chapters: "Kapitoly", share: "Podiel", correct: "Otázky správne", of: (a: number, n: number) => `${a} z ${n}`,
    tests: "Testy a simulácie", at: "Kedy", test: "Test", result: "Výsledok",
    noTests: ["Zatiaľ žiadny pokus. Skús ", "veľký test z lineárnej algebry", "."],
    backup: "Záloha",
    backupAbout: "Výsledky, body aj termíny sú len v tomto prehliadači. Ak vymažeš jeho dáta, zmiznú. Na iné zariadenie ich prenesieš súborom.",
    download: "Stiahnuť zálohu", upload: "Nahrať zálohu", clear: "Vymazať všetko",
    downloaded: "Záloha je stiahnutá.", loaded: "Záloha je nahratá.", badFile: "Tento súbor nie je záloha z tejto stránky. Nič sa nezmenilo.",
    confirmLoad: "Záloha nahradí všetky výsledky v tomto prehliadači. Pokračovať?",
    confirmClear: "Naozaj vymazať všetky výsledky, body a termíny? Nedá sa to vrátiť.", cleared: "Všetko je vymazané.",
  },
};

export type Dict = typeof sk;
