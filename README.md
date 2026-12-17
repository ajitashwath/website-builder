# Shyft

A guided website builder for owners of small local service businesses. Owners answer simple questions instead of writing AI prompts.

Phase 7 applies the supplied editorial design system to Shyft's home page, builder and owner dashboard. The reference is in `DESIGN.md`, the source tokens are in `design.tokens.json`, and the Tailwind implementation is in `src/app/design.css`. Spacing utilities use a `design-` prefix to coexist with the existing Tailwind scale.

Phase 6 adds an owner dashboard for updating a published site. Open **Owner dashboard** on the share page and bookmark the private link. Each form saves directly to the live site. Owners can update service prices and weekly hours, add or remove an offer, and display a notice or a closure until their next local midnight.

## Run locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000. Tap a business type and answer the questions. No keys are needed: drafts go to `.data/sites.json`, photos go to `public/uploads`, and generation uses the mock template copy.

Checks:

```bash
npm run lint
npm test
npm run typecheck
npm run build
```

## Routes

- `/`: type picker and demo sites.
- `/build/[token]`: the 8-step question flow. The token is the secret edit key.
- `/build/[token]/preview`: generated site preview with a preview bar.
- `/build/[token]/published`: live link, QR code and WhatsApp share.
- `/build/[token]/ready`: saved answers summary with links to the preview and review mode.
- `/s/[slug]`: public site page.
- `/dashboard/[token]`: private owner dashboard. Try `/dashboard/demo-mira-edit-token` with the local seed data.
- `POST /api/sites`: create a draft for a business type.
- `PATCH /api/sites/[token]`: save the profile, spec or current step.
- `POST /api/uploads`: upload one photo for a draft.
- `POST /api/sites/[token]/generate`: build the site spec and save it.
- `POST /api/sites/[token]/publish`: publish the site and assign a unique slug.

Builder pages are set to `noindex`.

The regression test uses a temporary local store and mock generation. It checks that stale dashboard saves are rejected and regeneration preserves the published notice, theme, and business details.

## Questions

Every type gets the same 8 questions, with its own service and strength chips: name, area, services, hours, contact, photos, strengths and main action. Name and main action cannot be skipped. Skip on any other question keeps what is typed and moves on. The last button, Build my site, saves the answers, generates the site and opens the preview.

## Generation

- The model returns only a `SiteSpec` as JSON. It never writes HTML, CSS or code.
- Code owns the facts. Phone, WhatsApp, prices, hours, address, offer body and button links come from the owner profile. The prompt does not include phone, prices, hours or address. Generated copy is rejected if it has digits, HTML, links or email addresses. Sections with no data are hidden.
- Every response is checked by Zod. If it fails, the model gets one retry with the validation error. If the retry fails or the API call fails, the app uses plain template copy. The owner never sees a raw error.
- Without `GEMINI_API_KEY`, the mock generator returns the same plain template copy for the business type. With a key, the app uses `@google/genai` and `GEMINI_MODEL` (default `gemini-3.8-flash`).
- The preview uses one of three layouts (Calm, Editorial, Bold). The owner can switch looks in the preview without regenerating. The saved generation source is stored in `site.generation`.

## Publish and share

- The preview bar has a Publish button. Publishing needs a business name and a generated site.
- The slug comes from the business name. If it is taken, the app adds a number. Publishing again keeps the same slug.
- The public page is `/s/[slug]`. Published sites also appear on the home page.
- After publishing, the share page shows the full link, a QR code, a copy link button and a WhatsApp share button. The QR code can be downloaded as a PNG.
- The share page uses the request host to build the full link. It works on localhost, tunnels and Vercel.

## Supabase setup

The app uses the local adapter until both Supabase variables are set.

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor. It creates the `sites` table and a public `photos` bucket.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_PHOTOS_BUCKET=photos`.
4. Run `npm run seed` to load the three demo sites into Supabase.
5. Restart the dev server. `getStore()` now uses the Supabase adapter.

The service role key stays on the server. RLS is on with no public policies. The local fallback is for development only because Vercel disks are temporary.

## Deploy on Vercel

1. Push the repository to GitHub.
2. Import the project in Vercel. Vercel detects Next.js and runs `npm run build`.
3. Add these environment variables in Vercel: `GEMINI_API_KEY`, `GEMINI_MODEL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_PHOTOS_BUCKET`.
4. Run `supabase/schema.sql` in Supabase.
5. Run `npm run seed` locally with the Supabase values in `.env.local`.
6. Deploy. Open the deployed site and check that the demo sites load.

Supabase is required in production. The local JSON store and `public/uploads` do not persist on Vercel.

## Demo sites

- `/s/miras-hair-studio` (salon)
- `/s/oakline-bike-repair` (repair shop)
- `/s/bright-path-tutoring` (tutor)

Seed photos: three generated with the Codebuff image tool for the salon and bike workshop, and two from Unsplash (photo-1503676260728-1c00da094a0b and photo-1497633762265-9d179a990aa6). Seed phone numbers use the fictional 555-01xx range.

## Configuration

Copy `.env.example` to `.env.local` when keys are needed.

- `GEMINI_API_KEY` turns on Gemini generation. Leave it empty to use the mock generator.
- `GEMINI_MODEL` sets the Gemini model. The default is `gemini-3.8-flash`.
- `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_PHOTOS_BUCKET` switch storage to Supabase.
- `SHYFT_DATA_DIR` can move the local data folder.

If your shell already has `GEMINI_API_KEY`, it takes priority over `.env.local`. Unset it or set it to empty to use the mock generator.

## Structure

- `src/lib/schemas.ts`: Zod schemas for `BusinessProfile`, `SiteSpec`, `Draft`, `Generation` and `Site`.
- `src/lib/questions.ts`: fixed question and type config.
- `src/lib/site.ts`: contact links, hours formatting, banner expiry and section hiding.
- `src/lib/generation/`: template copy, prompt, Gemini call, validation and fallback.
- `src/lib/slug.ts`: slug creation and unique slug lookup.
- `src/lib/url.ts`: base URL from request headers.
- `src/data/seeds.ts`: three seed sites.
- `src/lib/storage/`: `SiteStore` interface, local JSON adapter and Supabase adapter.
- `src/components/builder/`: type picker, question flow, photo upload, generate, publish and copy link buttons.
- `src/components/themes/`: Calm, Editorial and Bold themes, plus shared edit and theme parts.
- `src/app/api/`: create, save, upload, generate and publish routes.
- `scripts/seed.ts`: load the demo sites into Supabase.
- `supabase/schema.sql`: table and bucket setup.

See `DECISIONS.md` for the choices behind the build.
