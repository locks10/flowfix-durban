import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ServiceVisual } from "@/components/ServiceVisual";
import { Magnetic } from "@/components/Magnetic";
import { SITE, TEL_LINK, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "About Richard Special Projects, a plumbing business in Bellair, Durban, and its approach to workmanship.",
  alternates: { canonical: "/about" },
};

/** Visible marker for details the owner must supply before launch. */
function Pending({ children }: { children: React.ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex items-center gap-1.5 border border-dashed border-[#ffb020]/60 bg-[#ffb020]/[.07] px-2 py-0.5 align-middle font-mono text-[11px] tracking-[0.04em] text-[#ffcf70]">
      <span className="h-1 w-1 rounded-full bg-[#ffb020]" />
      {children}
    </span>
  );
}

const VALUES = [
  ["Precision", "Measured, square and properly supported pipework. The details you don't see are the ones that last."],
  ["Reliability", "Turning up when agreed, doing what was discussed and leaving the system working."],
  ["Honesty", "Clear explanations and no work that isn't needed. Nothing is confirmed until it's agreed with you."],
  ["Respect", "For your property, your time and your operations, whether it's a home or a plant room."],
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About" title={"Plumbing,\napproached like\nengineering."} />

      <section className="bg-obsidian py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Company background</p>
          </div>
          <div className="space-y-7 text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed text-titanium/85 lg:col-span-8">
            <p data-reveal>
              {SITE.name} is a plumbing business based at {SITE.address.street}, {SITE.address.suburb}, Durban, working across residential, commercial and
              industrial properties.
            </p>
            <p data-reveal>
              The business was founded in <Pending>year founded: owner to confirm</Pending> and has been serving <Pending>areas served: owner to confirm</Pending>.
            </p>
            <p data-reveal>
              Services span emergency repairs like burst pipes and geyser failures, through drain cleaning and leak detection, to bathroom fitting and larger
              commercial and industrial installations.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-charcoal py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5" data-reveal="fade">
            <div className="brackets panel relative aspect-[4/5] overflow-hidden">
              <ServiceVisual kind="general" className="absolute inset-0 h-full w-full opacity-60" />
              <div className="absolute inset-0 grid place-items-center p-8 text-center">
                <div>
                  <p className="display text-6xl text-silver">R</p>
                  <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-steel uppercase">Portrait of Richard · photo to be supplied</p>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="eyebrow text-cyan">Meet Richard</p>
            <h2 className="display mt-5 text-[clamp(2.4rem,5vw,4.5rem)]">The person on the other end of the line.</h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-titanium/80">
              <p data-reveal>
                When you call or WhatsApp {SITE.name}, you speak to Richard, who handles your enquiry from first message to finished job.
              </p>
              <p data-reveal>
                Richard brings <Pending>years of experience: owner to confirm</Pending> in the plumbing trade.
                Qualifications and registrations: <Pending>trade qualifications &amp; PIRB status: owner to confirm</Pending>.
              </p>
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Magnetic href={TEL_LINK} cta="about_call" className="btn btn-primary">Call Richard</Magnetic>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa" data-cta="about">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-obsidian py-24 sm:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">Approach to workmanship</p>
              <h2 className="display mt-5 text-[clamp(2.2rem,4.4vw,4rem)]">Understand it. Fix it properly. Leave it working.</h2>
            </div>
            <div className="space-y-6 text-lg leading-relaxed text-titanium/75 lg:col-span-7">
              <p data-reveal>
                Good plumbing starts with understanding the whole system, not just the drip you can see. Every job begins with finding the real cause, explaining it
                clearly, and agreeing the work before it starts.
              </p>
              <p data-reveal>
                The service philosophy is simple: be easy to reach, be straight about what&apos;s needed, and do work that holds up long after the job is done.
              </p>
            </div>
          </div>

          <p className="eyebrow mt-24 mb-8">Values</p>
          <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(([t, d], i) => (
              <div key={t} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }} className="bg-obsidian p-8">
                <p className="font-mono text-xs text-cyan">0{i + 1}</p>
                <h3 className="display mt-10 text-3xl">{t}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-titanium/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
