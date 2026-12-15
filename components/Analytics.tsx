"use client";

import Script from "next/script";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Loads GA4 only when NEXT_PUBLIC_GA_ID is set, and tracks conversion clicks
 * (phone, WhatsApp, email, CTAs) with no personal data.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a, button") as HTMLElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const where = pathname;
      if (href.startsWith("tel:")) track("phone_click", { page: where });
      else if (href.includes("wa.me")) track("whatsapp_click", { page: where, placement: a.dataset.cta ?? "inline" });
      else if (href.startsWith("mailto:")) track("email_click", { page: where });
      else if (a.dataset.cta) track("cta_click", { cta: a.dataset.cta, page: where });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  useEffect(() => {
    if (GA_ID) window.gtag?.("event", "page_view", { page_path: pathname });
    const m = pathname.match(/^\/services\/([\w-]+)/);
    if (m) track("service_view", { service: m[1] });
  }, [pathname]);

  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false,anonymize_ip:true});`}
      </Script>
    </>
  );
}
