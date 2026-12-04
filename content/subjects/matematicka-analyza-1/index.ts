import { ch, credit, exam, type SubjectContent } from "../helpers";

const content: SubjectContent = {
  about: "Funkcie jednej premennej: limity, derivácie a integrály. Každá kapitola má grafy, s ktorými sa dá hýbať, teóriu, riešené príklady a mini-test.",
  weekly: true,
  chapters: [
    ch("ciselne-mnoziny", "Číselné množiny a reálne čísla", "výroková logika a množiny; matematická indukcia; supremum a infimum; rozšírená reálna os", { note: "Základ pre definície na skúške" }),
    ch("funkcie", "Reálne funkcie a elementárne funkcie", "definičný obor a obor hodnôt; prosté a inverzné funkcie; grafy elementárnych funkcií; rovnice a nerovnice", { note: "Skúška (definičný obor, definície)" }),
    ch("postupnosti", "Postupnosti a ich limita", "monotónnosť a ohraničenosť; definícia limity; výpočet limít postupností; číslo e", { note: "Skúška (definície, tvrdenia)" }),
    ch("limita-spojitost", "Limita a spojitosť funkcie", "jednostranné limity; techniky výpočtu; typy nespojitosti; vlastnosti spojitých funkcií", { note: "Skúška (limita)" }),
    ch("derivacia", "Derivácia a diferenciál funkcie", "definícia a geometrický význam; pravidlá derivovania; derivácia zloženej funkcie; diferenciál", { note: "Zápočet, skúška" }),
    ch("taylorov-polynom", "Vety diferenciálneho počtu a Taylorov polynóm", "Rolleova a Lagrangeova veta; l'Hospitalovo pravidlo; Taylorov polynóm; odhad zvyšku", { note: "Skúška (Taylorov polynóm, limita)" }),
    ch("priebeh-funkcie", "Vyšetrovanie priebehu funkcie", "monotónnosť a extrémy; konvexnosť a inflexné body; asymptoty; globálne extrémy (projekt)", { note: "Zápočet, projekt, skúška" }),
    ch("neurcity-integral", "Primitívna funkcia a neurčitý integrál", "primitívna funkcia; tabuľkové integrály; linearita integrálu", { note: "Zápočet, skúška" }),
    ch("metody-integracie", "Metódy integrácie", "per partes; substitúcia; rozklad na parciálne zlomky", { note: "Zápočet, skúška" }),
    ch("specialne-integraly", "Integrácia špeciálnych tried funkcií", "goniometrické funkcie; iracionálne funkcie; špeciálne substitúcie", { note: "Zápočet, skúška (parciálne zlomky)" }),
    ch("urcity-integral", "Určitý integrál", "Riemannov integrál; vlastnosti; integrál s premennou hornou hranicou", { note: "Zápočet, skúška" }),
    ch("vypocet-integralu", "Výpočet určitého integrálu", "Newtonov-Leibnizov vzorec; per partes a substitúcia s hranicami", { note: "Zápočet, skúška" }),
    ch("aplikacie-integralu", "Aplikácie určitého integrálu", "obsah plochy; dĺžka krivky; objem a povrch rotačného telesa", { note: "Zápočet" }),
    ch("nevlastne-integraly", "Nevlastné integrály", "nekonečný interval; neohraničená funkcia; konvergencia", { note: "Posledná téma semestra" }),
  ],
  extras: [
    { slug: "zapocet-derivacie", title: "Zápočtové testy: derivácie", about: "Tri varianty: extrémy, inflexia, asymptoty" },
    { slug: "zapocet-integraly", title: "Zápočtové testy: integrály", about: "Tri varianty od úprav po dĺžku krivky" },
    { slug: "velky-test", title: "Veľký test z celej látky", about: "20 otázok, vyhodnotia sa naraz" },
    { slug: "simulacia-skusky", title: "Simulácia skúšky", about: "70 bodov, 100 minút, časovač" },
    { slug: "skusky-vsb", title: "Staršie skúšky z VŠB", about: "Štyri vyriešené varianty a zbierka úloh" },
    { slug: "kresliarka", title: "Kreslenie grafov", about: "Napíš funkciu, uvidíš graf aj derivácie" },
    { slug: "tahak", title: "Ťahák", about: "Vzorce, definície a protipríklady" },
  ],
  assessments: [credit(30), exam(70)],
  min: { zápočet: 10, skúška: 21 },
};

export default content;
