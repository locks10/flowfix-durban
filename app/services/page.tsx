import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { SERVICES, waLink } from "@/lib/site";
import { ServiceVisual } from "@/components/ServiceVisual";
import { EmergencyCTA } from "@/components/EmergencyCTA";

export const metadata: Metadata = {
  title: "Plumbing Services in Durban",
  description: "Burst pipe repairs, geyser repairs, drain cleaning, bathroom fitting, gas fitting, industrial, commercial and general plumbing, plus leak detection, from Richard Special Projects in Bellair, Durban.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services" title={"Every system.\nEvery scale."} intro="Residential, commercial and industrial plumbing from Bellair, Durban. Choose a service for details, common problems and a quick way to enquire." />
      <section className="bg-obsidian py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-px border border-line bg-line px-0 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <article key={s.slug} data-reveal style={{ ["--d" as string]: `${(i % 3) * 80}ms` }} className="group relative flex flex-col bg-obsidian">
              <Link href={`/services/${s.slug}`} className="absolute inset-0 z-10" aria-label={s.title} />
              <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-charcoal">
                <ServiceVisual kind={s.visual} className="absolute inset-0 h-full w-full transition-transform duration-[1.2s] group-hover:scale-[1.04]" />
                <span className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] text-steel uppercase">{s.code}</span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <p className="eyebrow text-cyan">{s.kicker}</p>
                <h2 className="display mt-3 text-3xl">{s.title}</h2>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-titanium/70">{s.short}</p>
                <div className="relative z-20 mt-6 flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-silver uppercase transition-colors group-hover:text-cyan">Details →</span>
                  <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] tracking-[0.2em] text-[#8ff0bd] uppercase hover:text-white" data-cta={`services_wa_${s.slug}`}>
                    WhatsApp
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <EmergencyCTA />
    </>
  );
}
