// Single source of truth for business details.
// Everything here came from the owner's brief. Items marked `confirm: true`
// or listed in OWNER_TO_CONFIRM must be checked with Richard before launch.

export const SITE = {
  name: "Richard Special Projects",
  shortName: "RSP",
  tagline: "Engineered for flow. Built for reliability.",
  contactPerson: "Richard",
  phoneDisplay: "066 549 6867",
  phoneE164: "+27665496867",
  whatsappNumber: "27665496867", // international format, no "+"
  email: "malefanedumsane@gmail.com",
  address: {
    street: "24 Ratt Cliffe",
    suburb: "Bellair",
    city: "Durban",
    postalCode: "4090",
    region: "KwaZulu-Natal",
    country: "ZA",
    countryName: "South Africa",
  },
  directoryListing: "https://www.kznplumbers.co.za/plumber/richard-special-projects",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://richardspecialprojects.co.za",
} as const;

export const FULL_ADDRESS = `${SITE.address.street}, ${SITE.address.suburb}, ${SITE.address.city}, ${SITE.address.postalCode}, ${SITE.address.region}, ${SITE.address.countryName}`;

export const MAPS_QUERY = encodeURIComponent(FULL_ADDRESS);
export const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`;
export const DIRECTIONS_LINK = `https://www.google.com/maps/dir/?api=1&destination=${MAPS_QUERY}`;

export const DEFAULT_WA_MESSAGE =
  "Hi Richard, I found Richard Special Projects online and would like assistance with a plumbing issue.";

