import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICES, getService, waLink, TEL_LINK, SITE } from "@/lib/site";
import { ServiceVisual } from "@/components/ServiceVisual";
import { LeakScanner } from "@/components/LeakScanner";
import { ContactBlock } from "@/components/ContactBlock";
import { Split } from "@/components/Split";
import { Magnetic } from "@/components/Magnetic";
import { WaIcon } from "@/components/WhatsAppFloat";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  return {
    title: `${s.title} in Durban`,
    description: `${s.intro.slice(0, 150)}…`,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.title} | Richard Special Projects`, description: s.short },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const idx = SERVICES.findIndex((x) => x.slug === s.slug);
  const next = SERVICES[(idx + 1) % SERVICES.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    serviceType: s.title,
    description: s.intro,
    provider: { "@id": `${SITE.url}/#business` },
    url: `${SITE.url}/services/${s.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-obsidian pt-36 pb-16 sm:pt-44">
        <div className="grid-bg absolute inset-0 opacity-40 [mask-image:linear-gradient(180deg,black,transparent)]" />
        <div className="absolute top-20 right-[-15%] h-[600px] w-[600px] rounded-full bg-electric/10 blur-[140px]" />
        <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <nav aria-label="Breadcrumb" className="eyebrow mb-8 flex gap-2">
              <Link href="/services" className="hover:text-silver">Services</Link> <span>/</span> <span className="text-cyan">{s.code}</span>
            </nav>
            <p data-reveal className="eyebrow text-cyan">{s.kicker}</p>
            <h1 className="display mt-5 text-[clamp(2.8rem,6.5vw,6rem)]">
              <Split text={s.title} className="metal-text" delay={200} />
            </h1>
            <p data-reveal className="mt-7 max-w-xl text-lg leading-relaxed text-titanium/75" style={{ ["--d" as string]: "400ms" }}>
              {s.intro}
            </p>
            <div data-reveal className="mt-10 flex flex-wrap gap-3" style={{ ["--d" as string]: "550ms" }}>
              <Magnetic href={`/services/${s.slug}#enquiry`} cta={`service_quote_${s.slug}`} className="btn btn-primary">
                Request a quote <span className="arrow">→</span>
              </Magnetic>
              <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-wa" data-cta={`service_wa_${s.slug}`}>
                <WaIcon className="h-4 w-4" /> WhatsApp about this
              </a>
            </div>
            {s.note && <p className="mt-6 max-w-xl border-l-2 border-[#ffb020] pl-4 text-sm text-titanium/70">{s.note}</p>}
          </div>
          <div className="lg:col-span-6" data-reveal="fade">
            <div className="brackets panel relative aspect-[4/3] overflow-hidden">
              <ServiceVisual kind={s.visual} className="absolute inset-0 h-full w-full" />
              <div className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] text-steel uppercase">{s.code} · Schematic</div>
              <div className="absolute right-4 bottom-4 font-mono text-[10px] tracking-[0.2em] text-cyan uppercase">● Live flow</div>
            </div>
          </div>
        </div>
      </section>

      {/* Detail */}
      <section className="bg-obsidian py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Overview</p>
            {s.body.map((p, i) => (
              <p key={i} data-reveal className="mt-6 text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed text-titanium/85">
                {p}
              </p>
            ))}

            {s.visual === "leak" && (
              <div className="mt-14">
                <p className="eyebrow mb-5">How hidden leaks behave · Interactive</p>
                <LeakScanner />
              </div>
            )}

            <p className="eyebrow mt-16">Approach</p>
            <ol className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2">
              {s.approach.map((a, i) => (
                <li key={a} data-reveal style={{ ["--d" as string]: `${i * 70}ms` }} className="flex items-baseline gap-5 bg-obsidian p-6">
                  <span className="font-mono text-xs text-cyan">0{i + 1}</span>
                  <span className="text-lg text-silver">{a}</span>
                </li>
              ))}
            </ol>
          </div>
          <aside className="lg:col-span-5">
            <div className="panel sticky top-28 p-8">
              <p className="eyebrow text-cyan">Common problems</p>
              <ul className="mt-6 space-y-4">
                {s.problems.map((p) => (
                  <li key={p} className="flex gap-4 text-[15px] text-titanium/80">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-cyan" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="hairline my-8" />
              <p className="text-sm text-steel">Recognise one of these? Send a photo on WhatsApp or call Richard.</p>
              <div className="mt-5 grid gap-2">
                <a href={TEL_LINK} className="btn btn-primary justify-center !h-12">Call {SITE.phoneDisplay}</a>
                <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-wa justify-center !h-12" data-cta={`service_aside_wa_${s.slug}`}>
                  WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Enquiry */}
      <section className="border-t border-line bg-charcoal py-24 sm:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <p className="eyebrow mb-4">Enquire · {s.title}</p>
          <h2 className="display mb-14 text-[clamp(2.2rem,4.5vw,4rem)]">Get this sorted.</h2>
          <ContactBlock defaultService={s.slug} />
        </div>
      </section>

      {/* Next */}
      <Link href={`/services/${next.slug}`} className="group relative block overflow-hidden border-t border-line bg-obsidian" data-cta="next_service">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-5 py-16 sm:px-8 sm:py-24">
          <div>
            <p className="eyebrow">Next service · {next.code}</p>
            <p className="display mt-4 text-[clamp(2.4rem,6vw,6rem)] text-titanium/50 transition-colors duration-700 group-hover:text-white">{next.title}</p>
          </div>
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full border border-line text-2xl transition-all duration-700 group-hover:rotate-[-45deg] group-hover:border-cyan group-hover:text-cyan">→</span>
        </div>
      </Link>
    </>
  );
}
