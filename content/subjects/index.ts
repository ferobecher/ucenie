import type { SubjectContent } from "@/lib/types";
import linearnaAlgebra from "./linearna-algebra";
import { firstYear } from "./prvy-rocnik";

/** Predmety s osnovou. Kľúč je slug predmetu z content/plan.ts. */
export const subjectContent: Record<string, SubjectContent | undefined> = {
  "linearna-algebra": linearnaAlgebra,
  ...firstYear,
};
