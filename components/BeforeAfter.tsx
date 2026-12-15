"use client";

import Image from "next/image";
import { useState } from "react";

/** Drag comparison for genuine before/after project photographs. */
export function BeforeAfter({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [x, setX] = useState(50);
  return (
    <div className="brackets relative aspect-[16/10] overflow-hidden select-none">
      <Image src={after} alt={`${alt}: after`} fill className="object-cover" sizes="100vw" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
        <Image src={before} alt={`${alt}: before`} fill className="object-cover" sizes="100vw" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-cyan" style={{ left: `${x}%` }}>
        <span className="absolute top-1/2 left-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-cyan bg-obsidian/80 font-mono text-[10px] text-cyan">⇆</span>
      </div>
      <span className="absolute top-3 left-3 bg-obsidian/70 px-2 py-1 font-mono text-[10px] tracking-[0.2em] uppercase">Before</span>
      <span className="absolute top-3 right-3 bg-obsidian/70 px-2 py-1 font-mono text-[10px] tracking-[0.2em] uppercase">After</span>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Compare before and after" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
  );
}
