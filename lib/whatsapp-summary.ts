import type { EnquiryInput } from "./validation";
import { serviceLabel, urgencyLabel } from "./validation";
import { waLink } from "./site";

/** Prefilled WhatsApp message carrying the enquiry, for continuing the conversation. */
export function enquiryWhatsApp(d: Partial<EnquiryInput>, ref?: string) {
  const lines = [
    "Hi Richard, I found Richard Special Projects online and would like assistance with a plumbing issue.",
    "",
    ref ? `Enquiry ref: ${ref}` : null,
    d.name ? `Name: ${d.name}` : null,
    d.suburb ? `Area: ${d.suburb}` : null,
    d.service ? `Service: ${serviceLabel(d.service)}` : null,
    d.urgency ? `Urgency: ${urgencyLabel(d.urgency)}` : null,
    d.description ? `Details: ${d.description}` : null,
  ].filter((l): l is string => l !== null);
  return waLink(lines.join("\n"));
}
