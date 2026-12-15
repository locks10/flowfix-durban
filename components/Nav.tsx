"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { SITE, TEL_LINK, waLink, SERVICES } from "@/lib/site";
import { Magnetic } from "./Magnetic";

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-[1400px] items-center justify-between gap-4 border px-4 py-2.5 transition-all duration-700 sm:px-5 ${
            scrolled || open
              ? "border-line bg-charcoal/75 shadow-[0_20px_60px_-30px_rgba(0,0,0,.9)] backdrop-blur-xl"
              : "border-transparent bg-transparent"
          }`}
        >
          <Link href="/" aria-label={`${SITE.name}: home`} className="shrink-0">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`group relative px-4 py-2 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors ${
                      active ? "text-white" : "text-steel hover:text-silver"
                    }`}
                  >
                    {l.label}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-cyan transition-transform duration-500 ${
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={TEL_LINK}
              className="hidden items-center gap-2 px-3 font-mono text-[11px] tracking-[0.14em] text-titanium hover:text-white md:flex"
            >
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-cyan text-cyan" />
              {SITE.phoneDisplay}
            </a>
            <Magnetic href="/contact#enquiry" cta="nav_quote" className="btn btn-primary hidden !h-11 !px-5 sm:inline-flex">
              Request a quote
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative grid h-11 w-11 place-items-center border border-line lg:hidden"
            >
              <span className={`absolute h-px w-5 bg-silver transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-1"}`} />
              <span className={`absolute h-px w-5 bg-silver transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-1"}`} />
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 bg-obsidian/95 backdrop-blur-2xl transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="grid-bg absolute inset-0 opacity-60" />
        <div className="relative flex h-full flex-col overflow-y-auto px-6 pt-28 pb-10">
          <ul className="space-y-1">
            {[{ href: "/", label: "Home" }, ...LINKS].map((l, i) => (
              <li key={l.href} style={{ transitionDelay: `${open ? 80 + i * 60 : 0}ms` }} className={`transition-all duration-700 ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}>
                <Link href={l.href} className="flex items-baseline justify-between border-b border-line py-4">
                  <span className="display text-4xl">{l.label}</span>
                  <span className="font-mono text-[10px] text-steel">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-10 mb-3">Services</p>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="border border-line px-3 py-2 text-sm text-titanium">
                {s.title}
              </Link>
            ))}
          </div>
          <div className="mt-auto grid gap-3 pt-10">
            <a href={TEL_LINK} className="btn btn-primary justify-center">Call {SITE.contactPerson} · {SITE.phoneDisplay}</a>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-wa justify-center" data-cta="mobile_menu">
              WhatsApp us
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
