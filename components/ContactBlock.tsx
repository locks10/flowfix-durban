import { Suspense } from "react";
import { SITE, TEL_LINK, MAIL_LINK, waLink, FULL_ADDRESS, DIRECTIONS_LINK } from "@/lib/site";
import { EnquiryForm } from "./EnquiryForm";
import { MapEmbed } from "./MapEmbed";
import { WaIcon } from "./WhatsAppFloat";

export function ContactChannels() {
  const items = [
    { k: "Call", v: SITE.phoneDisplay, href: TEL_LINK, note: `Speak to ${SITE.contactPerson} directly` },
    { k: "WhatsApp", v: SITE.phoneDisplay, href: waLink(), note: "Send photos of the problem", wa: true },
    { k: "Email", v: SITE.email, href: MAIL_LINK, note: "For quotes and documents" },
    { k: "Address", v: FULL_ADDRESS, href: DIRECTIONS_LINK, note: "Get directions" },
  ];
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((i) => (
        <li key={i.k}>
          <a
            href={i.href}
            {...(i.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            data-cta={`contact_${i.k.toLowerCase()}`}
            className="group flex items-center justify-between gap-6 py-5 transition-colors"
          >
            <span className="min-w-0">
              <span className="eyebrow block">{i.k}</span>
              <span className="mt-1.5 block break-words text-lg text-silver transition-colors group-hover:text-white">{i.v}</span>
              <span className="mt-1 block text-xs text-steel">{i.note}</span>
            </span>
            <span className={`grid h-11 w-11 shrink-0 place-items-center border transition-all duration-500 group-hover:rotate-[-45deg] ${i.wa ? "border-[#1f6b45] text-[#8ff0bd]" : "border-line text-titanium group-hover:border-cyan group-hover:text-cyan"}`}>
              {i.wa ? <WaIcon className="h-4 w-4" /> : "→"}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ContactBlock({ defaultService }: { defaultService?: string }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5">
        <ContactChannels />
        <MapEmbed className="mt-8 aspect-[4/3]" />
      </div>
      <div id="enquiry" className="scroll-mt-28 lg:col-span-7">
        <Suspense>
          <EnquiryForm defaultService={defaultService} />
        </Suspense>
      </div>
    </div>
  );
}
