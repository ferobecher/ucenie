import { ch, type SubjectContent } from "../helpers";

const content: SubjectContent = {
  about: "Fyzika od nuly: jednotky, mechanika, termodynamika a meranie. Prvú kapitolu a termodynamiku prejdi ešte pred 1. semestrom, zvyšok najneskôr pred Fyzikou I.",
  chapters: [
    ch("jednotky", "Jednotky, rozmery a rády", "sústava SI; rozmerová analýza; rádový odhad", { note: "Najprv táto" }),
    ch("vektory-vo-fyzike", "Vektory vo fyzike", "rozklad síl; naklonená rovina; práca a moment sily"),
    ch("kinematika", "Kinematika", "rýchlosť a zrýchlenie; vrhy; pohyb po kružnici"),
    ch("dynamika", "Dynamika a Newtonove zákony", "Newtonove zákony; druhy síl; silový diagram"),
    ch("energia-hybnost", "Energia a hybnosť", "práca a energia; výkon a účinnosť; zrážky"),
    ch("tuhe-teleso", "Tuhé teleso a rotácia", "moment sily a rovnováha; moment zotrvačnosti; moment hybnosti"),
    ch("teplo-a-plyn", "Teplo a ideálny plyn", "teplota; stavová rovnica; prvý termodynamický zákon; skupenské premeny", { note: "Predpoklad pre náuku o materiáloch" }),
    ch("gibbsova-energia", "Entropia a Gibbsova energia", "entropia; Gibbsova energia; fázové pravidlo; nukleácia", { note: "Predpoklad pre náuku o materiáloch" }),
    ch("meranie", "Meranie, chyby a neistoty", "druhy chýb; opakované meranie; zápis výsledku; šírenie neistôt", { note: "Predpoklad pre protokoly" }),
  ],
  extras: [
    { slug: "kontrolny-zoznam", title: "Kontrolný zoznam", about: "Fyzika a chémia, čo treba zvládnuť bez pomoci" },
    { slug: "velky-test", title: "Veľký test z fyziky", about: "20 otázok, vyhodnotia sa naraz" },
    { slug: "tahak", title: "Ťahák", about: "Vzorce, jednotky a konštanty" },
  ],
};

export default content;
