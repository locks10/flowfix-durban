import Link from "next/link";
import { Hero } from "@/components/Hero";
import { SectionHead } from "@/components/SectionHead";
import { ServicesIndex } from "@/components/ServicesIndex";
import { AssemblySection } from "@/components/AssemblySection";
import { PipeExplorer } from "@/components/PipeExplorer";
import { EmergencyCTA } from "@/components/EmergencyCTA";
import { ContactBlock } from "@/components/ContactBlock";
import { DemoImage } from "@/components/DemoImage";
import { Split } from "@/components/Split";
import { Magnetic } from "@/components/Magnetic";
import { SITE, SERVICES, waLink } from "@/lib/site";

const PILLARS = [
  {
    n: "01",
    t: "Diagnose before replacing",
    d: "The problem is found and explained first, so you only pay for work the system actually needs.",
  },
  {
    n: "02",
    t: "A direct line to Richard",
    d: "Call or WhatsApp the person who will handle your job. No call centre, no hand-offs.",
  },
  {
    n: "03",
    t: "Neat, square workmanship",
    d: "Clean runs, sound joints and accessible valves make a system easier to maintain for years.",
  },
  {
    n: "04",
    t: "Honest communication",
    d: "Clear explanations of what failed, what was done and what to watch for. Nothing confirmed until it's agreed with you.",
  },
];

