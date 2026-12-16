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

## D11. Eight fixed questions

- Options: one long form, or one topic per screen from a fixed list per type.
- Choice: 8 ordered questions for every type, with chips and toggles. Name and main action are required. The rest can be skipped. Skip keeps what is already typed and moves on. Services use type chips plus a custom field and an optional price per service. Hours use day toggles and one open and close time for the picked days. Strengths allow up to 3.
- Reason: owners never face a blank page or a prompt box. One topic per screen fits a 360 px phone and keeps each step short.

## D12. Optional area and address

- Options: require area, or allow it to be empty.
- Choice: `name` and `area` can be empty in a draft. Published sites still need a name. Empty area and address are hidden in the theme. Visit without an address falls back to Call or WhatsApp.
- Reason: owners can skip awkward questions without breaking the draft. No location is invented.

## D13. Save model

- Options: save only at the end, store progress in the browser only, or save each step to the server.
- Choice: each draft has a random 24-byte edit token and `draft.step`. Next, Back and Skip send a PATCH with the profile and step. Photo adds and removals save at once. The local store uses a small write queue so two saves do not overwrite each other. The edit token is the only key. Builder pages are set to noindex.
- Reason: the owner can close the browser and resume at the saved step. No login is required. Per-step saves match the brief.

## D14. Storage adapters and Supabase

- Options: Supabase only, local only, or a switch behind `SiteStore`.
- Choice: `getStore()` returns the Supabase adapter when `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set. Otherwise it returns the local JSON adapter. The Supabase table is `sites` with lookup columns and the full validated site in `data` jsonb. Photos go to the public `photos` bucket. RLS is on and no public policies are added because only the server uses the service role key. `supabase/schema.sql` creates the table and bucket.
- Reason: local work needs no keys, and hosted work switches by env only. The Supabase path is not tested yet because no project keys exist. Seeding Supabase and deploy happen in Phase 4.

## D15. Photo upload

- Options: upload original phone photos, or shrink them first in the browser.
- Choice: the builder shrinks each image to a 1600 px JPEG before upload. The server accepts JPEG, PNG or WebP up to 4 MB, stores the file with a random name, and returns its URL. Local files go to `public/uploads`; Supabase files go to the photos bucket. Up to 8 photos per site, and the gallery still needs at least 2.
- Reason: phone photos are often 4 to 12 MB. Shrinking keeps uploads fast and under server limits without an image library.

## D16. End of the question flow

- Options: stop at the last question, or show a saved summary.
- Choice: the last button saves and opens `/build/[token]/ready`. It lists the saved answers with a link back to review them. The page says the site is not public yet.
- Reason: Phase 2 can be tested end to end before generation exists. Phase 3 connects the finish action to generation and looks.
