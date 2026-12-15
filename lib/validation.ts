import { SERVICES, URGENCY_OPTIONS, CONTACT_METHOD_OPTIONS } from "./site";

export type EnquiryInput = {
  name: string;
  phone: string;
  email: string;
  suburb: string;
  service: string;
  urgency: string;
  description: string;
  contactMethod: string;
  consent: boolean;
};

export type FieldErrors = Partial<Record<keyof EnquiryInput, string>>;

const SERVICE_VALUES = new Set([...SERVICES.map((s) => s.slug), "other"]);
const URGENCY_VALUES = new Set<string>(URGENCY_OPTIONS.map((u) => u.value));
const METHOD_VALUES = new Set<string>(CONTACT_METHOD_OPTIONS.map((m) => m.value));

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

/** South African numbers: 0XX XXX XXXX or +27 XX XXX XXXX. */
export function normalisePhone(raw: string) {
  const digits = raw.replace(/[^\d+]/g, "");
  if (/^\+27\d{9}$/.test(digits)) return digits;
  if (/^27\d{9}$/.test(digits)) return `+${digits}`;
  if (/^0\d{9}$/.test(digits)) return `+27${digits.slice(1)}`;
  if (/^\+\d{8,15}$/.test(digits)) return digits; // international
  return null;
}

export function validateEnquiry(body: Record<string, unknown>): { data?: EnquiryInput; errors?: FieldErrors } {
  const data: EnquiryInput = {
    name: clean(body.name, 120),
    phone: clean(body.phone, 30),
    email: clean(body.email, 160).toLowerCase(),
    suburb: clean(body.suburb, 120),
    service: clean(body.service, 60),
    urgency: clean(body.urgency, 20),
    description: clean(body.description, 3000),
    contactMethod: clean(body.contactMethod, 20),
    consent: body.consent === true || body.consent === "on" || body.consent === "true",
  };
  const errors: FieldErrors = {};
  if (data.name.length < 2) errors.name = "Please enter your full name.";
  const phone = normalisePhone(data.phone);
  if (!phone) errors.phone = "Please enter a valid phone number, e.g. 082 123 4567.";
  else data.phone = phone;
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "That email address doesn't look right.";
  if (data.contactMethod === "email" && !data.email) errors.email = "Add an email address if you'd like a reply by email.";
  if (data.suburb.length < 2) errors.suburb = "Which suburb or area is the job in?";
  if (!SERVICE_VALUES.has(data.service)) errors.service = "Choose the type of plumbing service.";
  if (!URGENCY_VALUES.has(data.urgency)) errors.urgency = "How urgent is it?";
  if (data.description.length < 10) errors.description = "Please describe the problem in a sentence or two.";
  if (!METHOD_VALUES.has(data.contactMethod)) errors.contactMethod = "How should we contact you?";
  if (!data.consent) errors.consent = "Please confirm we may use these details to respond to your enquiry.";
  return Object.keys(errors).length ? { errors } : { data };
}

export function serviceLabel(slug: string) {
  return SERVICES.find((s) => s.slug === slug)?.title ?? (slug === "other" ? "Other / not sure" : slug);
}
export function urgencyLabel(v: string) {
  return URGENCY_OPTIONS.find((u) => u.value === v)?.label ?? v;
}
