# Shyft

A guided website builder for owners of small local service businesses. Owners answer simple questions instead of writing AI prompts.

Current status: Phase 3. The type picker, 8-step question flow, autosave, photo upload, storage adapters and site generation are in place. Looks, publish and the dashboard come in the next phases.

## Run locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000. Tap a business type and answer the questions. No keys are needed: drafts go to `.data/sites.json`, photos go to `public/uploads`, and generation uses the mock template copy.

Checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Routes

- `/`: type picker and demo sites.
- `/build/[token]`: the 8-step question flow. The token is the secret edit key.
- `/build/[token]/preview`: generated site preview with a preview bar.
- `/build/[token]/ready`: saved answers summary with links to the preview and review mode.
- `/s/[slug]`: published seed sites.
- `POST /api/sites`: create a draft for a business type.
- `PATCH /api/sites/[token]`: save the profile, spec or current step.
- `POST /api/uploads`: upload one photo for a draft.
- `POST /api/sites/[token]/generate`: build the site spec and save it.

Builder pages are set to `noindex`.

## Questions

Every type gets the same 8 questions, with its own service and strength chips: name, area, services, hours, contact, photos, strengths and main action. Name and main action cannot be skipped. Skip on any other question keeps what is typed and moves on. The last button, Build my site, saves the answers, generates the site and opens the preview.

## Generation

- The model returns only a `SiteSpec` as JSON. It never writes HTML, CSS or code.
- Code owns the facts. Phone, WhatsApp, prices, hours, address, offer body and button links come from the owner profile. The prompt does not include phone, prices, hours or address. Generated copy is rejected if it has digits, HTML, links or email addresses. Sections with no data are hidden.
- Every response is checked by Zod. If it fails, the model gets one retry with the validation error. If the retry fails or the API call fails, the app uses plain template copy. The owner never sees a raw error.
- Without `GEMINI_API_KEY`, the mock generator returns the same plain template copy for the business type. With a key, the app uses `@google/genai` and `GEMINI_MODEL` (default `gemini-3.8-flash`).
- The preview uses the Calm theme and is not public. The saved generation source is stored in `site.generation`.

## Supabase setup

The app uses the local adapter until both Supabase variables are set.

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor. It creates the `sites` table and a public `photos` bucket.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_PHOTOS_BUCKET=photos`.
4. Restart the dev server. `getStore()` now uses the Supabase adapter.

The service role key stays on the server. RLS is on with no public policies. Seeding the three demo sites into Supabase and deploying happen in Phase 4. The local fallback is for development only because Vercel disks are temporary.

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

## Structure

- `src/lib/schemas.ts`: Zod schemas for `BusinessProfile`, `SiteSpec`, `Draft`, `Generation` and `Site`.
- `src/lib/questions.ts`: fixed question and type config.
- `src/lib/site.ts`: contact links, hours formatting, banner expiry and section hiding.
- `src/lib/generation/`: template copy, prompt, Gemini call, validation and fallback.
- `src/data/seeds.ts`: three seed sites.
- `src/lib/storage/`: `SiteStore` interface, local JSON adapter and Supabase adapter.
- `src/components/builder/`: type picker, question flow, photo upload and generate button.
- `src/components/themes/calm.tsx`: first theme.
- `src/app/api/`: create, save, upload and generate routes.
- `supabase/schema.sql`: table and bucket setup.

See `DECISIONS.md` for the choices behind the build.
