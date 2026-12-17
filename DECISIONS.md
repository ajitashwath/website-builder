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
- Choice: three themes named Calm, Editorial and Bold. Phase 1 builds Calm; Phase 5 adds Editorial and Bold with their own layouts and type. Fonts are DM Sans (body), Fraunces (editorial serif) and Anton (bold display).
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
- Reason: local work needs no keys, and hosted work switches by env only. The Supabase path is not tested yet because no project keys exist. Phase 4 adds the seed script and deploy steps.

## D15. Photo upload

- Options: upload original phone photos, or shrink them first in the browser.
- Choice: the builder shrinks each image to a 1600 px JPEG before upload. The server accepts JPEG, PNG or WebP up to 4 MB, stores the file with a random name, and returns its URL. Local files go to `public/uploads`; Supabase files go to the photos bucket. Up to 8 photos per site, and the gallery still needs at least 2.
- Reason: phone photos are often 4 to 12 MB. Shrinking keeps uploads fast and under server limits without an image library.

## D16. End of the question flow

- Options: stop at the last question, or show a saved summary.
- Choice: the last button saves and opens `/build/[token]/ready`. It lists the saved answers with a link back to review them. The page says the site is not public yet.
- Reason: Phase 2 can be tested end to end before generation exists. Phase 3 connects the finish action to generation and preview.

## D17. Generation boundary and fact ownership

- Options: let the model write full site content, or let it write only short copy around the owner's facts.
- Choice: the model returns only a `SiteSpec` as JSON. Code writes phone, WhatsApp, prices, hours, address, offer body and button links from `BusinessProfile`. The prompt leaves out phone, prices, hours and address. It includes service names, strengths, area, offer title and a contact hint. Generated copy is rejected if it has digits, HTML, links or email addresses. After validation, code keeps only sections that have data, puts them in a fixed order, fills any missing section copy from the template, sets the Calm theme in the generated spec and clears the banner. The generate route then restores the owner's currently chosen theme so regeneration does not reset the look.
- Reason: the model cannot rewrite or invent the facts that matter most. The schema has no fields for reviews, awards or staff claims. Fixed section order and template fill keep the page complete when the model leaves something out.

## D18. Validation, retry and fallback

- Options: trust the model output, show an error to the owner, or validate and fall back to plain copy.
- Choice: every response is parsed as JSON and checked by `siteSpecSchema`. If it fails, the model gets one retry with the validation error. If the retry fails or the API call fails, the app uses the template copy. The owner sees no raw error. The source (`gemini`, `mock` or `template`) is saved in `site.generation`.
- Reason: the owner always gets a usable preview. One retry fixes common JSON mistakes without a long wait. The saved source helps debugging and tests.

## D19. Mock generator and template copy

- Options: require a Gemini key, or run without one.
- Choice: without `GEMINI_API_KEY`, the mock generator returns deterministic template copy for the four business types. The same template is the fallback when Gemini fails. The template uses only profile facts and has no digits in its copy.
- Reason: the app runs and can be tested offline. The mock is not a separate fake path; it uses the same copy that the fallback uses.

## D20. Finish and preview flow

- Options: stop at the answers summary, or generate and show the site.
- Choice: the last question button is Build my site. It saves the answers, calls `POST /api/sites/[token]/generate`, then opens `/build/[token]/preview`. The preview shows the Calm theme with a preview bar and a link to review mode. If a draft has no generation yet, the preview shows a Build my site button. The generate route needs a business name.
- Reason: the owner sees the result right after the questions. The preview is still private, and the answers summary stays available for review.

## D21. Publish and slugs

- Options: let the owner type a slug, use a random id, or build a slug from the business name.
- Choice: publishing needs a business name and a generated site. The slug is built from the name, lowercased with accents removed and non letters replaced by hyphens. The base is capped at 48 characters. If the slug is taken, the app tries `-2`, `-3` and so on, then adds a short random suffix. Publishing again keeps the existing slug. The public page is `/s/[slug]` and published sites appear on the home page.
- Reason: owners get a readable link without extra work. Keeping the slug on republish means shared links and QR codes do not break.

## D22. Share page and QR code

- Options: show the link in a small box, or give the owner a share page with a QR code and WhatsApp.
- Choice: after publishing, `/build/[token]/published` shows the full link, a copy button, a QR code, a download link for the QR PNG and a WhatsApp share button. The full link is built from the request host and protocol headers. The QR code is made on the server with the `qrcode` package as a PNG data URL. The page is set to `noindex` and needs the secret edit token.
- Reason: owners can share the link on a phone or print the QR code. The page works on localhost, tunnels and Vercel without a fixed site URL.

## D23. Deploy and seed

- Options: keep local files in production, or use Supabase and a seed script.
- Choice: deploy on Vercel with Supabase. `scripts/seed.ts` loads `.env.local` with `@next/env`, checks for Supabase variables and upserts the three seed sites. `npm run seed` runs it with `tsx`, added as a dev dependency. Vercel needs the Supabase and Gemini variables. The local JSON store and `public/uploads` stay for development only.
- Reason: Vercel disks are temporary, so sites and photos must live in Supabase. The seed script makes the demo sites available on the deployed link.

## D24. Looks picker and layout themes

- Options: a simple color switch, or separate layouts with a picker.
- Choice: three layouts named Calm, Editorial and Bold. Calm is warm and rounded with one column. Editorial is serif with fine rules and a 12-column desktop grid. Bold is Anton display type with high contrast blocks. The preview toolbar has a Looks button that opens a bottom sheet on mobile and a centered modal on desktop, each showing a small layout thumbnail. Choosing a look PATCHes the theme and refreshes the preview. The owner can switch looks any time without regenerating copy.
- Reason: owners pick a feeling, not a color. Separate layouts make the choice visible. The picker reuses the existing PATCH route, so no new API is needed.

## D25. Tap-to-edit and undo

- Options: a separate edit form, or inline editing on the preview.
- Choice: the preview toolbar has an Edit text toggle. When on, every copy field shows a pencil and opens a bottom sheet on mobile or a centered modal on desktop for that field. Facts such as phone, prices, hours, address, offer title and body, name, area, services and strengths are not editable inline. Saving PATCHes the spec and refreshes the preview. An Undo button restores the previous spec from an in-memory stack and PATCHes it back. Only copy fields and banner text are editable.
- Reason: owners fix a word without leaving the preview. Keeping facts out of inline edit protects the data copied from answers. The undo stack stays in the browser, so it is simple and does not need new storage.
