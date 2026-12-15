import type { Metadata, Viewport } from "next";
import { Sora, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { SmoothScroll, Reveals } from "@/components/Motion";
import { Analytics } from "@/components/Analytics";
import { SITE, SERVICES } from "@/lib/site";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", weight: ["400", "500", "600", "700"] });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-face", weight: ["400", "500"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Richard Special Projects | Plumbing & Engineering, Durban",
    template: "%s | Richard Special Projects",
  },
  description:
    "Professional plumbing for residential, commercial and industrial properties from Bellair, Durban. Burst pipes, geysers, drains, bathrooms, gas, leak detection and industrial plumbing.",
  keywords: [
    "plumber Durban",
    "plumber Bellair",
    "burst pipe repair Durban",
    "geyser repairs Durban",
    "drain cleaning Durban",
    "industrial plumbing KZN",
    "commercial plumber Durban",
    "leak detection Durban",
  ],
  openGraph: {
    type: "website",
    locale: "en_ZA",
    siteName: SITE.name,
    title: "Richard Special Projects | Engineered for flow",
    description: "Professional plumbing for residential, commercial and industrial environments in Durban, KwaZulu-Natal.",
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#050608",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Plumber",
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  url: SITE.url,
  telephone: SITE.phoneE164,
  email: SITE.email,
  image: `${SITE.url}/opengraph-image`,
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.address.street,
    addressLocality: `${SITE.address.suburb}, ${SITE.address.city}`,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode,
    addressCountry: SITE.address.country,
  },
  sameAs: [SITE.directoryListing],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Plumbing services",
    itemListElement: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, serviceType: s.title, url: `${SITE.url}/services/${s.slug}` },
    })),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" className={`${sora.variable} ${manrope.variable} ${mono.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-silver focus:px-4 focus:py-2 focus:text-obsidian">
          Skip to content
        </a>
        <SmoothScroll />
        <Reveals />
        <Analytics />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
