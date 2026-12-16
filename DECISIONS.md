# Decisions

## D1. Stack

- Options: Next.js App Router, Vite with a separate API, plain React with server routes.
- Choice: Next.js 16 App Router, TypeScript strict, Tailwind CSS 4 and Zod 4. Supabase and Gemini are added at their phases.
- Reason: Server components keep secrets and storage on the server. One deploy target fits the deadline. The stack matches the brief.

## D2. Split between AI copy and owner facts

- Options: let the LLM write the full site content, or let it write only short copy and keep every fact in code.
- Choice: the LLM returns a `SiteSpec` as JSON and is checked by Zod. Code writes phone, WhatsApp, prices, hours, address, offer body and CTA links from `BusinessProfile`.
- Reason: facts cannot be rewritten by the model. The schema has no fields for reviews, awards or staff claims. Missing profile data hides its section in `getRenderableSections`. A gallery needs at least two photos so the hero photo is not repeated.

## D3. Theme system

- Options: color skins on one layout, or separate layout and type systems.
- Choice: three themes named Calm, Editorial and Bold. Phase 1 builds Calm. Fonts are DM Sans (body), Fraunces (editorial serif) and Anton (bold display).
- Reason: owners pick a feeling, not a color. Themes must differ in layout and type to make that choice real.

## D4. Storage

- Options: Supabase only, or an interface with a local fallback.
- Choice: `SiteStore` interface with a local JSON adapter at `.data/sites.json`. Supabase adapter arrives in Phase 2. Seed sites are returned when the local file does not exist.
- Reason: the app runs and builds without keys. The local adapter is for development only because Vercel disks are temporary.

## D5. Dynamic rendering

- Options: keep the scaffold's Cache Components setting, or render pages per request.
- Choice: remove `cacheComponents` and `partialPrefetching`; use `dynamic = "force-dynamic"` on the home page and published site page.
- Reason: status banners, prices and hours change from the dashboard and must appear at once. Per-request reads are simple and correct for this demo.

## D6. Contact actions

- Options: store a CTA label in the generated copy, or build actions in code from the profile.
- Choice: code builds call, WhatsApp and map links. If Visit is chosen without an address, the main action becomes "Call for address" or "WhatsApp for address". A fixed bottom action bar shows on mobile, with a second quick action when another contact method exists.
- Reason: the CTA always matches the owner's facts. Visitors get one clear tap target at 360 px.

## D7. Closed today

- Options: a manual boolean, a timezone setting, or an end time.
- Choice: the dashboard will save a closed-until time at the owner's next local midnight. Expired closed banners are hidden by `getActiveBanner`.
- Reason: the banner clears without the owner needing to remember. No timezone setting is needed.

## D8. Seed content

- Options: random placeholder text, or complete demo businesses.
- Choice: three complete seed sites for a salon, a repair shop and a tutor. Fixed demo edit tokens are used for seed sites only. Real owner sites will use random tokens.
- Reason: judges can open the dashboard for each seed later. The bike shop has no offer and only one photo, so its offer and gallery sections are absent. This shows the hiding rule in the seed data.

## D9. Seed photos

- Options: use remote stock URLs, or keep local files.
- Choice: local files in `public/seeds/`. Salon and workshop photos were generated for this demo. Two study photos came from Unsplash (photo-1503676260728-1c00da094a0b and photo-1497633762265-9d179a990aa6). A fourth generated photo with a visible bike brand was dropped.
- Reason: local files load without remote image settings and keep the demo fast. Seed photos show places and objects, not staff.

## D10. QR code

- Options: hand-rolled QR encoder, remote QR image service, or the `qrcode` package.
- Choice: add the small `qrcode` package in Phase 4. Approved in Phase 0.
- Reason: it works offline, needs no network call, and is not a major dependency.
