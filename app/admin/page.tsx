import { adminConfigured, isAdmin } from "@/lib/auth";
import { getSupabase, supabaseConfigured, STATUSES, type EnquiryRow, type EnquiryStatus } from "@/lib/supabase";
import { emailConfigured } from "@/lib/email";
import { serviceLabel, urgencyLabel } from "@/lib/validation";
import { Logo } from "@/components/Logo";
import { EnquiryRowEditor } from "./EnquiryRowEditor";
import Link from "next/link";

export const dynamic = "force-dynamic";

function Status({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase">
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-[#33d17a]" : "bg-[#ffb020]"}`} />
      <span className={ok ? "text-titanium" : "text-[#ffcf70]"}>{label}: {ok ? "connected" : "not configured"}</span>
    </span>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ e?: string; status?: string }> }) {
  const sp = await searchParams;
  const header = (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/"><Logo /></Link>
        <span className="eyebrow">Enquiry dashboard</span>
      </div>
    </header>
  );

  if (!adminConfigured()) {
    return (
      <>
        {header}
        <main className="mx-auto max-w-2xl px-5 py-20">
          <h1 className="display text-4xl">Dashboard not configured</h1>
          <p className="mt-5 text-titanium/75">
            Set <code className="text-cyan">ADMIN_PASSWORD</code> and <code className="text-cyan">ADMIN_SESSION_SECRET</code> (32+ random characters) in the
            deployment environment, plus <code className="text-cyan">SUPABASE_URL</code> and <code className="text-cyan">SUPABASE_SERVICE_ROLE_KEY</code> to store enquiries. See the README.
          </p>
        </main>
      </>
    );
  }

  if (!(await isAdmin())) {
    return (
      <>
        {header}
        <main className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-5">
          <form action="/api/admin/login" method="post" className="brackets panel w-full p-8">
            <p className="eyebrow text-cyan">Staff access</p>
            <h1 className="display mt-3 text-3xl">Sign in</h1>
            <label className="mt-8 block">
              <span className="eyebrow mb-2 block">Password</span>
              <input type="password" name="password" required autoComplete="current-password" className="field" />
            </label>
            {sp.e && (
              <p className="mt-3 text-sm text-danger">
                {sp.e === "locked" ? "Too many attempts. Try again in 5 minutes." : sp.e === "config" ? "Dashboard not configured." : "Incorrect password."}
              </p>
            )}
            <button className="btn btn-primary mt-6 w-full justify-center">Sign in</button>
          </form>
        </main>
      </>
    );
  }

  const sb = getSupabase();
  let rows: EnquiryRow[] = [];
  let error: string | null = null;
  const filter = STATUSES.includes(sp.status as EnquiryStatus) ? (sp.status as EnquiryStatus) : null;
  if (sb) {
    let q = sb.from("enquiries").select("*").order("created_at", { ascending: false }).limit(200);
    if (filter) q = q.eq("status", filter);
    const r = await q;
    if (r.error) error = r.error.message;
    else rows = r.data as EnquiryRow[];
  }

  const counts = STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length] as const);

  return (
    <>
      {header}
      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-5">
            <Status ok={supabaseConfigured()} label="Database" />
            <Status ok={emailConfigured()} label="Email" />
          </div>
          <form action="/api/admin/logout" method="post">
            <button className="font-mono text-[10px] tracking-[0.2em] text-steel uppercase hover:text-silver">Sign out</button>
          </form>
        </div>

        <h1 className="display mt-10 text-5xl">Enquiries</h1>
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Filter by status">
          <Link href="/admin" className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase ${!filter ? "border-cyan text-cyan" : "border-line text-steel"}`}>All ({rows.length})</Link>
          {counts.map(([s, n]) => (
            <Link key={s} href={`/admin?status=${s}`} className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase ${filter === s ? "border-cyan text-cyan" : "border-line text-steel"}`}>
              {s}{!filter ? ` (${n})` : ""}
            </Link>
          ))}
        </nav>

        {!sb && <p className="mt-10 text-titanium/70">Connect Supabase to store and manage enquiries here. Until then, enquiries arrive by email only (if Resend is configured).</p>}
        {error && <p className="mt-10 text-danger">Could not load enquiries: {error}</p>}
        {sb && !error && rows.length === 0 && <p className="mt-10 text-titanium/70">No enquiries yet.</p>}

        <ul className="mt-8 space-y-3">
          {rows.map((e) => (
            <EnquiryRowEditor key={e.id} e={e} serviceTitle={serviceLabel(e.service)} urgencyTitle={urgencyLabel(e.urgency)} statuses={STATUSES} />
          ))}
        </ul>
      </main>
    </>
  );
}
