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
} satisfies Record<TaskName, unknown>;

export function Task({ name, caption }: { name: TaskName; caption?: string }) {
  const View = views[name];
  return <figure className="plot task"><View />{caption && <figcaption dangerouslySetInnerHTML={{ __html: caption }} />}</figure>;
}
