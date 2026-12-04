import { ch, type SubjectContent } from "../helpers";

const content: SubjectContent = {
  about: "Chemické minimum na 6 až 8 hodín: atóm, väzba a látkové množstvo. Základy chémie sú až v 2. semestri, náuka o materiáloch ich však používa hneď.",
  chapters: [
    ch("atom", "Atóm a periodická tabuľka", "stavba atómu; elektrónový obal; periodická tabuľka; elektronegativita", { note: "Predpoklad pre náuku o materiáloch" }),
    ch("chemicka-vazba", "Chemická väzba", "kovová, iónová a kovalentná väzba; slabé sily; väzba a vlastnosti", { note: "Najdôležitejšia z troch" }),
    ch("latkove-mnozstvo", "Látkové množstvo a zloženie", "mól; hmotnostné a atómové percentá; tuhý roztok; chemická rovnica", { note: "Predpoklad pre náuku o materiáloch" }),
  ],
  extras: [
    { slug: "velky-test", title: "Veľký test z chémie", about: "15 otázok, vyhodnotia sa naraz" },
    { slug: "tahak", title: "Ťahák", about: "Väzby, vzorce a molárne hmotnosti" },
  ],
};

export default content;
