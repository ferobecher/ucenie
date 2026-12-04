"use client";

import { useState } from "react";

export function Variants({ variants }: { variants: { name: string; html: string }[] }) {
  const [on, setOn] = useState(0);
  return (
    <>
      <div className="tabs">
        {variants.map((v, i) => (
          <button key={v.name} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>{v.name}</button>
        ))}
      </div>
      {variants.map((v, i) => (
        <div key={v.name} className="sheet" hidden={i !== on} dangerouslySetInnerHTML={{ __html: v.html }} />
      ))}
    </>
  );
}
