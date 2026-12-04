import type { Lang } from ".";

/** Popisky v schémach z lib/drawings.ts. Používa ich len server, do prehliadača sa neposielajú. */
const sk = {
  G: "voľná entalpia G", position: "stav sústavy", stable: "stabilný", unstable: "nestabilný", metastable: "metastabilný",
  simple: "prostá", base: "bazálne centrovaná", body: "priestorovo centrovaná (KSC)", face: "plošne centrovaná (KPC)",
  bccCut: "KSC: rez cez telesovú uhlopriečku", fccCut: "KPC: stena bunky",
  subst: "substitučný", inter: "intersticiálny", vacancy: "vakancia", interstitial: "interstícia", edge: "hranová dislokácia", halfplane: "polrovina navyše", screw: "skrutková dislokácia", line: "dislokačná čiara",
  slip1: "napätie posúva vrch doprava", slip2: "polrovina preskočila o jeden rad", slip3: "na povrchu ostal schodík",
  direct: "priama výmena", cyclic: "cyklická výmena", vacancyDiff: "vakančná difúzia", interDiff: "intersticiálna difúzia",
  homo: "homogénna nukleácia", hetero: "heterogénna nukleácia", melt: "tavenina", germ: "zárodok", foreign: "cudzia častica", wall: "stena nádoby",
  proof: "Rp0,2", R: "zmluvné napätie R", eps: "pomerné predĺženie ε", elastic: "pružná", uniform: "rovnomerná plastická", neck: "krčok", noyield: "bez výraznej medze klzu", yieldy: "s výraznou medzou klzu",
  ball: "guľôčka", pyramid: "štvorboký ihlan", cone: "kužeľ", dReads: "meria sa priemer d", uReads: "meria sa uhlopriečka u", hReads: "meria sa hĺbka h",
  hammer: "kladivo", support: "podpera", notch: "vrub 2 mm", hit: "úder",
  lowC: "pod 0,02 % C", hypo: "podeutektoidná", eutectoid: "eutektoidná", hyper: "nadeutektoidná",
  ferrite: "ferit", tertiary: "terciárny cementit", pearlite: "perlit", secondary: "sekundárny cementit", primary: "primárny cementit", tled: "transformovaný ledeburit", austenite: "austenit", cementite: "cementit",
  hypoI: "podeutektická", euI: "eutektická", hyperI: "nadeutektická", grey: "sivá: lupienky", nodular: "tvárna: guľôčky", malleable: "temperovaná: vločky", graphite: "grafit",
  bainite: "bainit", martensite: "martenzit", retained: "zvyškový austenit", time: "čas", start: "začiatok premeny", finish: "koniec premeny", slow: "pomaly", mid: "stredne rýchlo", fast: "rýchlo", incubation: "inkubačná perióda",
  linear: "jednoduchý", branched: "rozvetvený", loose: "slabo zosieťovaný", network: "zosieťovaný", thermoplastic: "termoplast", elastomer: "elastomér", thermoset: "reaktoplast",
  particles: "častice", short: "krátke vlákna", long: "dlhé vlákna", fabric: "tkanina alebo vrstvy", liquid: "tav",
  eu: "eutektická", euoid: "eutektoidná", per: "peritektická", peroid: "peritektoidná", solid: "produkt je tuhý roztok", comp: "produkt je zlúčenina",
};
type Words = typeof sk;
const cs: Words = {
  G: "volná entalpie G", position: "stav soustavy", stable: "stabilní", unstable: "nestabilní", metastable: "metastabilní",
  simple: "prostá", base: "bazálně centrovaná", body: "prostorově centrovaná (KSC)", face: "plošně centrovaná (KPC)",
  bccCut: "KSC: řez přes tělesovou úhlopříčku", fccCut: "KPC: stěna buňky",
  subst: "substituční", inter: "intersticiální", vacancy: "vakance", interstitial: "interstice", edge: "hranová dislokace", halfplane: "polorovina navíc", screw: "šroubová dislokace", line: "dislokační čára",
  slip1: "napětí posouvá vršek doprava", slip2: "polorovina přeskočila o jednu řadu", slip3: "na povrchu zůstal schůdek",
  direct: "přímá výměna", cyclic: "cyklická výměna", vacancyDiff: "vakanční difuze", interDiff: "intersticiální difuze",
  homo: "homogenní nukleace", hetero: "heterogenní nukleace", melt: "tavenina", germ: "zárodek", foreign: "cizí částice", wall: "stěna nádoby",
  proof: "Rp0,2", R: "smluvní napětí R", eps: "poměrné prodloužení ε", elastic: "pružná", uniform: "rovnoměrná plastická", neck: "krček", noyield: "bez výrazné meze kluzu", yieldy: "s výraznou mezí kluzu",
  ball: "kulička", pyramid: "čtyřboký jehlan", cone: "kužel", dReads: "měří se průměr d", uReads: "měří se úhlopříčka u", hReads: "měří se hloubka h",
  hammer: "kladivo", support: "podpěra", notch: "vrub 2 mm", hit: "úder",
  lowC: "pod 0,02 % C", hypo: "podeutektoidní", eutectoid: "eutektoidní", hyper: "nadeutektoidní",
  ferrite: "ferit", tertiary: "terciární cementit", pearlite: "perlit", secondary: "sekundární cementit", primary: "primární cementit", tled: "transformovaný ledeburit", austenite: "austenit", cementite: "cementit",
  hypoI: "podeutektická", euI: "eutektická", hyperI: "nadeutektická", grey: "šedá: lupínky", nodular: "tvárná: kuličky", malleable: "temperovaná: vločky", graphite: "grafit",
  bainite: "bainit", martensite: "martenzit", retained: "zbytkový austenit", time: "čas", start: "začátek přeměny", finish: "konec přeměny", slow: "pomalu", mid: "středně rychle", fast: "rychle", incubation: "inkubační perioda",
  linear: "jednoduchý", branched: "rozvětvený", loose: "slabě zesíťovaný", network: "zesíťovaný", thermoplastic: "termoplast", elastomer: "elastomer", thermoset: "reaktoplast",
  particles: "částice", short: "krátká vlákna", long: "dlouhá vlákna", fabric: "tkanina nebo vrstvy", liquid: "tav",
  eu: "eutektická", euoid: "eutektoidní", per: "peritektická", peroid: "peritektoidní", solid: "produkt je tuhý roztok", comp: "produkt je sloučenina",
};
const en: Words = {
  G: "Gibbs energy G", position: "state of the system", stable: "stable", unstable: "unstable", metastable: "metastable",
  simple: "primitive", base: "base-centred", body: "body-centred (bcc)", face: "face-centred (fcc)",
  bccCut: "bcc: cut through the space diagonal", fccCut: "fcc: face of the cell",
  subst: "substitutional", inter: "interstitial", vacancy: "vacancy", interstitial: "interstitial atom", edge: "edge dislocation", halfplane: "extra half-plane", screw: "screw dislocation", line: "dislocation line",
  slip1: "stress pushes the top to the right", slip2: "the half-plane moved by one row", slip3: "a step is left on the surface",
  direct: "direct exchange", cyclic: "cyclic exchange", vacancyDiff: "vacancy diffusion", interDiff: "interstitial diffusion",
  homo: "homogeneous nucleation", hetero: "heterogeneous nucleation", melt: "melt", germ: "nucleus", foreign: "foreign particle", wall: "container wall",
  proof: "Rp0.2", R: "engineering stress R", eps: "strain ε", elastic: "elastic", uniform: "uniform plastic", neck: "necking", noyield: "no distinct yield point", yieldy: "distinct yield point",
  ball: "ball", pyramid: "square pyramid", cone: "cone", dReads: "diameter d is measured", uReads: "diagonal u is measured", hReads: "depth h is measured",
  hammer: "hammer", support: "support", notch: "2 mm notch", hit: "impact",
  lowC: "below 0.02 % C", hypo: "hypoeutectoid", eutectoid: "eutectoid", hyper: "hypereutectoid",
  ferrite: "ferrite", tertiary: "tertiary cementite", pearlite: "pearlite", secondary: "secondary cementite", primary: "primary cementite", tled: "transformed ledeburite", austenite: "austenite", cementite: "cementite",
  hypoI: "hypoeutectic", euI: "eutectic", hyperI: "hypereutectic", grey: "grey: flakes", nodular: "ductile: nodules", malleable: "malleable: clusters", graphite: "graphite",
  bainite: "bainite", martensite: "martensite", retained: "retained austenite", time: "time", start: "transformation starts", finish: "transformation ends", slow: "slow", mid: "medium", fast: "fast", incubation: "incubation period",
  linear: "linear", branched: "branched", loose: "lightly cross-linked", network: "cross-linked", thermoplastic: "thermoplastic", elastomer: "elastomer", thermoset: "thermoset",
  particles: "particles", short: "short fibres", long: "long fibres", fabric: "fabric or layers", liquid: "L",
  eu: "eutectic", euoid: "eutectoid", per: "peritectic", peroid: "peritectoid", solid: "product is a solid solution", comp: "product is a compound",
};
export const words: Record<Lang, Words> = { sk, cs, en };
export type { Words };