export function waLink(message: string = DEFAULT_WA_MESSAGE) {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const TEL_LINK = `tel:${SITE.phoneE164}`;
export const MAIL_LINK = `mailto:${SITE.email}`;

/** Facts the owner still has to supply or confirm before publishing. */
export const OWNER_TO_CONFIRM = [
  "Years of experience and company history",
  "Trade qualifications and PIRB / plumbing registration status",
  "Gas registration (SAQCC Gas) before advertising gas installation work",
  "Areas served / service radius",
  "Operating hours and whether emergency call-outs are offered after hours",
  "Guarantees or warranties on workmanship",
  "Real project photographs (replacing demonstration images)",
  "Genuine customer reviews (none are shown until supplied)",
  "Use of malefanedumsane@gmail.com as the enquiry inbox",
] as const;

export type ServiceVisual =
  | "burst"
  | "geyser"
  | "drain"
  | "bathroom"
  | "gas"
  | "industrial"
  | "leak"
  | "commercial"
  | "general";

export type Service = {
  slug: string;
  code: string; // technical index label
  title: string;
  kicker: string;
  short: string;
  intro: string;
  body: string[];
  problems: string[];
  approach: string[];
  whatsapp: string;
  visual: ServiceVisual;
  sector: "residential" | "commercial" | "both";
  note?: string;
};

export const SERVICES: Service[] = [
  {
    slug: "burst-pipe-repairs",
    code: "S-01",
    title: "Burst Pipe Repairs",
    kicker: "Emergency response",
    short: "Fast isolation, diagnosis and repair when a pipe fails.",
    intro:
      "A burst pipe can soak floors, ceilings and walls in minutes. Richard Special Projects handles burst pipe enquiries: finding the failure, isolating the supply and putting the line back to working order.",
    body: [
      "Burst pipes usually show up as sudden water loss, a drop in pressure, wet ceilings, or water running where it shouldn't. The first priority is stopping more damage, so the job starts by locating and isolating the affected line.",
      "Once the water is under control, the damaged section is assessed and repaired or replaced. You'll get a clear explanation of what failed and what was done.",
    ],
    problems: [
      "Water spraying or pooling from a wall, ceiling or yard",
      "Sudden loss of water pressure",
      "Water meter running when every tap is closed",
      "Wet patches or bulging ceiling boards",
      "Pipes damaged during building or garden work",
    ],
    approach: ["Isolate the supply", "Locate the failure", "Repair or replace the section", "Pressure check & handover"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I have a burst pipe and need urgent assistance.",
    visual: "burst",
    sector: "both",
  },
  {
    slug: "geyser-repairs",
    code: "S-02",
    title: "Geyser Repairs",
    kicker: "Hot water systems",
    short: "Diagnosis and repair for leaking, noisy or cold geysers.",
    intro:
      "No hot water, a leaking overflow or a geyser that won't stop dripping? Send a geyser repair enquiry and Richard Special Projects will assess the system and recommend the right repair.",
    body: [
      "Geyser faults range from failed valves and thermostats to leaking connections and burst tanks. A proper assessment comes before any parts are replaced, so you only pay for what the system actually needs.",
      "Geyser work touches water, pressure and electricity. It should be handled by someone qualified, not left as a DIY job.",
    ],
    problems: [
      "No hot water, or water that runs lukewarm",
      "Water dripping from the overflow pipe outside",
      "Leaks or damp patches in the ceiling below the geyser",
      "Banging, hissing or knocking sounds",
      "Rusty or discoloured hot water",
    ],
    approach: ["Safety isolation", "System diagnosis", "Valve, element or connection repair", "Test & recommissioning"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I need help with my geyser (repair enquiry).",
    visual: "geyser",
    sector: "both",
  },
  {
    slug: "drain-cleaning",
    code: "S-03",
    title: "Drain Cleaning",
    kicker: "Blockages & flow",
    short: "Clearing blocked drains, sinks, toilets and outside lines.",
    intro:
      "Slow sinks, overflowing gullies and toilets that won't clear are all signs of a blockage. Richard Special Projects takes on drain cleaning and blockage work for homes and businesses.",
    body: [
      "Most blockages build up over time from grease, hair, roots, wipes or debris. Clearing them properly means finding where the blockage is, not just pushing it further down the line.",
      "After clearing, the drain is flow-tested. If a blockage keeps coming back, we'll talk you through what is likely causing it.",
    ],
    problems: [
      "Sinks, basins or showers draining slowly",
      "Toilets that block or overflow",
      "Bad smells from drains or gullies",
      "Gurgling sounds in the pipes",
      "Outside drains or manholes overflowing",
    ],
    approach: ["Identify the blockage point", "Clear the line", "Flush & flow test", "Advice on prevention"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I have a blocked drain and need assistance.",
    visual: "drain",
    sector: "both",
  },
  {
    slug: "bathroom-fitting",
    code: "S-04",
    title: "Bathroom Fitting",
    kicker: "Installation & renovation",
    short: "Plumbing for new bathrooms, fixtures and renovations.",
    intro:
      "From swapping a basin to plumbing a full renovation, Richard Special Projects handles the pipework behind a good bathroom: supply, waste and fixture installation done neatly and correctly.",
    body: [
      "Bathroom work goes well when the plumbing is planned before the tiles go down. That means positioning supply and waste points, checking falls on drainage, and fitting fixtures so they're level, sealed and easy to service.",
      "Whether you're renovating or replacing one fixture, you'll get careful workmanship and a clean finish.",
    ],
    problems: [
      "Planning a bathroom renovation",
      "Replacing toilets, basins, baths or showers",
      "Moving or adding water and waste points",
      "Leaking mixers, traps or connections",
      "Poor shower pressure or drainage",
    ],
    approach: ["Site assessment", "Rough-in supply & waste", "Fixture installation", "Leak test & finish"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I'd like a quote for bathroom plumbing / fitting.",
    visual: "bathroom",
    sector: "residential",
  },
  {
    slug: "gas-fitting",
    code: "S-05",
    title: "Gas Fitting",
    kicker: "Gas services",
    short: "Gas-related plumbing enquiries, handled with care.",
    intro:
      "Gas appliances and lines need to be handled correctly. Send a gas-related enquiry and Richard Special Projects will discuss your requirements and the right way forward.",
    body: [
      "Gas work includes appliance connections, gas geysers, hob installations and pipework. In South Africa, gas installations must be done and certified by an appropriately registered gas practitioner.",
      "Tell us what you need and we'll confirm what can be done and what's needed for compliance.",
    ],
    problems: [
      "Connecting a gas hob, stove or geyser",
      "Relocating or extending gas lines",
      "Inspecting existing gas installations",
      "If you smell gas: leave the area, avoid sparks and call for help straight away",
    ],
    approach: ["Requirements discussion", "Site inspection", "Compliant installation", "Testing"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I have a gas fitting enquiry.",
    visual: "gas",
    sector: "both",
    note:
      "Gas registration status is pending owner confirmation. Certification details will be published once verified.",
  },
  {
    slug: "industrial-plumbing",
    code: "S-06",
    title: "Industrial Plumbing",
    kicker: "Heavy-duty systems",
    short: "Plumbing for industrial sites, plant and large installations.",
    intro:
      "Industrial environments need plumbing that holds up under higher demand, larger pipe sizes and tighter downtime windows. Richard Special Projects takes on industrial plumbing enquiries.",
    body: [
      "Industrial work covers supply mains, process water lines, larger-bore drainage, pumps and valve assemblies. Planning matters: shutdowns, access, isolation points and safety requirements are agreed before work starts.",
      "Share the scope of the project and we'll discuss requirements, scheduling and how to keep disruption to your operations low.",
    ],
    problems: [
      "Leaking or failing mains and process lines",
      "Valve and manifold replacement",
      "Large-bore drainage problems",
      "New installations and plant extensions",
      "Planned maintenance during shutdowns",
    ],
    approach: ["Scope & site survey", "Method & isolation plan", "Installation / repair", "Commissioning & handover"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I have an industrial plumbing enquiry.",
    visual: "industrial",
    sector: "commercial",
  },
  {
    slug: "leak-detection",
    code: "S-07",
    title: "Leak Detection",
    kicker: "Hidden water loss",
    short: "Tracking down hidden leaks before they cause damage.",
    intro:
      "Hidden leaks waste water, push up your bill and quietly damage walls, floors and foundations. Richard Special Projects helps track down where the water is going.",
    body: [
      "Leaks inside walls, under floors or underground often show up as a running meter, a high bill, damp patches or cracked paving long before you see water.",
      "Finding the source means less breaking into walls and floors, and a targeted repair.",
    ],
    problems: [
      "Water bill higher than usual",
      "Meter running when all taps are off",
      "Damp walls, peeling paint or mould",
      "Warm spots on floors (possible hot-water leak)",
      "Sinking or cracked paving",
    ],
    approach: ["Meter & pressure checks", "Systematic isolation", "Pinpoint the source", "Targeted repair"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I think I have a hidden leak and need leak detection.",
    visual: "leak",
    sector: "both",
  },
  {
    slug: "commercial-plumbing",
    code: "S-08",
    title: "Commercial Plumbing",
    kicker: "Business properties",
    short: "Plumbing for offices, retail, hospitality and managed properties.",
    intro:
      "Commercial properties can't afford plumbing downtime. Richard Special Projects handles commercial plumbing enquiries for businesses, landlords and property managers.",
    body: [
      "Commercial work includes washroom installations and repairs, kitchen plumbing, geysers, drainage and maintenance across multi-unit properties.",
      "Work is planned around your trading hours where possible, with clear communication from enquiry to completion.",
    ],
    problems: [
      "Washroom fixtures out of order",
      "Blocked or slow commercial drains",
      "Hot water supply problems",
      "Leaks affecting tenants or stock",
      "Ongoing maintenance requirements",
    ],
    approach: ["Enquiry & scope", "Scheduled site visit", "Repair / installation", "Report & follow-up"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I have a commercial plumbing enquiry for a business property.",
    visual: "commercial",
    sector: "commercial",
  },
  {
    slug: "general-plumbing",
    code: "S-09",
    title: "General Plumbing",
    kicker: "Everyday maintenance",
    short: "Taps, toilets, valves, pressure and everything in between.",
    intro:
      "Dripping taps, running toilets, faulty valves and low pressure. Richard Special Projects takes on everyday plumbing maintenance and repairs.",
    body: [
      "Small problems become expensive ones when they're ignored. A dripping tap wastes water every day, and a running cistern can quietly push up your bill.",
      "Send the details and we'll take it from there.",
    ],
    problems: [
      "Dripping taps and mixers",
      "Running or leaking toilets",
      "Low water pressure",
      "Faulty stopcocks and valves",
      "New fixture installations",
    ],
    approach: ["Describe the issue", "Assessment", "Repair", "Check & clean-up"],
    whatsapp:
      "Hi Richard, I found Richard Special Projects online. I need help with a general plumbing job.",
    visual: "general",
    sector: "both",
  },
];

export const SERVICE_OPTIONS = SERVICES.map((s) => ({ value: s.slug, label: s.title }));

export const URGENCY_OPTIONS = [
  { value: "emergency", label: "Emergency: water is running / no water now" },
  { value: "urgent", label: "Urgent: within 24–48 hours" },
  { value: "standard", label: "Standard: within the next week" },
  { value: "planning", label: "Planning: quote for future work" },
] as const;

export const CONTACT_METHOD_OPTIONS = [
  { value: "phone", label: "Phone call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
] as const;

export function getService(slug: string) {
  return SERVICES.find((s) => s.slug === slug);
}

// Demonstration imagery: NOT Richard's work. Clearly labelled on the site.
// Replace with genuine project photographs supplied by the owner.
export const DEMO_IMAGES = {
  industrialValves: {
    src: "https://images.unsplash.com/photo-1620203853151-496c7228306c?auto=format&fit=crop&w=2000&q=80",
    credit: "Ricardo Gomez Angel",
    creditUrl: "https://unsplash.com/@rgaleriacom",
    alt: "Network of industrial metal pipes and valves",
  },
  plantRoom: {
    src: "https://images.unsplash.com/photo-1773517459133-be9768f6cac9?auto=format&fit=crop&w=2000&q=80",
    credit: "Dave Meckler",
    creditUrl: "https://unsplash.com/@phosphorvs",
    alt: "Industrial pipework and machinery in a plant room",
  },
  factory: {
    src: "https://images.unsplash.com/photo-1765218933298-dc55fdfb517a?auto=format&fit=crop&w=2000&q=80",
    credit: "Lionel SEE",
    creditUrl: "https://unsplash.com/@b2btosee",
    alt: "Industrial pipes running through a factory",
  },
  bathroom: {
    src: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=2000&q=80",
    credit: "Lotus Design N Print",
    creditUrl: "https://unsplash.com/@lotusdnp",
    alt: "Modern bathroom with shower and vanity",
  },
  bathroomMarble: {
    src: "https://images.unsplash.com/photo-1771681278369-e2a5480b8c29?auto=format&fit=crop&w=2000&q=80",
    credit: "Clay Banks",
    creditUrl: "https://unsplash.com/@claybanks",
    alt: "Modern bathroom with marble finishes",
  },
  copperWall: {
    src: "https://images.unsplash.com/photo-1694827893591-af9b80361599?auto=format&fit=crop&w=1400&q=80",
    credit: "Kelsey Todd",
    creditUrl: "https://unsplash.com/@sparkledump",
    alt: "Copper supply pipes exposed in an opened wall",
  },
  copperExterior: {
    src: "https://images.unsplash.com/photo-1704750660778-db55114fa0fc?auto=format&fit=crop&w=1400&q=80",
    credit: "Dug Nichols",
    creditUrl: "https://unsplash.com/@dugnichols",
    alt: "Copper pipes against a stone wall",
  },
} as const;

export type DemoImageKey = keyof typeof DEMO_IMAGES;
