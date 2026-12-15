// Server-only Supabase access. The service role key must never reach the browser:
// this module is imported only from route handlers and server components.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function supabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabase() {
  if (!supabaseConfigured()) return null;
  if (!client) {
    client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export type EnquiryStatus = "new" | "contacted" | "quoted" | "scheduled" | "completed" | "closed";
export const STATUSES: EnquiryStatus[] = ["new", "contacted", "quoted", "scheduled", "completed", "closed"];

export type EnquiryRow = {
  id: string;
  reference: string;
  created_at: string;
  updated_at: string;
  name: string;
  phone: string;
  email: string | null;
  suburb: string;
  service: string;
  urgency: string;
  description: string;
  contact_method: string;
  status: EnquiryStatus;
  internal_notes: string | null;
  follow_up_sent_at: string | null;
};
