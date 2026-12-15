# Richard Special Projects — website

A premium plumbing and engineering website for **Richard Special Projects** (Bellair, Durban), built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, Three.js / React Three Fiber, GSAP ScrollTrigger and Lenis.

## Before launch: confirm with the owner

These facts were **not** supplied, so the site does not claim them. Placeholders are marked `Pending` on the About page. The list is in `lib/site.ts` (`OWNER_TO_CONFIRM`):

- Years of experience and company history
- Trade qualifications and PIRB / plumbing registration status
- Gas registration (SAQCC Gas) before advertising gas installation work
- Areas served / service radius (no location landing pages until confirmed)
- Operating hours and after-hours emergency availability
- Guarantees or warranties on workmanship
- Real project photographs (the gallery currently uses clearly labelled Unsplash demonstration images)
- Genuine customer reviews (none are shown)
- Use of malefanedumsane@gmail.com as the enquiry inbox

Business details live in `lib/site.ts`. Real projects go in `lib/projects.ts`; once that list is non-empty, the Projects page shows them, with before/after sliders, instead of the demo gallery.

## Run locally

```bash
npm install
cp .env.example .env.local   # optional: every integration is off until its keys are set
npm run dev                  # http://localhost:3000
npm run typecheck && npm run build
```

## What's on the site

| Route | Contents |
| --- | --- |
| `/` | 3D hero (self-assembling pipe network, flowing water shader, scroll-reactive flow), intro, services index, scroll-pinned pipe assembly, why choose, interactive plumbing explorer, featured work, residential/commercial, emergency CTA, contact |
| `/services`, `/services/[slug]` | 9 service pages, each with an animated blueprint, common problems, approach, enquiry form (service preselected) and a service-specific WhatsApp message. Leak detection has an interactive leak scanner. |
| `/about` | Company, Richard, workmanship approach, values (owner-to-confirm placeholders) |
| `/projects` | Labelled demonstration gallery → real projects when supplied |
| `/contact` | Phone, WhatsApp, email, address, Google Map + directions, enquiry form, emergency option |
| `/admin` | Password-protected enquiry dashboard (status, notes, call/WhatsApp, add to Google Calendar) |

3D is lazy-mounted, paused when off-screen, scaled down on phones and low-power devices, and replaced by a static fallback when WebGL is unavailable. `prefers-reduced-motion` is respected.

## Integrations and their status

Nothing pretends to work. Each integration turns on only when its keys are configured.

| Integration | Status without keys | To switch on |
| --- | --- | --- |
| **WhatsApp click-to-chat** | ✅ Live (`wa.me/27665496867` with prefilled, service-specific messages; floating button on every page) | Nothing needed. The official WhatsApp Business Platform (Cloud API) needs a Meta Business account and a verified number; ask if you want automated replies. |
| **Google Maps** | ✅ Keyless embed + directions links | Optional `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` (Maps Embed API, restricted to your domain) |
| **Enquiry form** | Validates, then tells the visitor plainly that nothing was sent and hands over a prefilled WhatsApp message (HTTP 503 `not_configured`) | Supabase and/or Resend below |
| **Supabase** (storage + admin) | Off | Create a project, run `supabase/migrations/0001_enquiries.sql`, set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`. RLS is enabled and forced; the browser never talks to the database. |
| **Resend** (email) | Off | Verify a sending domain, set `RESEND_API_KEY`, `EMAIL_FROM`, optionally `BUSINESS_EMAIL`. Sends: business notification, customer acknowledgement ("not a confirmed booking"), daily follow-up digest of enquiries still `new` after 24 h. |
| **Admin dashboard** | Shows "not configured" | `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (32+ chars) + Supabase |
| **Follow-up cron** | Off | `CRON_SECRET`; `vercel.json` runs `/api/cron/follow-up` daily at 06:00 UTC |
| **Google Calendar** | ✅ Staff-only "Add to calendar" links in the dashboard (Richard picks the time; no availability is shown publicly, nothing is auto-confirmed) | Full API sync would need a Google Cloud OAuth client; not required for this flow |
| **Google Analytics 4** | Off | `NEXT_PUBLIC_GA_ID`. Tracks page views, phone/WhatsApp/email/CTA clicks, enquiry submissions and service views. No names, numbers or messages are sent. |
| **Search Console** | Ready | `GOOGLE_SITE_VERIFICATION`, then submit `/sitemap.xml` |

## SEO

Per-page metadata, canonical URLs, Open Graph image (`app/opengraph-image.tsx`), `Plumber` LocalBusiness JSON-LD with an offer catalogue, `Service` JSON-LD on each service page, `sitemap.xml` and `robots.txt` (which disallows `/admin` and `/api`).

## Enquiry flow

1. The form is validated in the browser and again on the server (`lib/validation.ts`). SA phone numbers are normalised to +27, and there's a honeypot field.
2. Rate limit: 5 valid submissions per IP per 10 minutes, counted per server instance.
3. The enquiry is stored in Supabase (when configured) with a reference such as `RSP-261215-A1B2`.
4. Richard is emailed, and the customer gets an acknowledgement (when Resend is configured).
5. The visitor sees their reference number and a "continue on WhatsApp" button. The wording never says a job is booked.
6. If it could neither be stored nor emailed, the visitor is told, and the WhatsApp handoff is offered.

## Deploy (Vercel)

Import the repo in Vercel (framework: Next.js), add the environment variables from `.env.example`, deploy, then connect the domain.
