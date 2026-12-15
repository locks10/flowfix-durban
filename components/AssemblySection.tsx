"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Stage } from "./three/Stage";
import { ServiceVisual } from "./ServiceVisual";

gsap.registerPlugin(ScrollTrigger);

const PlumbingSystem = dynamic(() => import("./three/PlumbingSystem"), { ssr: false });

const STEPS = [
  { at: 0, n: "01", title: "Components", text: "Every job starts with the right parts: pipe, fittings, valves and fixtures matched to the system." },
  { at: 0.2, n: "02", title: "Connection", text: "Sections are measured, aligned and joined. Neat, square runs are easier to maintain later." },
  { at: 0.42, n: "03", title: "Valves lock in", text: "Isolation points go where they're needed, so any section can be shut off safely." },
  { at: 0.62, n: "04", title: "Water flows", text: "The system is filled and pressure checked, with every joint inspected under load." },
  { at: 0.84, n: "05", title: "Complete system", text: "A working, tested installation handed over with a clear explanation of what was done." },
];

export function AssemblySection() {
  const wrap = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const bar = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!wrap.current) return;
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress;
        if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`;
        let s = 0;
        STEPS.forEach((x, i) => {
          if (self.progress >= x.at) s = i;
        });
        setStep(s);
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={wrap} className="relative h-[420vh] bg-obsidian" aria-label="How a plumbing system comes together">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Stage
          className="absolute inset-0"
          camera={{ position: [0, 3, 16], fov: 36 }}
          fallback={<ServiceVisual kind="industrial" className="absolute inset-0 h-full w-full opacity-60" />}
        >
          <PlumbingSystem mode="assemble" progressRef={progress} />
        </Stage>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,6,8,.92)_0%,rgba(5,6,8,.5)_35%,transparent_60%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-obsidian to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-obsidian to-transparent" />

        <div className="relative mx-auto flex h-full max-w-[1400px] items-end px-5 pb-16 sm:px-8 lg:items-center lg:pb-0">
          <div className="flex max-w-md gap-6">
            <div className="relative hidden w-px bg-line sm:block">
              <div ref={bar} className="absolute inset-0 origin-top scale-y-0 bg-cyan" />
            </div>
            <div>
              <p className="eyebrow mb-5">The build · Scroll to assemble</p>
              <div className="relative min-h-[220px]">
                {STEPS.map((s, i) => (
                  <div
                    key={s.n}
                    className={`absolute inset-0 transition-all duration-700 ${i === step ? "translate-y-0 opacity-100" : i < step ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0"}`}
                    aria-hidden={i !== step}
                  >
                    <p className="font-mono text-sm text-cyan">{s.n} / 05</p>
                    <h2 className="display mt-3 text-[clamp(2.4rem,5vw,4.5rem)]">{s.title}</h2>
                    <p className="mt-5 text-[15px] leading-relaxed text-titanium/75">{s.text}</p>
                  </div>
                ))}
              </div>
              <ol className="mt-6 flex gap-2" aria-label="Assembly steps">
                {STEPS.map((s, i) => (
                  <li key={s.n} className={`h-1 w-8 transition-colors duration-500 ${i <= step ? "bg-cyan" : "bg-line"}`}>
                    <span className="sr-only">{s.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
