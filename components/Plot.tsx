"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { PlotSpec } from "@/lib/plot";

const PlotView = dynamic(() => import("./PlotView"), { ssr: false });

/** Knižnica na grafy sa stiahne, až keď sa k nejakému grafu priblížiš. Miesto má graf vyhradené vopred. */
export function Plot({ spec }: { spec: PlotSpec }) {
  const ref = useRef<HTMLElement>(null), [near, setNear] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "600px" });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  return (
    <figure className="plot" ref={ref}>
      <div className={`plot-body${spec.mode || spec.param ? " tools" : ""}`}>{near && <PlotView spec={spec} />}</div>
      {spec.f.some((f) => f.label) && (
        <p className="plot-key">{spec.f.filter((f) => f.label).map((f) => <span key={f.e + f.color}><i className={f.dash ? "dash" : ""} style={{ color: `var(--p-${f.color})` }} /><span dangerouslySetInnerHTML={{ __html: f.label! }} /></span>)}</p>
      )}
      {spec.caption && <figcaption dangerouslySetInnerHTML={{ __html: spec.caption }} />}
    </figure>
  );
}
