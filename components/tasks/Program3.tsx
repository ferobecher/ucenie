"use client";

import { useState } from "react";
import { diagrams } from "@/lib/phase";
import { Phase } from "../Phase";
import { Versions } from "./common";

/** Program 3: desať zadaných diagramov bez popisu, opis sa ukáže tlačidlom. */
export default function Program3() {
  const [v, setV] = useState(0), id = `program-3-${v + 1}`;
  return (
    <>
      <div className="plot-tools"><Versions count={10} value={v} onPick={setV} /></div>
      <Phase key={id} spec={{ d: id, c: diagrams[id].alloy!, t: 10, bare: true }} />
    </>
  );
}
