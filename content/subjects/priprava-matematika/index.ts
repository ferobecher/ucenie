import { ch, type SubjectContent } from "../helpers";

const content: SubjectContent = {
  about: "Stredoškolská matematika v rozsahu, s ktorým počíta 1. semester, aj keď to nikde nepíše. Každá téma začína intuíciou cez programovanie a končí príkladmi.",
  chapters: [
    ch("jazyk-matematiky", "Jazyk matematiky", "výroky a implikácia; kvantifikátory; množiny a číselné obory; matematická indukcia", { note: "Predpoklad pre MA1 a LA" }),
    ch("algebraicke-vyrazy", "Algebraické výrazy", "mocniny a odmocniny; rozklad na súčin; Hornerova schéma; lomené výrazy", { note: "Predpoklad pre MA1 a LA" }),
    ch("rovnice-nerovnice", "Rovnice a nerovnice", "kvadratická rovnica; odmocniny a absolútna hodnota; nerovnice; exponenciálne a logaritmické rovnice", { note: "Predpoklad pre MA1 a LA" }),
    ch("funkcia", "Funkcia ako pojem", "definičný obor; vlastnosti; inverzná a zložená funkcia; posúvanie grafu", { note: "Predpoklad pre MA1" }),
    ch("elementarne-funkcie", "Elementárne funkcie", "parabola; lineárna lomená funkcia; exponenciála a logaritmus; hyperbolické funkcie", { note: "Predpoklad pre MA1" }),
    ch("goniometria", "Goniometria", "jednotková kružnica; vzorce; goniometrické rovnice; cyklometrické funkcie", { note: "Predpoklad pre MA1 a fyziku" }),
    ch("vektory", "Vektory a analytická geometria", "skalárny a vektorový súčin; priamka a rovina; kužeľosečky; lineárna kombinácia", { note: "Predpoklad pre LA a fyziku" }),
    ch("postupnosti", "Postupnosti, sumy a binomická veta", "aritmetická a geometrická postupnosť; suma; binomická veta", { note: "Predpoklad pre MA1" }),
    ch("komplexne-cisla", "Komplexné čísla", "algebraický tvar; goniometrický a exponenciálny tvar; odmocniny", { note: "Predpoklad pre LA a kmity" }),
    ch("limity-derivacie-integraly", "Limity, derivácie a integrály", "limita; derivácia; priebeh funkcie; integrál", { note: "Predstava pred MA1" }),
    ch("planimetria", "Planimetria", "trojuholník; podobnosť; kružnica", { note: "Doplnok, nízka priorita" }),
    ch("stereometria", "Stereometria", "objemy a povrchy; kocka v kryštáli", { note: "Doplnok, nízka priorita" }),
    ch("kombinatorika-statistika", "Kombinatorika, pravdepodobnosť a štatistika", "výbery; pravdepodobnosť; priemer a smerodajná odchýlka", { note: "Doplnok, nízka priorita" }),
  ],
  extras: [
    { slug: "plan-pripravy", title: "Plán prípravy", about: "Čo kedy prejsť za 12 alebo za 4 týždne" },
    { slug: "kontrolny-zoznam", title: "Kontrolný zoznam", about: "Čo treba zvládnuť bez pomoci do piatich minút" },
    { slug: "suhrnny-test", title: "Súhrnný test", about: "33 bodov, 90 minút, časovač" },
    { slug: "tahak", title: "Ťahák", about: "Celá stredoškolská matematika na jednej strane" },
  ],
};

export default content;
