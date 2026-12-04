/**
 * Videá ku kapitolám, kľúč je predmet/kapitola. Prvé je hlavné, ostatné sú iné vysvetlenia tej istej látky.
 * Pred pridaním over, že video existuje a dá sa vložiť (YouTube: Zdieľať, Vložiť).
 */
export type Video = { id: string; title: string; author: string; length: string; lang: "cs" | "en" | "sk" };

const vsb = (id: string, title: string, length: string): Video => ({ id, title, author: "Dalibor Lukáš, VŠB-TUO", length, lang: "cs" });
const blue = (id: string, title: string, length: string): Video => ({ id, title, author: "3Blue1Brown", length, lang: "en" });
const mit = (id: string, title: string, length: string): Video => ({ id, title, author: "Gilbert Strang, MIT", length, lang: "en" });
const khan = (id: string, title: string, length: string): Video => ({ id, title, author: "Khan Academy", length, lang: "en" });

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
};
