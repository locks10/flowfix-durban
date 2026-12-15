"use client";

import { useState } from "react";
import type { EnquiryRow, EnquiryStatus } from "@/lib/supabase";

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: "border-cyan/60 text-cyan",
  contacted: "border-electric/60 text-[#8fb4ff]",
  quoted: "border-[#a78bfa]/60 text-[#c4b5fd]",
  scheduled: "border-[#ffb020]/60 text-[#ffcf70]",
  completed: "border-[#33d17a]/60 text-[#8ff0bd]",
  closed: "border-line text-steel",
};

/** Google Calendar "create event" link: staff choose the time; nothing is auto-confirmed. */
function calendarLink(e: EnquiryRow, serviceTitle: string) {
  const text = `Plumbing: ${serviceTitle} · ${e.suburb} (${e.reference})`;
  const details = `Customer: ${e.name}\nPhone: ${e.phone}\n${e.email ? `Email: ${e.email}\n` : ""}\n${e.description}\n\nConfirm the appointment with the customer before attending.`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(text)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(e.suburb)}`;
}

export function EnquiryRowEditor({ e, serviceTitle, urgencyTitle, statuses }: { e: EnquiryRow; serviceTitle: string; urgencyTitle: string; statuses: EnquiryStatus[] }) {
  const [status, setStatus] = useState<EnquiryStatus>(e.status);
  const [notes, setNotes] = useState(e.internal_notes ?? "");
  const [saving, setSaving] = useState<"" | "saving" | "saved" | "error">("");
  const [open, setOpen] = useState(e.status === "new");

  async function save(patch: { status?: EnquiryStatus; internal_notes?: string }) {
    setSaving("saving");
    const res = await fetch("/api/admin/enquiries", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: e.id, ...patch }) });
    setSaving(res.ok ? "saved" : "error");
    setTimeout(() => setSaving(""), 1800);
  }

  const ageH = (Date.now() - new Date(e.created_at).getTime()) / 3600_000;
  const overdue = status === "new" && ageH > 24;
  const wa = `https://wa.me/${e.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${e.name.split(" ")[0]}, this is Richard from Richard Special Projects about your enquiry ${e.reference}.`)}`;

  return (
    <li className={`border ${overdue ? "border-danger/50" : "border-line"} bg-charcoal`}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="grid w-full grid-cols-[1fr_auto] items-center gap-4 p-5 text-left sm:grid-cols-[9rem_1fr_10rem_8rem]">
        <span className="font-mono text-xs text-steel">{e.reference}</span>
        <span className="min-w-0">
          <span className="block truncate text-silver">{e.name} · {e.suburb}</span>
          <span className="block truncate text-sm text-steel">{serviceTitle}</span>
        </span>
        <span className={`hidden font-mono text-[10px] tracking-[0.14em] uppercase sm:block ${e.urgency === "emergency" ? "text-danger" : "text-titanium/70"}`}>{e.urgency}</span>
        <span className={`justify-self-end border px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase ${STATUS_STYLE[status]}`}>{status}</span>
      </button>
      {open && (
        <div className="grid gap-6 border-t border-line p-5 lg:grid-cols-2">
          <div className="space-y-2 text-sm">
            <p><span className="text-steel">Received: </span>{new Date(e.created_at).toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" })}{overdue && <span className="ml-2 text-danger">· over 24h, follow up</span>}</p>
            <p><span className="text-steel">Phone: </span><a className="text-silver underline" href={`tel:${e.phone}`}>{e.phone}</a></p>
            {e.email && <p><span className="text-steel">Email: </span><a className="text-silver underline" href={`mailto:${e.email}`}>{e.email}</a></p>}
            <p><span className="text-steel">Prefers: </span>{e.contact_method}</p>
            <p><span className="text-steel">Urgency: </span>{urgencyTitle}</p>
            <p className="mt-3 border-l-2 border-cyan/60 pl-3 whitespace-pre-wrap text-titanium">{e.description}</p>
            <div className="flex flex-wrap gap-2 pt-3">
              <a href={`tel:${e.phone}`} className="btn btn-primary !h-10 !px-4">Call</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa !h-10 !px-4">WhatsApp</a>
              <a href={calendarLink(e, serviceTitle)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !h-10 !px-4">Add to Google Calendar</a>
            </div>
          </div>
          <div className="space-y-4">
            <label className="block">
              <span className="eyebrow mb-2 block">Status</span>
              <select
                className="field"
                value={status}
                onChange={(ev) => {
                  const s = ev.target.value as EnquiryStatus;
                  setStatus(s);
                  save({ status: s });
                }}
              >
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="eyebrow mb-2 block">Internal notes</span>
              <textarea className="field min-h-28" value={notes} onChange={(ev) => setNotes(ev.target.value)} onBlur={() => notes !== (e.internal_notes ?? "") && save({ internal_notes: notes })} />
            </label>
            <p className="h-4 text-xs text-steel">{saving === "saving" ? "Saving…" : saving === "saved" ? "Saved" : saving === "error" ? "Could not save" : ""}</p>
          </div>
        </div>
      )}
    </li>
  );
}
