import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { sendFollowUpDigest, emailConfigured } from "@/lib/email";

// Called daily by Vercel Cron (see vercel.json). Emails the business a list of
// enquiries still marked "new" after 24h, then stamps them so each is chased once.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const sb = getSupabase();
  if (!sb || !emailConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  const cutoff = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { data, error } = await sb
    .from("enquiries")
    .select("id, reference, name, suburb, service, urgency, created_at")
    .eq("status", "new")
    .is("follow_up_sent_at", null)
    .lt("created_at", cutoff)
    .order("created_at", { ascending: true })
    .limit(50);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data?.length) return NextResponse.json({ ok: true, sent: 0 });
  const r = await sendFollowUpDigest(data);
  if (!r.ok) return NextResponse.json({ ok: false, error: r.reason }, { status: 502 });
  await sb.from("enquiries").update({ follow_up_sent_at: new Date().toISOString() }).in("id", data.map((d) => d.id));
  return NextResponse.json({ ok: true, sent: data.length });
}
