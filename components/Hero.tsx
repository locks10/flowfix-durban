"use client";

import dynamic from "next/dynamic";
import { Stage } from "./three/Stage";
import { Split } from "./Split";
import { Magnetic } from "./Magnetic";
import { SITE, TEL_LINK, SERVICES } from "@/lib/site";
import { ServiceVisual } from "./ServiceVisual";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

export function Hero() {
  return (
    <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-obsidian" aria-label="Introduction">
      {/* 3D */}
      <Stage
        eager
        className="absolute inset-0"
        camera={{ position: [0.6, 0.5, 21], fov: 38, near: 0.1, far: 120 }}
        fallback={
          <div className="absolute inset-0 grid place-items-center opacity-60">
            <ServiceVisual kind="industrial" className="h-full w-full" />
          </div>
        }
      >
        <HeroScene />
      </Stage>

      {/* Atmospherics */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_75%_at_18%_58%,rgba(5,6,8,.9)_0%,rgba(5,6,8,.55)_42%,transparent_72%)] max-lg:bg-[linear-gradient(0deg,rgba(5,6,8,.95)_15%,rgba(5,6,8,.4)_70%,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-obsidian to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-obsidian/80 to-transparent" />
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(80%_70%_at_50%_50%,black,transparent)]" />

      {/* Technical HUD details */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden font-mono text-[10px] tracking-[0.2em] text-steel uppercase md:block">
        <div className="absolute top-28 right-8 text-right leading-6">
          <p className="text-cyan">● System live</p>
          <p>Flow · Pressure · Integrity</p>
          <p className="text-titanium/50">Bellair · Durban · KZN</p>
        </div>
        <div className="absolute top-1/2 right-8 flex -translate-y-1/2 flex-col items-end gap-2">
          {["01", "02", "03", "04"].map((n, i) => (
            <span key={n} className="flex items-center gap-3">
              {n}
              <span className={`block h-px ${i === 0 ? "w-10 bg-cyan" : "w-5 bg-steel/40"}`} />
            </span>
          ))}
        </div>
        <svg className="absolute bottom-40 left-[52%] h-24 w-64 opacity-70" viewBox="0 0 256 96" fill="none">
          <path d="M0 80 H256" stroke="#3ee6ff" strokeOpacity=".4" />
          <path d="M0 74 V86 M256 74 V86" stroke="#3ee6ff" strokeOpacity=".6" />
          <text x="128" y="70" fill="#3ee6ff" fontSize="9" textAnchor="middle" letterSpacing="2">DN 50 · SUPPLY MAIN</text>
          <path d="M128 60 V18 H200" stroke="#7d8796" strokeOpacity=".5" strokeDasharray="2 3" />
          <circle cx="128" cy="60" r="2.5" fill="#3ee6ff" />
        </svg>
      </div>

      {/* Copy */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-28 sm:px-8 sm:pb-32 lg:justify-center lg:pb-0">
        <p data-reveal className="eyebrow mb-6 flex items-center gap-3" style={{ ["--d" as string]: "500ms" }}>
          <span className="h-px w-10 bg-cyan" />
          Plumbing &amp; engineering · Durban, KZN
        </p>
        <h1 className="display max-w-[15ch] text-[clamp(2.7rem,8.2vw,8rem)]">
          <Split text={"Engineered for flow."} delay={650} className="metal-text block" />
          <Split text={"Built for reliability."} delay={950} className="block text-titanium/70" />
        </h1>
        <p data-reveal className="mt-7 max-w-xl text-[clamp(1rem,1.3vw,1.15rem)] leading-relaxed text-titanium/80" style={{ ["--d" as string]: "1300ms" }}>
          Professional plumbing solutions for residential, commercial and industrial environments. Precision, reliability and
          dependable service from {SITE.name}.
        </p>
        <div data-reveal className="mt-10 flex flex-wrap items-center gap-3" style={{ ["--d" as string]: "1500ms" }}>
          <Magnetic href="/contact#enquiry" cta="hero_quote" className="btn btn-primary">
            Request a quote <span className="arrow">→</span>
          </Magnetic>
          <Magnetic href="/services" cta="hero_services" className="btn btn-ghost">
            Explore our services
          </Magnetic>
          <a href={TEL_LINK} className="ml-1 hidden font-mono text-xs tracking-[0.16em] text-titanium/80 uppercase hover:text-white sm:inline">
            or call {SITE.phoneDisplay}
          </a>
        </div>
      </div>

      {/* Scroll cue + ticker */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-line/70 bg-obsidian/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-5 py-3.5 sm:px-8">
          <div className="scroll-cue relative hidden h-8 w-px overflow-hidden bg-line sm:block" aria-hidden>
            <span className="absolute inset-x-0 top-0 h-1/2 bg-cyan" />
          </div>
          <span className="hidden font-mono text-[10px] tracking-[0.2em] text-steel uppercase sm:block">Scroll</span>
          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
            <div className="marquee flex w-max gap-10 font-mono text-[10px] tracking-[0.22em] whitespace-nowrap text-titanium/60 uppercase">
              {[...SERVICES, ...SERVICES].map((s, i) => (
                <span key={i} className="flex items-center gap-10">
                  {s.title}
                  <span className="text-cyan">/</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
