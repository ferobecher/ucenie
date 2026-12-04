import type { SubjectContent } from "@/lib/types";
import linearnaAlgebra from "./linearna-algebra";
import matematickaAnalyza1 from "./matematicka-analyza-1";
import { firstYear } from "./prvy-rocnik";

/** Predmety s osnovou. Kľúč je slug predmetu z content/plan.ts. */
export const subjectContent: Record<string, SubjectContent | undefined> = {
  "linearna-algebra": linearnaAlgebra,
  "matematicka-analyza-1": matematickaAnalyza1,
  ...firstYear,
};
