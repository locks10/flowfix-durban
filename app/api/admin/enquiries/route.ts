import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSupabase, STATUSES, type EnquiryStatus } from "@/lib/supabase";

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  const body = (await req.json()) as { id?: string; status?: string; internal_notes?: string };
  if (!body.id || !/^[0-9a-f-]{36}$/i.test(body.id)) return NextResponse.json({ ok: false, error: "bad_id" }, { status: 400 });
  const patch: { status?: EnquiryStatus; internal_notes?: string } = {};
  if (body.status) {
    if (!STATUSES.includes(body.status as EnquiryStatus)) return NextResponse.json({ ok: false, error: "bad_status" }, { status: 400 });
    patch.status = body.status as EnquiryStatus;
  }
  if (typeof body.internal_notes === "string") patch.internal_notes = body.internal_notes.slice(0, 4000);
  const { error } = await sb.from("enquiries").update(patch).eq("id", body.id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
