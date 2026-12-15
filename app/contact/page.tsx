import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ContactBlock } from "@/components/ContactBlock";
import { SITE, TEL_LINK, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & Quotes",
  description: `Contact Richard Special Projects in Bellair, Durban. Call or WhatsApp ${SITE.phoneDisplay}, email, or send a plumbing enquiry online.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title={"Let's get it\nflowing again."} intro="The fastest way to reach Richard is a call or WhatsApp. Prefer to write it down? Send the enquiry form and you'll get a reference number.">
        <div data-reveal className="mt-10 flex flex-wrap gap-3" style={{ ["--d" as string]: "650ms" }}>
          <a href={TEL_LINK} className="btn btn-primary">Call {SITE.phoneDisplay}</a>
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa" data-cta="contact_hero">WhatsApp Richard</a>
          <a href="/contact?urgency=emergency#enquiry" className="btn btn-ghost !border-danger/50 !text-[#ffb3ad]" data-cta="contact_emergency">Emergency enquiry</a>
        </div>
      </PageHero>
      <section className="bg-obsidian py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <ContactBlock />
        </div>
      </section>
    </>
  );
}
