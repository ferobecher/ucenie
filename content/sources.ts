import type { Lang } from "@/i18n";

/**
 * Z akých materiálov vznikol obsah. Uvádzaj len školské a nahraté materiály, ktoré sa naozaj použili.
 * Všetko ostatné je internet/AI a nerozpisuje sa. Príprava pred štúdiom zdroje nemá.
 * Pri novej kapitole s obsahom je záznam povinný, bez neho build spadne.
 */
type Text = Record<Lang, string>;
/** short: do riadku v kapitole, title a use: do prehľadu pri predmete. */
export type Source = { short: Text; title: Text; use: Text };
/** own: odhad, koľko percent je z uvedených materiálov. Zvyšok do 100 je internet/AI. */
type Origin = { from: string[]; own: number };
type SubjectSources = { list: Record<string, Source>; pages: Record<string, Origin> };

const x = (sk: string, cs: string, en: string): Text => ({ sk, cs, en });
const o = (own: number, ...from: string[]): Origin => ({ from, own });

const edison: Source = {
  short: x("osnova z Edisonu", "osnova z Edisonu", "the Edison syllabus"),
  title: x("Edison", "Edison", "Edison"),
  use: x("Osnova predmetu, poradie tém a hodnotenie", "Osnova předmětu, pořadí témat a hodnocení", "Syllabus, order of topics and grading"),
};

