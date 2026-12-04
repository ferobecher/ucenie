import { ch, credit, exam, type SubjectContent } from "../helpers";

const content: SubjectContent = {
  about: "Prečo majú materiály také vlastnosti, aké majú: kryštály, fázové diagramy, sústava železo-uhlík a hlavné skupiny materiálov. Podľa opory Nauka o materiálu I, s diagramami, v ktorých sa dá hýbať zliatinou aj teplotou.",
  weekly: true,
  chapters: [
    ch("uvod", "Úvod do štúdia materiálov", "druhy materiálov; metódy štúdia štruktúry; základy metalografie", { note: "Prednáška a cvičenie, mimo opory" }),
    ch("mechanicke-vlastnosti", "Úžitkové a mechanické vlastnosti", "ťahová skúška; skúšky tvrdosti; Charpyho skúška rázom v ohybe", { note: "Program 1" }),
    ch("krystalografia", "Kryštalografia, poruchy a difúzia", "kryštálové mriežky; roviny a smery; poruchy stavby; základy difúzie", { note: "Program 2, opora 2 až 4" }),
    ch("termodynamika", "Termodynamika a tuhnutie", "sústava, zložka, fáza; Gibbsov zákon fáz; homogénna a heterogénna nukleácia; kritická veľkosť zárodku", { note: "Opora 1 a 5" }),
    ch("binarne-diagramy", "Binárne diagramy: neobmedzená rozpustnosť", "likvidus a solidus; pákové pravidlo; krivky chladnutia", { note: "Opora 6 a 7" }),
    ch("eutektikum-peritektikum", "Eutektická a peritektická reakcia", "eutektická reakcia; peritektická reakcia; obmedzená rozpustnosť", { note: "Opora 8 a 9" }),
    ch("premeny-v-pevnom-stave", "Eutektoidná reakcia a zložitejšie diagramy", "eutektoidná a peritektoidná reakcia; intermediárne fázy; čítanie zložitých diagramov", { note: "Program 3, opora 10 až 12" }),
    ch("fe-c-diagram", "Metastabilný diagram Fe-C", "dôležité body a teploty; základné reakcie; fázový a štruktúrny opis", { note: "Opora 13 a 14" }),
    ch("fe-c-struktury", "Štruktúry v sústave Fe-C", "ferit, austenit, cementit; perlit a ledeburit; podeutektoidné a nadeutektoidné ocele", { note: "Opora 14" }),
    ch("fe-c-vypocty", "Výpočty v sústave Fe-C", "fázové zloženie; štruktúrne zloženie; pákové pravidlo v praxi", { note: "Opora 14" }),
    ch("liatiny-premeny", "Stabilná sústava Fe-C a premeny austenitu", "grafitické liatiny; perlit a ferit; bainit; martenzit", { note: "Opora 15 a 16" }),
    ch("kovy-keramika", "Kovy a keramika", "ocele a liatiny; zliatiny Al, Cu a Ni; pórovitá a technická keramika", { note: "Program 3, mimo opory" }),
    ch("polymery-kompozity", "Polyméry a kompozity", "termoplasty, reaktoplasty, elastoméry; delenie podľa výstuže; delenie podľa matrice", { note: "Mimo opory" }),
  ],
  extras: [
    { slug: "vypocty-diagramy", title: "Precvičenie výpočtov", about: "Tri varianty: kryštalografia, páka, krivky chladnutia, Fe-C" },
    { slug: "kontrolne-otazky", title: "Kontrolné otázky", about: "Otázky v poradí opory s krátkymi odpoveďami" },
    { slug: "velky-test", title: "Veľký test z celej látky", about: "20 otázok, vyhodnotia sa naraz" },
    { slug: "simulacia-skusky", title: "Simulácia skúšky", about: "70 bodov, 90 minút, časovač" },
    { slug: "tahak", title: "Ťahák", about: "Čísla, vzorce a tabuľky" },
  ],
  assessments: [credit(30), exam(70)],
  min: { zápočet: 15, skúška: 36 },
};

export default content;
