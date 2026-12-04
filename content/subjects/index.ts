import type { SubjectContent } from "@/lib/types";
import linearnaAlgebra from "./linearna-algebra";
import matematickaAnalyza1 from "./matematicka-analyza-1";
import naukaOMaterialoch from "./nauka-o-materialoch";
import pripravaChemia from "./priprava-chemia";
import pripravaFyzika from "./priprava-fyzika";
import pripravaMatematika from "./priprava-matematika";
import { firstYear } from "./prvy-rocnik";

/** Predmety s osnovou. Kľúč je slug predmetu z content/plan.ts. */
export const subjectContent: Record<string, SubjectContent | undefined> = {
  "priprava-matematika": pripravaMatematika,
  "priprava-fyzika": pripravaFyzika,
  "priprava-chemia": pripravaChemia,
  "linearna-algebra": linearnaAlgebra,
  "matematicka-analyza-1": matematickaAnalyza1,
  "nauka-o-materialoch": naukaOMaterialoch,
  ...firstYear,
};
