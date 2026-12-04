"use client";

import dynamic from "next/dynamic";
import type { TaskName } from "@/lib/tasks";

/** Úlohy z cvičení. Každá sa sťahuje až na strane, kde je použitá. */
const views = {
  tensile: dynamic(() => import("./Tensile")),
  miller: dynamic(() => import("./Miller")),
  program3: dynamic(() => import("./Program3")),
  ira: dynamic(() => import("./Ira")),
  pearlite: dynamic(() => import("./Pearlite")),
  system: dynamic(() => import("./Elimination").then((m) => m.System)),
  inverse: dynamic(() => import("./Elimination").then((m) => m.Inverse)),
  lu: dynamic(() => import("./Elimination").then((m) => m.Lu)),
  det: dynamic(() => import("./Elimination").then((m) => m.Det)),
  congruence: dynamic(() => import("./Elimination").then((m) => m.Congruence)),
  plane: dynamic(() => import("./Plane").then((m) => m.Plane)),
  eigen: dynamic(() => import("./Plane").then((m) => m.Eigen)),
  coords: dynamic(() => import("./Plane").then((m) => m.Coords)),
  gram: dynamic(() => import("./Plane").then((m) => m.Gram)),
  surface: dynamic(() => import("./Surface").then((m) => m.Surface)),
  gershgorin: dynamic(() => import("./Gershgorin").then((m) => m.Gershgorin)),
  fern: dynamic(() => import("./Applied").then((m) => m.Fern)),
  wire: dynamic(() => import("./Applied").then((m) => m.Wire)),
} satisfies Record<TaskName, unknown>;

export function Task({ name, caption }: { name: TaskName; caption?: string }) {
  const View = views[name];
  return <figure className="plot task"><View />{caption && <figcaption dangerouslySetInnerHTML={{ __html: caption }} />}</figure>;
}
