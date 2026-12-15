"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SERVICE_OPTIONS, URGENCY_OPTIONS, CONTACT_METHOD_OPTIONS, SITE, TEL_LINK, waLink } from "@/lib/site";
import { track } from "@/lib/analytics";
import type { FieldErrors } from "@/lib/validation";
import { WaIcon } from "./WhatsAppFloat";

type Result =
  | { kind: "ok"; reference: string; whatsappUrl: string; emailed: { business: boolean; customer: boolean }; stored: boolean; hadEmail: boolean }
  | { kind: "unavailable"; whatsappUrl: string }
  | { kind: "error"; message: string };

const init = { name: "", phone: "", email: "", suburb: "", service: "", urgency: "", description: "", contactMethod: "whatsapp", consent: false, company: "" };

export function EnquiryForm({ defaultService, compact = false }: { defaultService?: string; compact?: boolean }) {
  const params = useSearchParams();
  const [v, setV] = useState({ ...init, service: defaultService ?? "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const s = params.get("service");
    const u = params.get("urgency");
    setV((p) => ({ ...p, service: s ?? p.service, urgency: u ?? p.urgency }));
  }, [params]);

  const set = (k: keyof typeof init) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const val = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setV((p) => ({ ...p, [k]: val }));
    if (errors[k as keyof FieldErrors]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const j = await res.json();
      if (j.ok) {
        setResult({ kind: "ok", reference: j.reference, whatsappUrl: j.whatsappUrl, emailed: j.emailed, stored: j.stored, hadEmail: !!v.email });
        track("generate_lead", { service: v.service, urgency: v.urgency, method: v.contactMethod });
      } else if (j.error === "validation") {
        setErrors(j.fields ?? {});
        const first = Object.keys(j.fields ?? {})[0];
        document.getElementById(`f-${first}`)?.focus();
      } else if (j.error === "not_configured" || j.error === "delivery_failed") {
        setResult({ kind: "unavailable", whatsappUrl: j.whatsappUrl });
        track("enquiry_fallback_whatsapp", { reason: j.error });
      } else if (j.error === "rate_limited") {
        setResult({ kind: "error", message: "Too many attempts. Please wait a few minutes, or call / WhatsApp us directly." });
      } else {
        setResult({ kind: "error", message: "Something went wrong sending your enquiry." });
      }
    } catch {
      setResult({ kind: "error", message: "We couldn't reach the server. Check your connection, or contact us directly." });
    } finally {
      setBusy(false);
    }
  }

  if (result?.kind === "ok") {
    return (
      <div className="brackets panel relative p-8 sm:p-10" role="status" aria-live="polite">
        <p className="eyebrow text-cyan">Enquiry received · {result.reference}</p>
        <h3 className="display mt-4 text-4xl">Thank you, {v.name.split(" ")[0]}.</h3>
        <p className="mt-5 max-w-lg leading-relaxed text-titanium/80">
          Your enquiry has reached Richard Special Projects. Richard will contact you by <strong className="text-white">{v.contactMethod}</strong> to discuss the
          job. <strong className="text-white">This is not yet a confirmed booking or appointment.</strong> That will be confirmed with you directly.
        </p>
        {result.hadEmail && (
          <p className="mt-3 text-sm text-steel">
            {result.emailed.customer ? `A confirmation email has been sent to ${v.email}.` : "We weren't able to send you a confirmation email, but your enquiry was received."}
          </p>
        )}
        {v.urgency === "emergency" && (
          <p className="mt-5 border border-danger/50 bg-danger/10 p-4 text-sm text-[#ffd6d3]">
            Emergency? If water is running, close the main stopcock if it&apos;s safe to do so, and call{" "}
            <a className="underline" href={TEL_LINK}>{SITE.phoneDisplay}</a> now.
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-wa" data-cta="form_success">
            <WaIcon className="h-4 w-4" /> Continue on WhatsApp
          </a>
          <a href={TEL_LINK} className="btn btn-ghost">Call {SITE.phoneDisplay}</a>
        </div>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) =>
    errors[k] ? (
      <p id={`e-${k}`} className="mt-1.5 text-xs text-danger">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof FieldErrors) => ({ id: `f-${k}`, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `e-${k}` : undefined });
  const label = "mb-2 block font-mono text-[10px] tracking-[0.2em] text-steel uppercase";

  return (
    <form onSubmit={submit} noValidate className={`brackets panel relative p-6 sm:p-9 ${compact ? "" : ""}`} aria-label="Plumbing enquiry form">
      <div className="mb-8 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-cyan">Request a quote</p>
          <h3 className="display mt-3 text-3xl sm:text-4xl">Tell us about the job.</h3>
        </div>
        <span className="hidden font-mono text-[10px] text-steel sm:block">FORM / RSP-Q</span>
      </div>

      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company <input tabIndex={-1} autoComplete="off" value={v.company} onChange={set("company")} />
        </label>
      </div>

      <fieldset className="mb-7">
        <legend className={label}>How urgent is it?</legend>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {URGENCY_OPTIONS.map((u) => (
            <div key={u.value}>
              <input type="radio" name="urgency" id={`u-${u.value}`} value={u.value} checked={v.urgency === u.value} onChange={set("urgency")} className="chip-input peer sr-only" />
              <label
                htmlFor={`u-${u.value}`}
                className={`flex h-full cursor-pointer flex-col gap-1 border px-3 py-3 text-left transition-colors ${errors.urgency ? "border-danger/60" : "border-line"} ${
                  u.value === "emergency" ? "hover:border-danger" : "hover:border-titanium/40"
                }`}
              >
                <span className={`font-mono text-[10px] tracking-[0.18em] uppercase ${u.value === "emergency" ? "text-danger" : "text-silver"}`}>{u.label.split(":")[0]}</span>
                <span className="text-xs text-steel">{u.label.split(":")[1]?.trim()}</span>
              </label>
            </div>
          ))}
        </div>
        {errors.urgency && <p id="f-urgency" tabIndex={-1} className="mt-1.5 text-xs text-danger">{errors.urgency}</p>}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="f-name" className={label}>Full name *</label>
          <input {...aria("name")} className="field" autoComplete="name" value={v.name} onChange={set("name")} placeholder="Your name" />
          {err("name")}
        </div>
        <div>
          <label htmlFor="f-phone" className={label}>Phone number *</label>
          <input {...aria("phone")} className="field" type="tel" inputMode="tel" autoComplete="tel" value={v.phone} onChange={set("phone")} placeholder="082 123 4567" />
          {err("phone")}
        </div>
        <div>
          <label htmlFor="f-email" className={label}>Email {v.contactMethod === "email" ? "*" : "(optional)"}</label>
          <input {...aria("email")} className="field" type="email" autoComplete="email" value={v.email} onChange={set("email")} placeholder="you@example.com" />
          {err("email")}
        </div>
        <div>
          <label htmlFor="f-suburb" className={label}>Location / suburb *</label>
          <input {...aria("suburb")} className="field" autoComplete="address-level2" value={v.suburb} onChange={set("suburb")} placeholder="e.g. Bellair, Durban" />
          {err("suburb")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-service" className={label}>Type of plumbing service *</label>
          <select {...aria("service")} className="field" value={v.service} onChange={set("service")}>
            <option value="">Select a service…</option>
            {SERVICE_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
            <option value="other">Other / not sure</option>
          </select>
          {err("service")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-description" className={label}>Describe the problem *</label>
          <textarea {...aria("description")} className="field min-h-32 resize-y" value={v.description} onChange={set("description")} placeholder="What's happening, where, and since when? e.g. Water leaking from the ceiling below the geyser since this morning." />
          {err("description")}
        </div>
      </div>

      <fieldset className="mt-7">
        <legend className={label}>Preferred contact method *</legend>
        <div className="flex flex-wrap gap-2">
          {CONTACT_METHOD_OPTIONS.map((m) => (
            <div key={m.value}>
              <input type="radio" name="contactMethod" id={`m-${m.value}`} value={m.value} checked={v.contactMethod === m.value} onChange={set("contactMethod")} className="chip-input sr-only" />
              <label htmlFor={`m-${m.value}`} className="block cursor-pointer border border-line px-4 py-2.5 text-sm text-titanium/80 transition-colors hover:border-titanium/40">
                {m.label}
              </label>
            </div>
          ))}
        </div>
        {err("contactMethod")}
      </fieldset>

      <div className="mt-7">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-titanium/75">
          <input type="checkbox" {...aria("consent")} checked={v.consent} onChange={set("consent")} className="mt-1 h-4 w-4 accent-[#3ee6ff]" />
          <span>I agree that Richard Special Projects may use these details to respond to my enquiry. They won&apos;t be shared or used for marketing.</span>
        </label>
        {err("consent")}
      </div>

      {result?.kind === "unavailable" && (
        <div className="mt-7 border border-cyan/40 bg-cyan/5 p-5" role="alert">
          <p className="text-sm text-silver">
            Our online form couldn&apos;t deliver your enquiry right now. Nothing has been sent. Please send it via WhatsApp instead: we&apos;ve prefilled your details.
          </p>
          <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-4" data-cta="form_fallback">
            <WaIcon className="h-4 w-4" /> Send via WhatsApp
          </a>
        </div>
      )}
      {result?.kind === "error" && (
        <p className="mt-7 border border-danger/50 bg-danger/10 p-4 text-sm text-[#ffd6d3]" role="alert">
          {result.message} Call <a href={TEL_LINK} className="underline">{SITE.phoneDisplay}</a> or{" "}
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp us</a>.
        </p>
      )}

      <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={busy} className="btn btn-primary justify-center disabled:opacity-60" data-cta="form_submit">
          {busy ? "Sending…" : "Send enquiry"} <span className="arrow">→</span>
        </button>
        <p className="text-xs text-steel">Submitting sends an enquiry, not a confirmed booking.</p>
      </div>
    </form>
  );
}
