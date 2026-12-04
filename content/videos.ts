/**
 * Videá ku kapitolám, kľúč je predmet/kapitola. Prvé je hlavné, ostatné sú iné vysvetlenia tej istej látky.
 * Pred pridaním over, že video existuje a dá sa vložiť (YouTube: Zdieľať, Vložiť).
 */
export type Video = { id: string; title: string; author: string; length: string; lang: "cs" | "en" | "sk" };

const vsb = (id: string, title: string, length: string): Video => ({ id, title, author: "Dalibor Lukáš, VŠB-TUO", length, lang: "cs" });
const blue = (id: string, title: string, length: string): Video => ({ id, title, author: "3Blue1Brown", length, lang: "en" });
const mit = (id: string, title: string, length: string): Video => ({ id, title, author: "Gilbert Strang, MIT", length, lang: "en" });
const khan = (id: string, title: string, length: string): Video => ({ id, title, author: "Khan Academy", length, lang: "en" });
const isibalo = (id: string, title: string, length: string): Video => ({ id, title, author: "Isibalo", length, lang: "cs" });
const valasek = (id: string, title: string, length: string): Video => ({ id, title, author: "Marek Valášek", length, lang: "cs" });
const ohnisko = (id: string, title: string, length: string): Video => ({ id, title, author: "Ohnisko", length, lang: "cs" });
const sparks = (id: string, title: string, length: string): Video => ({ id, title, author: "Taylor Sparks", length, lang: "en" });
const science = (id: string, title: string, length: string): Video => ({ id, title, author: "MaterialsScience2000", length, lang: "en" });

