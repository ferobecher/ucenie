import { ch, type SubjectContent } from "../helpers";

const content: SubjectContent = {
  about: "Od násobenia matíc po vlastné čísla. Drží sa školských prednášok a cvičení. Kapitoly majú postupy krok za krokom, obrázky, s ktorými sa dá hýbať, mini-test a príklady z cvičení a skúšok.",
  weekly: true,
  chapters: [
    ch("matice", "Matice a maticové operácie", "vektory a súčin matíc; transpozícia; blokové matice", { tag: "z1", note: "Zápočet 1, skúška" }),
    ch("sustavy", "Sústavy lineárnych rovníc a Gaussova eliminácia", "elementárne úpravy; stupňovitý tvar; Frobeniova veta", { tag: "z1", note: "Zápočet 1, skúška (príklad 1)" }),
    ch("inverzna-matica-lu", "Inverzná matica a LU rozklad", "Gaussova-Jordanova metóda; LU rozklad AP = LU", { tag: "z1", note: "Zápočet 1, skúška (príklad 2)" }),
    ch("vektorove-priestory", "Vektorové priestory a podpriestory", "axiómy; podpriestor, prienik a súčet; lineárna kombinácia", { tag: "z1", note: "Zápočet 1, skúška (teória)" }),
    ch("nezavislost-baza", "Lineárna nezávislosť, báza, súradnice", "nezávislosť; báza; súradnice", { tag: "z2", note: "Zápočet 2, skúška (príklad 2)" }),
    ch("dimenzia-hodnost", "Dimenzia, hodnosť matice a riešenie sústav", "dimenzia; hodnosť; štruktúra riešení", { tag: "z2", note: "Zápočet 2, skúška" }),
    ch("linearne-zobrazenia", "Lineárne zobrazenia", "matica zobrazenia; nulový priestor a obor hodnôt; zmena bázy", { tag: "z2", note: "Zápočet 2, skúška (príklad 3)" }),
    ch("bilinearne-formy", "Bilineárne a kvadratické formy", "matica formy; symetrická časť; zmena bázy", { tag: "z2", note: "Zápočet 2, skúška (príklad 4)" }),
    ch("klasifikacia-foriem", "Klasifikácia kvadratických foriem", "definitnosť; elementárne kongruencie; zákon zotrvačnosti", { tag: "z2", note: "Zápočet 2, skúška (príklad 5)" }),
    ch("ortogonalita", "Skalárny súčin a ortogonalita", "skalárny súčin; Gramov-Schmidtov proces; projekcia", { tag: "z2", note: "Zápočet 2, skúška" }),
    ch("determinanty", "Determinanty", "algebraické doplnky a rozvoj; vlastnosti; Cramerovo pravidlo", { tag: "sk", note: "Skúška (príklad 4)" }),
    ch("vlastne-cisla", "Vlastné čísla a vlastné vektory", "charakteristický polynóm; vlastné vektory; Geršgorinova veta", { tag: "sk", note: "Skúška (príklad 5)" }),
    ch("aplikacie", "Aplikácie lineárnej algebry", "geometrické zobrazenia; priehyb drôtu; materiály a výpočty", { tag: "sk", note: "Aplikácie, skúška nanečisto" }),
  ],
  extras: [
    { slug: "zapocet-2", title: "Príprava na 2. zápočet", about: "Tri varianty písomky s riešeniami" },
    { slug: "domaci-ukol-6", title: "Domáci úkol, verzia 6", about: "Šesť príkladov s riešením, teóriou a skratkami" },
    { slug: "vzorove-skusky", title: "Vzorové skúšky", about: "Päť písomiek v školskom formáte s riešeniami" },
    { slug: "velky-test", title: "Veľký test z celej látky", about: "20 otázok, vyhodnotia sa naraz" },
    { slug: "simulacia-skusky", title: "Simulácia skúšky", about: "70 bodov, 105 minút, časovač" },
    { slug: "pisomky-vsb", title: "Písomky z VŠB", about: "Vyriešená skúška z roku 2024 a odkazy" },
    { slug: "recap", title: "Rýchly recap", about: "Vzorce a algoritmy na poslednú chvíľu, videá" },
    { slug: "ustna-skuska", title: "Ústna skúška, nezbytné minimum", about: "23 definícií, 9 viet a drobné dôkazy, kartičky a mini-test" },
  ],
  assessments: [
    { id: "p1", name: "Písomka 1", max: 12, part: "zápočet" },
    { id: "p2", name: "Písomka 2", max: 12, part: "zápočet" },
    { id: "projekt", name: "Projekt", max: 6, part: "zápočet" },
    { id: "skuska", name: "Skúška", max: 70, part: "skúška" },
  ],
  min: { zápočet: 10, skúška: 21 },
};

export default content;
