"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { SITE, SERVICES, TEL_LINK, MAIL_LINK, waLink, FULL_ADDRESS, DIRECTIONS_LINK } from "@/lib/site";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="relative overflow-hidden border-t border-line bg-charcoal">
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-[1400px] px-5 pt-20 pb-10 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-steel">
              Plumbing for residential, commercial and industrial properties, based in Bellair, Durban.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={TEL_LINK} className="btn btn-primary !h-12">Call {SITE.phoneDisplay}</a>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa !h-12" data-cta="footer">WhatsApp</a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="eyebrow mb-5">Services</p>
              <ul className="space-y-2.5 text-sm">
                {SERVICES.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="text-titanium/80 transition-colors hover:text-white">{s.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-5">Company</p>
              <ul className="space-y-2.5 text-sm">
                {[["/about", "About"], ["/projects", "Projects"], ["/services", "All services"], ["/contact", "Contact"], ["/contact#enquiry", "Request a quote"]].map(([h, l]) => (
                  <li key={h}><Link href={h} className="text-titanium/80 transition-colors hover:text-white">{l}</Link></li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="eyebrow mb-5">Contact</p>
              <ul className="space-y-3 text-sm text-titanium/80">
                <li><a href={TEL_LINK} className="hover:text-white">{SITE.phoneDisplay}</a></li>
                <li><a href={MAIL_LINK} className="break-all hover:text-white">{SITE.email}</a></li>
                <li><a href={DIRECTIONS_LINK} target="_blank" rel="noopener noreferrer" className="hover:text-white">{FULL_ADDRESS}</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-20 select-none overflow-hidden">
          <p aria-hidden className="display metal-text text-[17vw] leading-[0.8] opacity-[0.14] lg:text-[13.5vw]">RICHARD&nbsp;SP</p>
        </div>

        <div className="hairline my-8" />
        <div className="flex flex-col justify-between gap-4 font-mono text-[10px] tracking-[0.16em] text-steel uppercase sm:flex-row sm:pr-48">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p className="flex gap-5">
            <span>{SITE.address.suburb} · {SITE.address.city} · KZN</span>
            <Link href="/admin" className="hover:text-silver">Staff</Link>
          </p>
        </div>

        <div id="terms-of-use" className="mt-8 space-y-1.5 border-t border-line pt-6 pb-20 text-[11px] leading-relaxed text-steel sm:pr-48 sm:pb-0">
          <p className="font-semibold uppercase tracking-[0.12em] text-titanium/70">Terms of Use</p>
          <p>The design, text, images and code on this site are the property of Ivan Lockem, unless stated otherwise, and are protected by copyright.</p>
          <p>You&apos;re welcome to view and share links to this site. Please don&apos;t copy, reproduce or reuse any part of it without written permission.</p>
          <p>Content that belongs to a client, such as their logo, photos and business details, remains theirs.</p>
          <p>This site is provided as is. These terms are governed by the laws of South Africa.</p>
          <p>Questions or permission requests: <a href="mailto:lockemivan@gmail.com" className="underline hover:text-white">lockemivan@gmail.com</a></p>
        </div>
      </div>
    </footer>
  );
}