export const sources: Record<string, SubjectSources | undefined> = {
  "linearna-algebra": {
    list: {
      prednasky: {
        short: x("prednášky", "přednášky", "lectures"),
        title: x("Prednášky z Lineárnej algebry", "Přednášky z Lineární algebry", "Linear Algebra lectures"),
        use: x("Definície, vety, značenie a postupy vo všetkých kapitolách, príklady použitia z úvodnej prednášky", "Definice, věty, značení a postupy ve všech kapitolách, příklady použití z úvodní přednášky", "Definitions, theorems, notation and procedures in all chapters, the applications from the opening lecture"),
      },
      cvicenia: {
        short: x("cvičenia", "cvičení", "classes"),
        title: x("Podklady k cvičeniam a listy úloh s výsledkami", "Podklady ke cvičením a listy úloh s výsledky", "Class notes and problem sheets with results"),
        use: x("Príklady označené „z cvičení“ a postup pri riešení", "Příklady označené „ze cvičení“ a postup při řešení", "Problems marked “from class” and the way they are solved"),
      },
      zbierka: {
        short: x("zbierka úloh", "sbírka úloh", "the problem book"),
        title: x("Zbierka riešených úloh z lineárnej algebry (VŠB)", "Sbírka řešených úloh z lineární algebry (VŠB)", "Collection of solved linear algebra problems (VŠB)"),
        use: x("Klasifikácia foriem, projekcia do roviny, determinanty, vlastné vektory a Geršgorinova veta", "Klasifikace forem, projekce do roviny, determinanty, vlastní vektory a Geršgorinova věta", "Classification of forms, projection onto a plane, determinants, eigenvectors and Gershgorin's theorem"),
      },
      vzory: {
        short: x("vzorové písomky", "vzorové písemky", "sample papers"),
        title: x("Päť vzorových skúškových písomiek predmetu", "Pět vzorových zkouškových písemek předmětu", "Five sample exam papers of the subject"),
        use: x("Všetky sú vyriešené vo Vzorových skúškach, ich zadania sú aj v krokových úlohách", "Všechny jsou vyřešené ve Vzorových zkouškách, jejich zadání jsou i v krokových úlohách", "All are solved in Sample exams, their problems are also in the step-by-step tasks"),
      },
      zapocet: {
        short: x("1. zápočet", "1. zápočet", "credit test 1"),
        title: x("Zadanie 1. zápočtovej písomky", "Zadání 1. zápočtové písemky", "Credit test 1 paper"),
        use: x("Príklady v prvých štyroch kapitolách a štýl prípravy na 2. zápočet", "Příklady v prvních čtyřech kapitolách a styl přípravy na 2. zápočet", "Problems in the first four chapters and the style of the credit test 2 practice"),
      },
      skuska: {
        short: x("skúška z roku 2024", "zkouška z roku 2024", "the 2024 exam"),
        title: x("Skúšková písomka z 13. 6. 2024", "Zkoušková písemka z 13. 6. 2024", "Exam paper from 13 June 2024"),
        use: x("Vyriešená v Písomkách z VŠB, podľa nej je postavená simulácia skúšky", "Vyřešená v Písemkách z VŠB, podle ní je postavená simulace zkoušky", "Solved in VŠB exam papers, and the model for the exam simulation"),
      },
      vzor: {
        short: x("vzorová skúška VŠB", "vzorová zkouška VŠB", "the VŠB mock exam"),
        title: x("Skúška nanečisto z prednášok VŠB", "Zkouška nanečisto z přednášek VŠB", "Mock exam from the VŠB lectures"),
        use: x("Prezentácia k poslednej prednáške: vzorové príklady v kapitolách a formát skúšky", "Prezentace k poslední přednášce: vzorové příklady v kapitolách a formát zkoušky", "Slides of the last lecture: sample problems in the chapters and the exam format"),
      },
      ukol: {
        short: x("domáci úkol 6", "domácí úkol 6", "homework 6"),
        title: x("Zadanie domáceho úkolu z LA, verzia 6", "Zadání domácího úkolu z LA, verze 6", "Linear Algebra homework paper, version 6"),
        use: x("Zadania príkladov v Domácom úkole 6", "Zadání příkladů v Domácím úkolu 6", "The problems in Homework 6"),
      },
      edison,
    },
    pages: {
      matice: o(55, "prednasky", "cvicenia", "zapocet"),
      sustavy: o(60, "prednasky", "cvicenia", "vzory", "zapocet", "vzor"),
      "inverzna-matica-lu": o(60, "prednasky", "cvicenia", "vzory", "zapocet"),
      "vektorove-priestory": o(55, "prednasky", "cvicenia", "zapocet"),
      "nezavislost-baza": o(55, "prednasky", "cvicenia", "vzory"),
      "dimenzia-hodnost": o(55, "prednasky", "cvicenia", "vzory"),
      "linearne-zobrazenia": o(50, "prednasky", "cvicenia", "vzory", "vzor"),
      "bilinearne-formy": o(55, "prednasky", "cvicenia", "vzory"),
      "klasifikacia-foriem": o(55, "prednasky", "cvicenia", "zbierka", "vzory"),
      ortogonalita: o(55, "prednasky", "cvicenia", "zbierka", "vzor"),
      determinanty: o(55, "prednasky", "cvicenia", "zbierka", "vzory", "vzor"),
      "vlastne-cisla": o(55, "prednasky", "cvicenia", "zbierka", "vzory", "vzor"),
      aplikacie: o(45, "prednasky"),
      "zapocet-2": o(30, "zapocet"),
      "domaci-ukol-6": o(25, "ukol", "prednasky"),
      "vzorove-skusky": o(95, "vzory", "prednasky"),
      "velky-test": o(25, "prednasky", "edison"),
      "simulacia-skusky": o(40, "skuska"),
      "pisomky-vsb": o(60, "skuska", "vzor"),
      recap: o(70, "prednasky"),
      "ustna-skuska": o(45, "prednasky"),
    },
  },

  "matematicka-analyza-1": {
    list: {
      skusky: {
        short: x("staršie skúšky", "starší zkoušky", "past exams"),
        title: x("Staršie skúšky z VŠB", "Starší zkoušky z VŠB", "Past VŠB exams"),
        use: x("Skeny písomiek: príklady označené „skúška“, štyri vyriešené varianty a simulácia skúšky", "Skeny písemek: příklady označené „zkouška“, čtyři vyřešené varianty a simulace zkoušky", "Scanned papers: problems marked as exam problems, four solved versions and the exam simulation"),
      },
      otazky: {
        short: x("vypracované otázky ku skúške", "zpracované otázky ke zkoušce", "worked-out exam questions"),
        title: x("Vypracované otázky ku skúške", "Zpracované otázky ke zkoušce", "Worked-out exam questions"),
        use: x("Fotky rukou písaných odpovedí: definície, vety a čo sa pri nich pýtajú", "Fotky ručně psaných odpovědí: definice, věty a na co se u nich ptají", "Photos of handwritten answers: definitions, theorems and what is asked about them"),
      },
      cvicenia: {
        short: x("cvičenia 10 až 14", "cvičení 10 až 14", "classes 10 to 14"),
        title: x("Cvičenia 10 až 14 a prehľady na testy", "Cvičení 10 až 14 a přehledy na testy", "Classes 10 to 14 and test overviews"),
        use: x("Vlastné poznámky v Obsidiane: extrémy, asymptoty, Taylorov polynóm, integrály a ich použitie", "Vlastní poznámky v Obsidianu: extrémy, asymptoty, Taylorův polynom, integrály a jejich použití", "Own Obsidian notes: extrema, asymptotes, Taylor polynomials, integrals and their applications"),
      },
      zbierka: {
        short: x("zbierka príkladov", "sbírka příkladů", "the problem collection"),
        title: x("Sbírka příkladů z matematické analýzy 1 (J. Bouchala, VŠB)", "Sbírka příkladů z matematické analýzy 1 (J. Bouchala, VŠB)", "Sbírka příkladů z matematické analýzy 1 (J. Bouchala, VŠB)"),
        use: x("Typy úloh od indukcie po priebeh funkcie", "Typy úloh od indukce po průběh funkce", "Problem types from induction to curve sketching"),
      },
      skripta: {
        short: x("skriptá", "skripta", "the textbook"),
        title: x("Skriptá z matematickej analýzy (PDF)", "Skripta z matematické analýzy (PDF)", "Mathematical analysis textbook (PDF)"),
        use: x("Len obsah a poradie kapitol, text z nich nie je", "Jen obsah a pořadí kapitol, text z nich není", "Only the contents and order of chapters, not the text"),
      },
      edison,
    },
    pages: {
      "ciselne-mnoziny": o(30, "otazky", "zbierka"),
      funkcie: o(40, "skusky", "otazky", "zbierka"),
      postupnosti: o(30, "otazky", "zbierka"),
      "limita-spojitost": o(45, "skusky", "otazky", "zbierka"),
      derivacia: o(40, "skusky", "otazky", "zbierka"),
      "taylorov-polynom": o(60, "skusky", "cvicenia"),
      "priebeh-funkcie": o(60, "cvicenia", "skusky", "zbierka"),
      "neurcity-integral": o(50, "cvicenia"),
      "metody-integracie": o(60, "skusky", "cvicenia"),
      "specialne-integraly": o(60, "skusky", "cvicenia"),
      "urcity-integral": o(40, "cvicenia", "otazky"),
      "vypocet-integralu": o(75, "skusky", "cvicenia"),
      "aplikacie-integralu": o(55, "cvicenia"),
      "nevlastne-integraly": o(10, "edison"),
      "zapocet-derivacie": o(50, "cvicenia"),
      "zapocet-integraly": o(50, "cvicenia"),
      "velky-test": o(20, "skusky", "otazky"),
      "simulacia-skusky": o(40, "skusky"),
      "skusky-vsb": o(60, "skusky"),
      kresliarka: o(0),
      tahak: o(30, "otazky", "cvicenia"),
    },
  },

  "zakladne-koncepty": {
    list: {
      edison,
      poznamky: {
        short: x("poznámky z prednášok", "poznámky z přednášek", "lecture notes"),
        title: x("Vlastné rukou písané poznámky z prednášok", "Vlastní ručně psané poznámky z přednášek", "Own handwritten lecture notes"),
        use: x("Príklady označené „z poznámok“: rozmery z elektriny, vztlak, pružina, skalárny a vektorový súčin, tenzory v materiáloch, derivácie, nabla a integrály", "Příklady označené „z poznámek“: rozměry z elektřiny, vztlak, pružina, skalární a vektorový součin, tenzory v materiálech, derivace, nabla a integrály", "Examples marked “from notes”: dimensions in electricity, lift, the spring, dot and cross products, tensors in materials, derivatives, nabla and integrals"),
      },
    },
    pages: {
      "otazky-fyziky": o(5, "edison"),
      "delenie-fyziky": o(5, "edison"),
      "rozmerova-analyza": o(45, "edison", "poznamky"),
      "zakony-zachovania": o(5, "edison"),
      "analogie-symetrie": o(5, "edison"),
      aproximacie: o(5, "edison"),
      "teoria-experiment": o(5, "edison"),
      "vektory-tenzory": o(50, "edison", "poznamky"),
      "diferencialny-pocet": o(55, "edison", "poznamky"),
      "komplexne-veliciny": o(5, "edison"),
      "fourierova-transformacia": o(5, "edison"),
      "numericke-vypocty": o(5, "edison"),
      biasy: o(5, "edison"),
    },
  },

  "nauka-o-materialoch": {
    list: {
      prednasky: {
        short: x("prednášky", "přednášky", "lectures"),
        title: x("Prednášky z Náuky o materiáloch, FMT VŠB (2023 a 2024)", "Přednášky z Nauky o materiálech, FMT VŠB (2023 a 2024)", "Lectures of the course, FMT VSB (2023 and 2024)"),
        use: x("Rozsah, značky a čísla v kapitolách: mechanické vlastnosti, stavba látok, diagramy, Fe-C, kovy, keramika, polyméry, kompozity", "Rozsah, značky a čísla v kapitolách: mechanické vlastnosti, stavba látek, diagramy, Fe-C, kovy, keramika, polymery, kompozity", "Scope, symbols and numbers in the chapters: mechanical properties, structure, diagrams, Fe-C, metals, ceramics, polymers, composites"),
      },
      cvicenia: {
        short: x("materiály z cvičení", "materiály ze cvičení", "class materials"),
        title: x("Cvičenia z Náuky o materiáloch: Programy 1 až 3, pracovné listy Fe-C, metalografia", "Cvičení z Nauky o materiálech: Programy 1 až 3, pracovní listy Fe-C, metalografie", "Classes of the course: Programs 1 to 3, Fe-C worksheets, metallography"),
        use: x("Zadania, postupy a riešené vzory na praktických stranách, diagramy sú prekreslené", "Zadání, postupy a řešené vzory na praktických stranách, diagramy jsou překreslené", "Assignments, procedures and model solutions on the practical pages, the diagrams are redrawn"),
      },
      opora: {
        short: x("opora Nauka o materiálu I", "opora Nauka o materiálu I", "the Nauka o materiálu I study text"),
        title: x("Študijná opora Nauka o materiálu I (J. Sojka, VŠB)", "Studijní opora Nauka o materiálu I (J. Sojka, VŠB)", "Study text Nauka o materiálu I (J. Sojka, VŠB)"),
        use: x("Výklad a poradie tém: kryštály, termodynamika, fázové diagramy, sústava Fe-C a kontrolné otázky", "Výklad a pořadí témat: krystaly, termodynamika, fázové diagramy, soustava Fe-C a kontrolní otázky", "Explanation and order of topics: crystals, thermodynamics, phase diagrams, the Fe-C system and review questions"),
      },
      pkm: {
        short: x("opora Progresivní materiály", "opora Progresivní materiály", "the Progresivní materiály study text"),
        title: x("Študijná opora Základy progresivních konstrukčních materiálů (J. Sojka, P. Váňová, VŠB)", "Studijní opora Základy progresivních konstrukčních materiálů (J. Sojka, P. Váňová, VŠB)", "Study text Základy progresivních konstrukčních materiálů (J. Sojka, P. Váňová, VŠB)"),
        use: x("Hliník a siluminy, tradičná a technická keramika, polyméry, vlákna, kritická dĺžka vlákna a špecifická pevnosť", "Hliník a siluminy, tradiční a technická keramika, polymery, vlákna, kritická délka vlákna a specifická pevnost", "Aluminium and silumins, traditional and technical ceramics, polymers, fibres, critical fibre length and specific strength"),
      },
      edison,
    },
    pages: {
      uvod: o(90, "prednasky", "cvicenia", "pkm"),
      "mechanicke-vlastnosti": o(95, "prednasky", "cvicenia"),
      krystalografia: o(95, "opora", "prednasky", "cvicenia"),
      termodynamika: o(90, "opora", "prednasky"),
      "binarne-diagramy": o(90, "opora", "prednasky"),
      "eutektikum-peritektikum": o(90, "opora", "prednasky"),
      "premeny-v-pevnom-stave": o(85, "opora", "prednasky", "cvicenia"),
      "fe-c-diagram": o(90, "opora", "prednasky", "cvicenia"),
      "fe-c-struktury": o(90, "opora", "prednasky", "cvicenia"),
      "fe-c-vypocty": o(85, "opora", "prednasky", "cvicenia"),
      "liatiny-premeny": o(95, "opora", "prednasky"),
      "kovy-keramika": o(90, "prednasky", "pkm", "opora"),
      "polymery-kompozity": o(90, "prednasky", "pkm"),
      "cvicenie-mechanicke-skusky": o(90, "cvicenia"),
      "cvicenie-millerove-indexy": o(85, "cvicenia"),
      "cvicenie-mriezka": o(90, "cvicenia", "prednasky"),
      "cvicenie-binarne-diagramy": o(85, "cvicenia", "prednasky"),
      "cvicenie-fe-c-opis": o(85, "cvicenia", "prednasky"),
      "cvicenie-metalografia": o(75, "cvicenia"),
      "vypocty-diagramy": o(50, "opora"),
      "kontrolne-otazky": o(80, "opora", "prednasky"),
      "velky-test": o(65, "opora", "pkm", "prednasky"),
      "simulacia-skusky": o(50, "opora", "pkm"),
      tahak: o(90, "prednasky", "opora", "pkm"),
    },
  },
};

/** Zdroje jednej strany. Chýbajúci záznam alebo neznámy zdroj je chyba v obsahu. */
export function pageSources(lang: Lang, subject: string, page: string) {
  const s = sources[subject], origin = s?.pages[page];
  if (!s || !origin) throw new Error(`content/sources.ts: chýbajú zdroje pre ${subject}/${page}`);
  const names = origin.from.map((id) => {
    if (!s.list[id]) throw new Error(`content/sources.ts: ${subject}/${page} má neznámy zdroj ${id}`);
    return s.list[id].short[lang];
  });
  return { names: new Intl.ListFormat(lang).format(names), own: origin.own };
}

/** Prehľad pri predmete: materiály a priemerný podiel zo všetkých strán, zaokrúhlený na 5 %. */
export function subjectSources(lang: Lang, subject: string) {
  const s = sources[subject];
  if (!s) return { list: [{ title: edison.title[lang], use: edison.use[lang] }], own: undefined };
  const own = Object.values(s.pages).map((p) => p.own);
  return {
    list: Object.values(s.list).map((i) => ({ title: i.title[lang], use: i.use[lang] })),
    own: Math.round(own.reduce((a, b) => a + b, 0) / own.length / 5) * 5,
  };
}