export const videos: Record<string, Video[] | undefined> = {
  "linearna-algebra/matice": [
    vsb("WR3jV-9IAuo", "Maticový počet", "29:25"),
    blue("XkY2DOUCWMU", "Matrix multiplication as composition", "10:03"),
    mit("FX4C-JpTFgY", "Multiplication and Inverse Matrices", "46:48"),
  ],
  "linearna-algebra/sustavy": [
    vsb("MisTs4uvWKg", "Gaussova eliminační metoda", "42:29"),
    vsb("smD11h-rxf0", "Úvod", "32:08"),
    mit("QVKj3LADCnA", "Elimination with Matrices", "47:41"),
  ],
  "linearna-algebra/inverzna-matica-lu": [
    vsb("F1mBjgR_6vQ", "Maticový počet II", "37:08"),
    blue("uQhTuRlWMxw", "Inverse matrices, column space and null space", "12:08"),
    mit("MsIvs_6vC38", "Factorization into A = LU", "48:05"),
  ],
  "linearna-algebra/vektorove-priestory": [
    vsb("iZBZZi2QUOs", "Vektorové prostory", "9:26"),
    blue("k7RM-ot2NWY", "Linear combinations, span, and basis vectors", "9:59"),
    khan("Qm_OS-8COwU", "Linear combinations and span", "20:34"),
  ],
  "linearna-algebra/nezavislost-baza": [
    vsb("eh6RswbhUqY", "Báze a řešitelnost soustav", "27:36"),
    blue("P2LTAUO1TdA", "Change of basis", "12:50"),
    mit("yjBerM5jWsc", "Independence, Basis, and Dimension", "50:14"),
  ],
  "linearna-algebra/dimenzia-hodnost": [
    vsb("eh6RswbhUqY", "Báze a řešitelnost soustav", "27:36"),
    khan("_uTAdf_AsfQ", "Null space and column space basis", "25:12"),
    mit("nHlE7EgJFds", "The Four Fundamental Subspaces", "49:20"),
  ],
  "linearna-algebra/linearne-zobrazenia": [
    vsb("N85FLL8NoMg", "Lineární zobrazení", "31:42"),
    blue("kYB8IZa5AuE", "Linear transformations and matrices", "10:58"),
    mit("Ts3o2I8_Mxc", "Linear Transformations and Their Matrices", "49:27"),
  ],
  "linearna-algebra/bilinearne-formy": [
    vsb("BftJVT92Uew", "Bilineární formy, determinanty", "39:47"),
    khan("0yEiCV-xEWQ", "Expressing a quadratic form with a matrix", "8:19"),
  ],
  "linearna-algebra/klasifikacia-foriem": [
    vsb("VdlbMuWDTfU", "Kvadratické formy", "32:04"),
    mit("UCc9q_cAhho", "Symmetric Matrices and Positive Definiteness", "43:52"),
    mit("vF7eyJ2g3kU", "Positive Definite Matrices and Minima", "50:40"),
  ],
  "linearna-algebra/ortogonalita": [
    vsb("ZByX2Al65ug", "Ortogonalita", "34:19"),
    vsb("kc6uLZ_Y_bc", "Ortogonalita II", "25:46"),
    blue("LyGKycYT2v0", "Dot products and duality", "14:11"),
    mit("0MtwqhIwdrI", "Orthogonal Matrices and Gram-Schmidt", "49:09"),
  ],
  "linearna-algebra/determinanty": [
    vsb("BftJVT92Uew", "Bilineární formy, determinanty", "39:47"),
    blue("Ip3X9LOh2dk", "The determinant", "10:03"),
    mit("srxexLishgY", "Properties of Determinants", "49:12"),
  ],
  "linearna-algebra/vlastne-cisla": [
    vsb("eMKYJuUbwEU", "Vlastní čísla a vektory", "41:34"),
    blue("PFDu9oVAE-g", "Eigenvectors and eigenvalues", "17:15"),
    mit("cdZnhQjJu4I", "Eigenvalues and Eigenvectors", "51:22"),
  ],
  "linearna-algebra/aplikacie": [
    { id: "rowWM-MijXU", title: "The Applications of Matrices", author: "Zach Star", length: "25:15", lang: "en" },
  ],
  "matematicka-analyza-1/ciselne-mnoziny": [
    isibalo("3ikvvRHy2yo", "Důkaz matematickou indukcí", "11:03"),
    { id: "wEqLMqNcNCg", title: "Reálná čísla a supremum", author: "Matematická analýza MFF UK", length: "1:24:37", lang: "cs" },
  ],
  "matematicka-analyza-1/funkcie": [
    valasek("g4JPEa6077E", "Definiční obory funkcí, jak na to", "10:34"),
    isibalo("DL_NhOflEMM", "Inverzní funkce", "32:35"),
  ],
  "matematicka-analyza-1/postupnosti": [
    ohnisko("cxfIzPXByLo", "Limita posloupnosti, příklady", "28:34"),
  ],
  "matematicka-analyza-1/limita-spojitost": [
    isibalo("tSzMZqrAqPc", "Úvod do limity funkce", "23:10"),
    blue("kfF40MiS7zA", "Limits, L'Hôpital's rule, and epsilon delta definitions", "18:26"),
  ],
  "matematicka-analyza-1/derivacia": [
    valasek("ACU3tdGglmA", "Derivace, vysvětlení definice", "12:14"),
    isibalo("I6Ib7jC5IqA", "Derivace složených funkcí", "30:33"),
    blue("9vKqVkMQHKk", "The paradox of the derivative", "16:50"),
    blue("YG15m2VwSjA", "Visualizing the chain rule and product rule", "15:56"),
  ],
  "matematicka-analyza-1/taylorov-polynom": [
    isibalo("d9E_Pq9_wd0", "Taylorův polynom", "40:16"),
    isibalo("WsD9rF6ISDQ", "L'Hospitalovo pravidlo", "15:50"),
    blue("3d6DsjIBzJ4", "Taylor series", "22:19"),
    khan("6hri9k_2R8o", "Mean value theorem", "6:36"),
  ],
  "matematicka-analyza-1/priebeh-funkcie": [
    valasek("x6m-pvfqJ88", "Vyšetřování průběhu funkce", "33:54"),
    isibalo("ewgKOzRVzyE", "Průběh funkce, kompletní řešené příklady", "41:57"),
    khan("LcEqOzNov4E", "Concavity introduction", "9:54"),
  ],
  "matematicka-analyza-1/neurcity-integral": [
    valasek("E9kj5U50aQM", "Co to je primitivní funkce a k čemu je", "12:38"),
    isibalo("F_moqr-BeOA", "Základní integrace", "11:43"),
    blue("FnJqaIESC2s", "What does area have to do with slope?", "12:39"),
  ],
  "matematicka-analyza-1/metody-integracie": [
    isibalo("gZvICMtNbeQ", "Metoda per partes", "24:57"),
    ohnisko("5Vvscu3C5lo", "Integrály, substituce", "23:10"),
    khan("dh__n9FVKA0", "Integration by parts intro", "3:52"),
    khan("b76wePnIBdU", "u-substitution intro", "5:11"),
  ],
  "matematicka-analyza-1/specialne-integraly": [
    isibalo("6kUm6H633l0", "Základní integrace parciálních zlomků", "24:05"),
  ],
  "matematicka-analyza-1/urcity-integral": [
    blue("rfG8ce4nNh0", "Integration and the fundamental theorem of calculus", "20:46"),
    isibalo("C0mzecFP35k", "Přesná definice Riemannova integrálu", "36:49"),
  ],
  "matematicka-analyza-1/vypocet-integralu": [
    isibalo("WSgltJSoFec", "Určitý integrál, per partes", "7:15"),
    isibalo("N4u9w_7er-I", "Určitý integrál, substituční metoda", "9:08"),
  ],
  "matematicka-analyza-1/aplikacie-integralu": [
    isibalo("pljci7C46Oc", "Objem a rotace", "19:11"),
    ohnisko("mQiIQDqQqyA", "Obsah plochy pod křivkou", "14:32"),
  ],
  "matematicka-analyza-1/nevlastne-integraly": [
    isibalo("Q14Jc5pCrh0", "Úvod o nevlastním integrálu", "5:16"),
    isibalo("zx28NUEKjVU", "Nevlastní integrály z neohraničených funkcí", "16:47"),
    khan("qv7DM5Ph0vU", "Introduction to improper integrals", "3:52"),
  ],
  "nauka-o-materialoch/uvod": [
    science("UuHofNW40Yw", "Metallography Part II: Microscopic Techniques", "11:31"),
    { id: "ok42dVq2CU0", title: "Metallography Sample Preparation", author: "Carol Handwerker", length: "12:47", lang: "en" },
  ],
  "nauka-o-materialoch/mechanicke-vlastnosti": [
    science("D8U4G5kcpcM", "Tensile Test", "8:59"),
    { id: "Yh1c_mlJLtY", title: "Tahová zkouška, laboratoř", author: "ÚMVI, VUT Brno", length: "9:50", lang: "cs" },
    science("RJXJpeH78iU", "Brinell Hardness Test", "3:06"),
    science("7Z90OZ7C2jI", "Vickers Hardness Test", "2:33"),
    science("tpGhqQvftAo", "Charpy Impact Test", "4:57"),
  ],
  "nauka-o-materialoch/krystalografia": [
    { id: "HCWwRh5CXYU", title: "Simple Cubic, Body Centered Cubic, Face Centered Cubic", author: "The Organic Chemistry Tutor", length: "17:22", lang: "en" },
    { id: "JS9ysbgr0BE", title: "Working with Crystallographic Planes and Miller Indices", author: "Scott Ramsay", length: "8:20", lang: "en" },
    { id: "cpvTwYAUeA8", title: "Dislocations and Plastic Deformation", author: "LearnChemE", length: "4:04", lang: "en" },
    { id: "jMiFjoyKshc", title: "Diffusion: Introduction", author: "Introduction to Materials Science and Engineering", length: "14:11", lang: "en" },
  ],
  "nauka-o-materialoch/termodynamika": [
    sparks("27Tv5lHkY2U", "Homogeneous nucleation", "7:47"),
    sparks("2Jh7h0jra-0", "Heterogeneous nucleation", "5:47"),
    { id: "uyYxyTKEIzg", title: "Homogeneous nucleation (solidification of metal melts)", author: "tec-science", length: "21:29", lang: "en" },
  ],
  "nauka-o-materialoch/binarne-diagramy": [
    { id: "huvtkdn_keY", title: "How to use phase diagrams and the lever rule to understand metal alloys", author: "Billy Wu", length: "23:25", lang: "en" },
    sparks("aesNbQv_cNA", "Using the lever rule to determine phase fraction", "5:12"),
  ],
  "nauka-o-materialoch/eutektikum-peritektikum": [
    { id: "h5dwpTqacqc", title: "Eutectic Calculations and Lever Rule", author: "MaterialsConcepts", length: "16:42", lang: "en" },
    sparks("idILXpL0LLw", "The binary eutectic phase diagram", "5:45"),
    { id: "J_tNiBY4TDQ", title: "Reading Phase Diagrams: peritectic phase diagram", author: "Beckman WSU Official", length: "9:49", lang: "en" },
    sparks("ItSM8weRZzE", "The peritectic reaction", "2:20"),
  ],
  "nauka-o-materialoch/premeny-v-pevnom-stave": [
    { id: "vD9vX7lHJpc", title: "Eutectic, Eutectoid, Peritectic, and Peritectoid Invariant Points", author: "Joshua Paul Steimel", length: "10:37", lang: "en" },
  ],
  "nauka-o-materialoch/fe-c-diagram": [
    { id: "HdlCehVdNc4", title: "The Iron Carbon Phase Diagram, Part 1", author: "Welt der Werkstoffe", length: "16:51", lang: "en" },
    { id: "xrbYrcPSoo8", title: "Diagram železo-uhlík (Fe-Fe3C)", author: "WebMaxi CZ", length: "11:53", lang: "cs" },
    sparks("oQlI2LF4nQQ", "The steel phase diagram", "9:33"),
  ],
  "nauka-o-materialoch/fe-c-struktury": [
    { id: "70J34Da8oVo", title: "Formation of Ferrite, Cementite and Pearlite in Eutectoid Steel", author: "Engineers Academy", length: "12:08", lang: "en" },
    { id: "FE40FawJDkg", title: "Microstructure of Steel", author: "James Sword Engineering", length: "9:41", lang: "en" },
  ],
  "nauka-o-materialoch/fe-c-vypocty": [
    sparks("fjqeEYhaXcI", "Steel phase diagram cooling and Lever Rule example problem", "7:28"),
    { id: "Cq6Ym5_OvEg", title: "Iron-carbon (Steel) Phase Diagram w/ Pro-Eutectoid Step", author: "Engineering and Design Solutions", length: "16:44", lang: "en" },
  ],
  "nauka-o-materialoch/liatiny-premeny": [
    { id: "VRBpqM6ESrg", title: "Understanding Steels and Heat Treatment", author: "The Efficient Engineer", length: "24:35", lang: "en" },
    sparks("P4FFlpsJ8No", "Using TTT diagrams to predict the microstructures of steel", "16:23"),
    { id: "GPuX9WncHfE", title: "Types of Cast Iron and Their Differences", author: "James Sword Engineering", length: "8:09", lang: "en" },
  ],
  "nauka-o-materialoch/kovy-keramika": [
    { id: "7lM-Y4XndsE", title: "How to make metal stronger by heat treating, alloying and strain hardening", author: "Billy Wu", length: "15:25", lang: "en" },
    { id: "fsTUDSrXt84", title: "Precipitation Hardening", author: "Material Science Oregon Tech", length: "2:53", lang: "en" },
  ],
  "nauka-o-materialoch/polymery-kompozity": [
    { id: "04K0bLwCDdM", title: "The Incredible Properties of Composite Materials", author: "The Efficient Engineer", length: "23:36", lang: "en" },
    { id: "lNS7TwWmlrg", title: "Thermosets and Thermoplastics", author: "Fantastic Plastics!", length: "5:18", lang: "en" },
  ],
};
