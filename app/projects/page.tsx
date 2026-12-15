import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { DemoImage } from "@/components/DemoImage";
import { BeforeAfter } from "@/components/BeforeAfter";
import { Magnetic } from "@/components/Magnetic";
import { PROJECTS } from "@/lib/projects";
import { waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Plumbing projects by Richard Special Projects in Durban, KwaZulu-Natal.",
  alternates: { canonical: "/projects" },
};

const DEMO = [
  { k: "industrialValves" as const, sector: "Industrial", title: "Valve & manifold work", span: "md:col-span-8", ratio: "aspect-[16/10]" },
  { k: "copperWall" as const, sector: "Residential", title: "Concealed supply lines", span: "md:col-span-4", ratio: "aspect-[4/5]" },
  { k: "bathroom" as const, sector: "Residential", title: "Bathroom installations", span: "md:col-span-5", ratio: "aspect-[4/5]" },
  { k: "plantRoom" as const, sector: "Commercial / industrial", title: "Plant room pipework", span: "md:col-span-7", ratio: "aspect-[16/12]" },
  { k: "copperExterior" as const, sector: "Residential", title: "External pipework", span: "md:col-span-4", ratio: "aspect-[4/5]" },
  { k: "factory" as const, sector: "Industrial", title: "Process lines", span: "md:col-span-8", ratio: "aspect-[16/10]" },
];

export default function ProjectsPage() {
  const hasReal = PROJECTS.length > 0;
  return (
    <>
      <PageHero eyebrow="Projects" title={"Built to hold\npressure."} intro="A portfolio of Richard Special Projects' work: residential, commercial and industrial." />

      {!hasReal && (
        <section className="bg-obsidian pt-16">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <div className="flex flex-col gap-4 border border-[#ffb020]/40 bg-[#ffb020]/[.06] p-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-3xl text-sm leading-relaxed text-titanium/85">
                <strong className="text-white">Project photography coming soon.</strong> The images below are clearly labelled demonstration visuals showing the
                kind of work Richard Special Projects takes on. They are not photographs of completed RSP projects. Genuine before-and-after comparisons will be
                published here once supplied.
              </p>
              <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#ffb020] uppercase">Demonstration gallery</span>
            </div>
          </div>
        </section>
      )}

      <section className="bg-obsidian py-16 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          {hasReal ? (
            <div className="space-y-24">
              {PROJECTS.map((p) => (
                <article key={p.slug} className="grid gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    {p.before && p.after ? (
                      <BeforeAfter before={p.before} after={p.after} alt={p.title} />
                    ) : (
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <Image src={p.cover} alt={p.title} fill className="object-cover" sizes="66vw" />
                      </div>
                    )}
                  </div>
                  <div className="lg:col-span-4">
                    <p className="eyebrow text-cyan">{p.sector} · {p.location}</p>
                    <h2 className="display mt-4 text-4xl">{p.title}</h2>
                    <p className="mt-5 leading-relaxed text-titanium/75">{p.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-12">
              {DEMO.map((d, i) => (
                <div key={d.k} className={`group relative ${d.span}`}>
                  <div data-reveal="clip" className="h-full" style={{ ["--d" as string]: `${(i % 2) * 120}ms` }}>
                    <DemoImage k={d.k} className={`${d.ratio} w-full md:aspect-auto md:h-full md:min-h-[440px]`} sizes="(min-width: 768px) 60vw, 100vw" />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/10 to-transparent opacity-80 transition-opacity duration-700 group-hover:opacity-100" />
                  <div className="pointer-events-none absolute bottom-6 left-6 translate-y-2 transition-transform duration-700 group-hover:translate-y-0">
                    <p className="eyebrow text-cyan">{d.sector}</p>
                    <p className="display mt-2 text-2xl sm:text-3xl">{d.title}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-line pt-12 sm:flex-row sm:items-center">
            <p className="display max-w-xl text-3xl">Have a project in mind?</p>
            <div className="flex flex-wrap gap-3">
              <Magnetic href="/contact#enquiry" cta="projects_quote" className="btn btn-primary">Request a quote →</Magnetic>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa" data-cta="projects">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
