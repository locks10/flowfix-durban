import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { validateEnquiry } from "@/lib/validation";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { emailConfigured, sendBusinessNotification, sendCustomerAcknowledgement } from "@/lib/email";
import { enquiryWhatsApp } from "@/lib/whatsapp-summary";

export const runtime = "nodejs";

// best-effort in-memory rate limit (per server instance)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 5;
}

function makeRef() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `RSP-${ymd}-${randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // honeypot: bots fill the hidden "company" field
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: true, reference: makeRef(), stored: false, emailed: { business: false, customer: false } });
  }

  // validate first: correcting a typo should never count towards the rate limit
  const { data, errors } = validateEnquiry(body);
  if (!data) return NextResponse.json({ ok: false, error: "validation", fields: errors }, { status: 422 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  const reference = makeRef();
  const whatsappUrl = enquiryWhatsApp(data, reference);

  if (!supabaseConfigured() && !emailConfigured()) {
    // Nothing can receive the enquiry yet. Say so honestly and hand off to WhatsApp.
    return NextResponse.json({ ok: false, error: "not_configured", whatsappUrl }, { status: 503 });
  }

  let stored = false;
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("enquiries").insert({
      reference,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      suburb: data.suburb,
      service: data.service,
      urgency: data.urgency,
      description: data.description,
      contact_method: data.contactMethod,
      consent: data.consent,
      source: "website",
    });
    stored = !error;
    if (error) console.error("[enquiry] supabase insert failed", error.message);
  }

  const [biz, cust] = await Promise.all([sendBusinessNotification(data, reference), sendCustomerAcknowledgement(data, reference)]);
  const emailed = { business: biz.ok, customer: cust.ok };

  if (!stored && !emailed.business) {
    return NextResponse.json({ ok: false, error: "delivery_failed", whatsappUrl }, { status: 502 });
  }

  return NextResponse.json({ ok: true, reference, stored, emailed, whatsappUrl });
}
