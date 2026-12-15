"use client";

import { usePathname } from "next/navigation";
import { waLink, getService } from "@/lib/site";

export function WaIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36A9.43 9.43 0 1 1 12.05 21.5m8.02-17.46A11.3 11.3 0 0 0 12.05.72C5.8.72.72 5.8.72 12.05c0 2 .52 3.95 1.52 5.66L.62 23.6l6.03-1.58a11.3 11.3 0 0 0 5.4 1.38h.01c6.25 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.32-8.02" />
    </svg>
  );
}

/** Floating WhatsApp button; message adapts to the current service page. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const slug = pathname.match(/^\/services\/([\w-]+)/)?.[1];
  const service = slug ? getService(slug) : undefined;
  return (
    <a
      href={waLink(service?.whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      data-cta="floating_whatsapp"
      aria-label="Chat with Richard on WhatsApp"
      className="group fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-full border border-[#1f6b45] bg-[#0b1f15]/90 py-2 pr-2 pl-4 text-[#8ff0bd] shadow-[0_20px_50px_-15px_rgba(51,209,122,.55)] backdrop-blur-md transition-all duration-500 hover:border-[#33d17a] hover:text-white sm:right-6 sm:bottom-6"
    >
      <span className="hidden font-mono text-[10px] tracking-[0.2em] uppercase sm:block">WhatsApp</span>
      <span className="relative grid h-11 w-11 place-items-center rounded-full bg-[#25d366] text-[#04140b]">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-25" />
        <WaIcon className="relative h-5 w-5" />
      </span>
    </a>
  );
}
