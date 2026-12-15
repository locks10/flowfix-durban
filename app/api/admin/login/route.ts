import { NextResponse } from "next/server";
import { adminConfigured, checkPassword, createSession } from "@/lib/auth";

let failures = 0;
let lockedUntil = 0;

export async function POST(req: Request) {
  if (!adminConfigured()) return NextResponse.redirect(new URL("/admin?e=config", req.url), 303);
  if (Date.now() < lockedUntil) return NextResponse.redirect(new URL("/admin?e=locked", req.url), 303);
  const form = await req.formData();
  const pw = String(form.get("password") ?? "");
  if (!checkPassword(pw)) {
    failures++;
    if (failures >= 5) {
      lockedUntil = Date.now() + 5 * 60_000;
      failures = 0;
    }
    return NextResponse.redirect(new URL("/admin?e=1", req.url), 303);
  }
  failures = 0;
  await createSession();
  return NextResponse.redirect(new URL("/admin", req.url), 303);
}
