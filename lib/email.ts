// Transactional email via the Resend REST API (https://resend.com/docs/api-reference/emails/send-email).
// Nothing is reported as sent unless Resend accepts the request.
import { SITE, waLink, TEL_LINK } from "./site";
import type { EnquiryInput } from "./validation";
import { serviceLabel, urgencyLabel } from "./validation";

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function send(payload: { to: string[]; subject: string; html: string; text: string; reply_to?: string }) {
  if (!emailConfigured()) return { ok: false as const, reason: "not_configured" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, ...payload }),
    });
    if (!res.ok) return { ok: false as const, reason: `resend_${res.status}` };
    const j = (await res.json()) as { id?: string };
    return { ok: true as const, id: j.id };
  } catch {
    return { ok: false as const, reason: "network" };
  }
}

function shell(title: string, inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#0b0d11;font-family:Helvetica,Arial,sans-serif;color:#c6ced8">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0b0d11;padding:32px 12px"><tr><td align="center">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#13161c;border:1px solid #232832">
  <tr><td style="padding:28px 32px;border-bottom:1px solid #232832">
    <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#3ee6ff">Richard Special Projects</div>
    <div style="font-size:22px;color:#ffffff;margin-top:8px">${esc(title)}</div>
  </td></tr>
  <tr><td style="padding:28px 32px;font-size:15px;line-height:1.6">${inner}</td></tr>
  <tr><td style="padding:20px 32px;border-top:1px solid #232832;font-size:12px;color:#7d8796">
    ${esc(SITE.address.street)}, ${esc(SITE.address.suburb)}, ${esc(SITE.address.city)} · ${esc(SITE.phoneDisplay)}
  </td></tr></table></td></tr></table></body></html>`;
}

function rows(d: EnquiryInput, ref: string) {
  const r: [string, string][] = [
    ["Reference", ref],
    ["Name", d.name],
    ["Phone", d.phone],
    ["Email", d.email || "-"],
    ["Area", d.suburb],
    ["Service", serviceLabel(d.service)],
    ["Urgency", urgencyLabel(d.urgency)],
    ["Preferred contact", d.contactMethod],
  ];
  return r;
}

export async function sendBusinessNotification(d: EnquiryInput, ref: string) {
  const to = process.env.BUSINESS_EMAIL ?? SITE.email;
  const urgent = d.urgency === "emergency" || d.urgency === "urgent";
  const table = rows(d, ref)
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#7d8796;width:150px">${esc(k)}</td><td style="padding:6px 0;color:#fff">${esc(v)}</td></tr>`)
    .join("");
  const customerWa = `https://wa.me/${d.phone.replace(/\D/g, "")}`;
  const html = shell(`${urgent ? "⚠ URGENT · " : ""}New enquiry ${ref}`, `
    <table cellpadding="0" cellspacing="0" width="100%">${table}</table>
    <div style="margin-top:18px;padding:16px;background:#0b0d11;border-left:2px solid #3ee6ff;white-space:pre-wrap;color:#e6ebf1">${esc(d.description)}</div>
    <p style="margin-top:22px">
      <a href="tel:${esc(d.phone)}" style="color:#0b0d11;background:#e6ebf1;padding:10px 16px;text-decoration:none;display:inline-block;margin-right:8px">Call customer</a>
      <a href="${customerWa}" style="color:#8ff0bd;border:1px solid #1f6b45;padding:10px 16px;text-decoration:none;display:inline-block">WhatsApp customer</a>
    </p>
    <p style="font-size:12px;color:#7d8796">The customer was told this is an enquiry, not a confirmed booking. Please confirm with them directly.</p>`);
  const text = rows(d, ref).map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${d.description}`;
  return send({ to: [to], subject: `${urgent ? "[URGENT] " : ""}New plumbing enquiry ${ref}: ${serviceLabel(d.service)}, ${d.suburb}`, html, text, reply_to: d.email || undefined });
}

export async function sendCustomerAcknowledgement(d: EnquiryInput, ref: string) {
  if (!d.email) return { ok: false as const, reason: "no_email" };
  const html = shell("We've received your enquiry", `
    <p>Hi ${esc(d.name.split(" ")[0])},</p>
    <p>Thanks for contacting Richard Special Projects about <strong style="color:#fff">${esc(serviceLabel(d.service))}</strong> in ${esc(d.suburb)}.
    Your enquiry reference is <strong style="color:#3ee6ff">${esc(ref)}</strong>.</p>
    <p>Richard will be in touch by ${esc(d.contactMethod)} to discuss the job. <strong style="color:#fff">Please note this is not yet a confirmed booking or appointment.</strong> It will be confirmed directly with you.</p>
    ${d.urgency === "emergency" ? `<p style="padding:14px;border:1px solid #ff5a4f;color:#ffd6d3">If water is actively leaking, close your main stopcock if it is safe to do so, and call <a href="${TEL_LINK}" style="color:#fff">${esc(SITE.phoneDisplay)}</a>.</p>` : ""}
    <p><a href="${waLink(`Hi Richard, following up on my enquiry ${ref}.`)}" style="color:#8ff0bd">Continue on WhatsApp →</a></p>`);
  const text = `Hi ${d.name},\n\nThanks for contacting Richard Special Projects. Your enquiry reference is ${ref}.\nRichard will be in touch to discuss the job. This is not yet a confirmed booking.\n\nPhone: ${SITE.phoneDisplay}`;
  return send({ to: [d.email], subject: `Enquiry received (${ref}): Richard Special Projects`, html, text, reply_to: process.env.BUSINESS_EMAIL ?? SITE.email });
}

export async function sendFollowUpDigest(items: { reference: string; name: string; suburb: string; service: string; urgency: string; created_at: string }[]) {
  const to = process.env.BUSINESS_EMAIL ?? SITE.email;
  const list = items
    .map((i) => `<li style="margin-bottom:8px"><strong style="color:#fff">${esc(i.reference)}</strong> · ${esc(serviceLabel(i.service))} · ${esc(i.suburb)} · ${esc(urgencyLabel(i.urgency))}<br><span style="color:#7d8796;font-size:12px">${esc(new Date(i.created_at).toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" }))}</span></li>`)
    .join("");
  const html = shell(`${items.length} enquir${items.length === 1 ? "y" : "ies"} awaiting follow-up`, `<p>These enquiries are still marked <strong>new</strong> after 24 hours:</p><ul>${list}</ul><p><a href="${SITE.url}/admin" style="color:#3ee6ff">Open the enquiry dashboard →</a></p>`);
  return send({ to: [to], subject: `Follow-up reminder: ${items.length} enquiry(ies) not yet contacted`, html, text: items.map((i) => `${i.reference} ${i.name} ${i.suburb}`).join("\n") });
}
