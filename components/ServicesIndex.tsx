"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SERVICES } from "@/lib/site";
import { ServiceVisual } from "./ServiceVisual";

/** Editorial service index: hover a row, the blueprint panel redraws. */
export function ServicesIndex() {
  const [i, setI] = useState(0);
  const s = SERVICES[i];
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const svg = box.current?.querySelector("svg");
    if (!svg) return;
    svg.querySelectorAll<SVGGeometryElement>("path, line, circle, rect, polyline").forEach((el) => {
      try {
        el.style.setProperty("--len", String(Math.ceil(el.getTotalLength())));
      } catch {}
    });
    svg.classList.remove("is-in");
    void svg.getBoundingClientRect();
    requestAnimationFrame(() => svg.classList.add("is-in"));
  }, [i]);
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <ul className="lg:col-span-7" onMouseLeave={() => undefined}>
        {SERVICES.map((sv, idx) => (
          <li key={sv.slug} data-reveal style={{ ["--d" as string]: `${idx * 40}ms` }}>
            <Link
              href={`/services/${sv.slug}`}
              onMouseEnter={() => setI(idx)}
              onFocus={() => setI(idx)}
              className="group relative grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 border-b border-line py-6 sm:grid-cols-[5rem_1fr_auto]"
            >
              <span className={`font-mono text-xs transition-colors ${i === idx ? "text-cyan" : "text-steel"}`}>{sv.code}</span>
              <span>
                <span className={`display block text-[clamp(1.5rem,3vw,2.6rem)] transition-all duration-500 ${i === idx ? "translate-x-2 text-white" : "text-titanium/60"}`}>
                  {sv.title}
                </span>
                <span className={`mt-1 block text-sm transition-colors duration-500 ${i === idx ? "text-titanium/80" : "text-steel/70"}`}>{sv.short}</span>
              </span>
              <span className={`grid h-11 w-11 place-items-center border transition-all duration-500 ${i === idx ? "rotate-[-45deg] border-cyan text-cyan" : "border-line text-steel"}`}>→</span>
              <span className={`absolute bottom-[-1px] left-0 h-px bg-cyan transition-all duration-700 ${i === idx ? "w-full" : "w-0"}`} />
            </Link>
          </li>
        ))}
      </ul>
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div ref={box} className="brackets panel relative aspect-[4/3] overflow-hidden">
            <ServiceVisual key={s.slug} kind={s.visual} className="absolute inset-0 h-full w-full" />
            <div className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] text-steel uppercase">{s.code} · {s.kicker}</div>
          </div>
          <div className="mt-6">
            <p className="eyebrow text-cyan">{s.kicker}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-titanium/75">{s.intro}</p>
            <Link href={`/services/${s.slug}`} className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-silver uppercase hover:text-cyan">
              View {s.title} <span>→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