export default function Home() {
  return (
    <>
      <Hero />

      {/* 2 · Introduction */}
      <section className="relative overflow-hidden bg-obsidian py-28 sm:py-40" aria-labelledby="intro-title">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p data-reveal className="eyebrow flex items-center gap-4">
                <span className="text-cyan">00</span>
                <span className="h-px w-8 bg-line" /> The company
              </p>
            </div>
            <div className="lg:col-span-9">
              <h2 id="intro-title" className="display text-[clamp(2rem,4.6vw,4.4rem)] leading-[1.02]">
                <Split text="Behind every wall, under every floor, there's a system that has to work." className="metal-text" />
              </h2>
              <p data-reveal className="mt-10 max-w-2xl text-lg leading-relaxed text-titanium/70">
                {SITE.name} is a plumbing business based in Bellair, Durban, handling everything from a burst pipe at home to plumbing for
                commercial and industrial properties. Every job, large or small, is approached the same way: understand the system, fix it properly and
                leave it working.
              </p>
              <dl className="mt-16 grid grid-cols-1 gap-px overflow-hidden border border-line bg-line sm:grid-cols-3">
                {[
                  ["Sectors", "Residential · Commercial · Industrial"],
                  ["Disciplines", `${SERVICES.length} plumbing services`],
                  ["Base", "Bellair, Durban, KZN"],
                ].map(([k, v], i) => (
                  <div key={k} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }} className="bg-obsidian p-7">
                    <dt className="eyebrow">{k}</dt>
                    <dd className="mt-3 font-[family-name:var(--font-display)] text-xl text-silver">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 3 · Services */}
      <section className="relative border-t border-line bg-charcoal py-28 sm:py-36" aria-label="Services">
        <div className="grid-bg absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
          <SectionHead
            index="01"
            eyebrow="Services"
            title={"Nine disciplines.\nOne standard."}
            intro="From emergency repairs to planned installations, choose a service to see what's involved and send an enquiry in seconds."
            align="split"
          />
          <div className="mt-16">
            <ServicesIndex />
          </div>
        </div>
      </section>

      {/* 4 · Scroll-controlled assembly */}
      <AssemblySection />

      {/* 5 · Why choose */}
      <section className="relative bg-obsidian py-28 sm:py-36" aria-label="Why choose Richard Special Projects">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <SectionHead index="02" eyebrow="Why Richard Special Projects" title={"Precision you\ncan rely on."} />
          <div className="mt-16 grid gap-px border border-line bg-line md:grid-cols-2">
            {PILLARS.map((p, i) => (
              <div key={p.n} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }} className="group relative overflow-hidden bg-obsidian p-8 sm:p-12">
                <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_100%_0%,rgba(62,230,255,.08),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                <div className="relative flex items-start justify-between">
                  <span className="font-mono text-xs text-cyan">{p.n}</span>
                  <svg viewBox="0 0 40 40" className="h-10 w-10 text-steel transition-colors duration-500 group-hover:text-cyan" fill="none" stroke="currentColor" aria-hidden>
                    <path d="M4 36V20a16 16 0 0 1 16-16h16" />
                    <path d="M14 36V22a8 8 0 0 1 8-8h14" strokeOpacity=".5" />
                  </svg>
                </div>
                <h3 className="display relative mt-12 text-3xl sm:text-4xl">{p.t}</h3>
                <p className="relative mt-4 max-w-md leading-relaxed text-titanium/70">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 · Interactive system */}
      <section className="relative border-t border-line bg-charcoal py-28 sm:py-36" aria-label="Interactive plumbing system">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <SectionHead
            index="03"
            eyebrow="Inside a plumbing system"
            title={"Know what\nyou're looking at."}
            intro="Hover, tap or drag the system to explore the components we work on every day, from supply lines and geysers to valves, joints, drainage and industrial manifolds."
            align="split"
          />
          <div className="mt-14">
            <PipeExplorer />
          </div>
        </div>
      </section>

      {/* 7 · Featured projects */}
      <section className="relative bg-obsidian py-28 sm:py-36" aria-label="Featured projects">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <SectionHead
            index="04"
            eyebrow="Projects"
            title={"Work that\nholds pressure."}
            intro="Project photography is being prepared. Until Richard's own photographs are supplied, the images below are clearly labelled demonstration visuals."
            align="split"
          />
          <div className="mt-16 grid gap-4 md:grid-cols-12">
            <div className="group relative md:col-span-8">
              <DemoImage k="industrialValves" className="aspect-[16/10] transition-transform duration-1000" sizes="(min-width: 768px) 66vw, 100vw" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent" />
              <div className="absolute bottom-6 left-6">
                <p className="eyebrow text-cyan">Industrial</p>
                <p className="display mt-2 text-3xl">Valves &amp; manifolds</p>
              </div>
              <Link href="/projects" className="absolute inset-0" aria-label="View projects: industrial" data-cta="home_projects_industrial" />
            </div>
            <div className="group relative md:col-span-4">
              <DemoImage k="bathroom" className="aspect-[16/10] md:aspect-auto md:h-full" sizes="(min-width: 768px) 33vw, 100vw" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent" />
              <div className="absolute bottom-6 left-6">
                <p className="eyebrow text-cyan">Residential</p>
                <p className="display mt-2 text-3xl">Bathrooms</p>
              </div>
              <Link href="/projects" className="absolute inset-0" aria-label="View projects: residential" data-cta="home_projects_bathroom" />
            </div>
          </div>
          <div data-reveal className="mt-10">
            <Magnetic href="/projects" cta="home_view_projects" className="btn btn-ghost">
              View projects <span className="arrow">→</span>
            </Magnetic>
          </div>
        </div>
      </section>

      {/* 8 · Residential & commercial */}
      <section className="relative border-t border-line bg-charcoal" aria-label="Residential and commercial solutions">
        <div className="grid lg:grid-cols-2">
          {[
            {
              k: "Residential",
              t: "For homes",
              d: "Burst pipes, geysers, blocked drains, leaks and bathroom fitting. Respectful of your home, clear about the work.",
              items: ["Burst pipe repairs", "Geyser repairs", "Drain cleaning", "Bathroom fitting", "Leak detection"],
              img: "bathroomMarble" as const,
              wa: "Hi Richard, I found Richard Special Projects online. I need help with plumbing at my home.",
            },
            {
              k: "Commercial & industrial",
              t: "For business",
              d: "Plumbing for offices, retail, hospitality, managed properties and industrial sites, planned around your operations.",
              items: ["Commercial plumbing", "Industrial plumbing", "Gas fitting enquiries", "Maintenance", "Drainage"],
              img: "plantRoom" as const,
              wa: "Hi Richard, I found Richard Special Projects online. I have a commercial / industrial plumbing enquiry.",
            },
          ].map((b, i) => (
            <div key={b.k} className={`group relative min-h-[620px] overflow-hidden ${i === 0 ? "lg:border-r lg:border-line" : ""}`}>
              <DemoImage k={b.img} className="absolute inset-0 opacity-40 transition-all duration-[1.6s] group-hover:scale-105 group-hover:opacity-55" sizes="50vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/80 to-obsidian/30" />
              <div className="relative flex h-full flex-col justify-end p-8 pt-24 sm:p-14">
                <p className="eyebrow text-cyan">{b.k}</p>
                <h3 className="display mt-4 text-[clamp(2.6rem,5vw,4.6rem)]">{b.t}</h3>
                <p className="mt-5 max-w-md leading-relaxed text-titanium/75">{b.d}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {b.items.map((x) => (
                    <li key={x} className="border border-line bg-obsidian/60 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-titanium/80 uppercase backdrop-blur">
                      {x}
                    </li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Magnetic href="/contact#enquiry" cta={`segment_${i}_quote`} className="btn btn-primary !h-12">
                    Request a quote
                  </Magnetic>
                  <a href={waLink(b.wa)} target="_blank" rel="noopener noreferrer" className="btn btn-wa !h-12" data-cta={`segment_${i}`}>
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9 · Emergency */}
      <EmergencyCTA />

      {/* 10 · Contact */}
      <section className="relative bg-obsidian py-28 sm:py-36" aria-label="Contact">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <SectionHead index="05" eyebrow="Contact" title={"Start with a\nconversation."} intro="Send the details below, or call and WhatsApp directly. Photos of the problem always help." align="split" />
          <div className="mt-16">
            <ContactBlock />
          </div>
        </div>
      </section>
    </>
  );
}
