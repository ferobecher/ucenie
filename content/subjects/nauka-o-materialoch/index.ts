import { ch, credit, exam, type SubjectContent } from "../helpers";

const content: SubjectContent = {
  about: "Prečo majú materiály také vlastnosti, aké majú: kryštály, fázové diagramy, sústava železo-uhlík a hlavné skupiny materiálov. Podľa prednášok, cvičení a opory Nauka o materiálu I, s diagramami, v ktorých sa dá hýbať zliatinou aj teplotou. Programy z cvičení majú vlastné strany.",
  weekly: true,
  chapters: [
    ch("uvod", "Úvod do štúdia materiálov", "druhy materiálov; metódy štúdia štruktúry; základy metalografie", { note: "Prednáška 1 a 3, cvičenie z metalografie" }),
    ch("mechanicke-vlastnosti", "Úžitkové a mechanické vlastnosti", "ťahová skúška; skúšky tvrdosti; Charpyho skúška rázom v ohybe", { note: "Prednáška 2, Program 1" }),
    ch("krystalografia", "Kryštalografia, poruchy a difúzia", "kryštálové mriežky; roviny a smery; poruchy stavby; základy difúzie", { note: "Prednáška 3, Program 2, opora 2 až 4" }),
    ch("termodynamika", "Termodynamika a tuhnutie", "sústava, zložka, fáza; Gibbsov zákon fáz; homogénna a heterogénna nukleácia; kritická veľkosť zárodku", { note: "Prednáška 2 a 3, opora 1 a 5" }),
    ch("binarne-diagramy", "Binárne diagramy: neobmedzená rozpustnosť", "likvidus a solidus; pákové pravidlo; krivky chladnutia", { note: "Prednáška 4, Program 3, opora 6 a 7" }),
    ch("eutektikum-peritektikum", "Eutektická a peritektická reakcia", "eutektická reakcia; peritektická reakcia; obmedzená rozpustnosť", { note: "Prednáška 4, Program 3, opora 8 a 9" }),
    ch("premeny-v-pevnom-stave", "Eutektoidná reakcia a zložitejšie diagramy", "eutektoidná a peritektoidná reakcia; intermediárne fázy; čítanie zložitých diagramov", { note: "Prednáška 4, Program 3, opora 10 až 12" }),
    ch("fe-c-diagram", "Metastabilný diagram Fe-C", "dôležité body a teploty; základné reakcie; fázový a štruktúrny opis", { note: "Prednáška 5, pracovný list I, opora 13 a 14" }),
    ch("fe-c-struktury", "Štruktúry v sústave Fe-C", "ferit, austenit, cementit; perlit a ledeburit; podeutektoidné a nadeutektoidné ocele", { note: "Prednáška 5, pracovný list II, opora 14" }),
    ch("fe-c-vypocty", "Výpočty v sústave Fe-C", "fázové zloženie; štruktúrne zloženie; pákové pravidlo v praxi", { note: "Prednáška 5, pracovný list III, opora 14" }),
    ch("liatiny-premeny", "Stabilná sústava Fe-C a premeny austenitu", "grafitické liatiny; perlit a ferit; bainit; martenzit", { note: "Prednáška 5, opora 15 a 16" }),
    ch("kovy-keramika", "Kovy a keramika", "ocele a liatiny; zliatiny Al, Cu a Ni; pórovitá a technická keramika", { note: "Prednáška 4 (kovy) a prednáška o keramike" }),
    ch("polymery-kompozity", "Polyméry a kompozity", "termoplasty, reaktoplasty, elastoméry; delenie podľa výstuže; delenie podľa matrice", { note: "Prednáška o polyméroch a kompozitoch" }),
  ],
  extras: [
    { slug: "cvicenie-mechanicke-skusky", title: "Program 1: mechanické skúšky", about: "Ťahový diagram, Charpy a 10 zadaní" },
    { slug: "cvicenie-millerove-indexy", title: "Program 2: Millerove indexy", about: "Smery, roviny, uhly a 25 zadaní" },
    { slug: "cvicenie-mriezka", title: "Výpočty s mriežkou", about: "Zaplnenie, hustota, dutiny, vakancie a difúzia" },
    { slug: "cvicenie-binarne-diagramy", title: "Program 3: binárne diagramy", about: "Postup popisu, krivky chladnutia a 10 zadaní" },
    { slug: "cvicenie-fe-c-opis", title: "Opis diagramu Fe-C", about: "Slepý diagram: fázy, štruktúry a značky" },
    { slug: "cvicenie-metalografia", title: "Kvantitatívna metalografia", about: "Podiel perlitu, obsah uhlíka a veľkosť zrna" },
    { slug: "vypocty-diagramy", title: "Precvičenie výpočtov", about: "Tri varianty: kryštalografia, páka, krivky chladnutia, Fe-C" },
    { slug: "kontrolne-otazky", title: "Kontrolné otázky", about: "Otázky z opory a prednášok s krátkymi odpoveďami" },
    { slug: "velky-test", title: "Veľký test z celej látky", about: "20 otázok, vyhodnotia sa naraz" },
    { slug: "simulacia-skusky", title: "Simulácia skúšky", about: "70 bodov, 90 minút, časovač" },
    { slug: "tahak", title: "Ťahák", about: "Čísla, vzorce a tabuľky" },
  ],
  assessments: [credit(30), exam(70)],
  min: { zápočet: 15, skúška: 36 },
};

export default content;
