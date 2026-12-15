import { SITE, TEL_LINK, waLink } from "@/lib/site";
import { Magnetic } from "./Magnetic";
import { WaIcon } from "./WhatsAppFloat";

export function EmergencyCTA() {
  return (
    <section className="relative overflow-hidden border-y border-line bg-charcoal" aria-labelledby="emergency-title">
      <div className="absolute inset-0 bg-[radial-gradient(60%_120%_at_85%_50%,rgba(255,90,79,.14),transparent_60%),radial-gradient(50%_100%_at_10%_50%,rgba(47,123,255,.12),transparent_60%)]" />
      <div className="grid-bg absolute inset-0 opacity-40" />
      <svg aria-hidden className="absolute top-1/2 right-0 hidden h-[140%] -translate-y-1/2 opacity-30 lg:block" viewBox="0 0 400 400" fill="none">
        {[60, 110, 160, 210].map((r) => (
          <circle key={r} cx="300" cy="200" r={r} stroke="#ff5a4f" strokeOpacity={0.6 - r / 400} strokeDasharray="2 6" className="flow-dash" />
        ))}
      </svg>
      <div className="relative mx-auto grid max-w-[1400px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:items-center lg:py-28">
        <div className="lg:col-span-7">
          <p data-reveal className="eyebrow flex items-center gap-3 text-danger">
            <span className="pulse-dot h-2 w-2 rounded-full bg-danger text-danger" /> Emergency plumbing enquiry
          </p>
          <h2 id="emergency-title" data-reveal className="display mt-6 text-[clamp(2.4rem,5.5vw,5.2rem)]">
            Water where it shouldn&apos;t be?
          </h2>
          <p data-reveal className="mt-6 max-w-xl leading-relaxed text-titanium/75">
            Burst pipe, leaking geyser or an overflowing drain: call Richard directly. While you wait, close the main stopcock if it&apos;s safe to do so,
            and switch off the geyser at the distribution board if it&apos;s leaking.
          </p>
        </div>
        <div data-reveal className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
          <Magnetic href={TEL_LINK} cta="emergency_call" className="btn btn-primary w-full justify-center !h-16 text-sm sm:w-auto">
            Call {SITE.phoneDisplay}
          </Magnetic>
          <a href={waLink("Hi Richard, I found Richard Special Projects online. I have an urgent plumbing problem and need assistance.")} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full justify-center sm:w-auto" data-cta="emergency_whatsapp">
            <WaIcon className="h-4 w-4" /> WhatsApp an emergency
          </a>
          <a href="/contact?urgency=emergency#enquiry" className="font-mono text-[11px] tracking-[0.18em] text-steel uppercase hover:text-silver" data-cta="emergency_form">
            Or send an emergency enquiry →
          </a>
        </div>
      </div>
    </section>
  );
}
