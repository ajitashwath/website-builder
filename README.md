# Shyft

A guided website builder for owners of small local service businesses. Owners answer simple questions instead of writing AI prompts.

Current status: Phase 1. Schemas, three seed businesses and the Calm theme render published pages at `/s/[slug]`. The guided builder arrives in Phase 2.

## Run locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000.

Checks:

```bash
npm run typecheck
npm run build
```

## Demo sites

- `/s/miras-hair-studio` (salon)
- `/s/oakline-bike-repair` (repair shop)
- `/s/bright-path-tutoring` (tutor)

Seed photos: three generated with the Codebuff image tool for the salon and bike workshop, and two from Unsplash (photo-1503676260728-1c00da094a0b and photo-1497633762265-9d179a990aa6). Seed phone numbers use the fictional 555-01xx range.

## Configuration

Copy `.env.example` to `.env.local` when keys are needed. No keys are needed in Phase 1.

- `GEMINI_API_KEY` and `GEMINI_MODEL` are used in Phase 3. Without a key, the app will use the mock generator.
- Supabase variables are used in Phase 4. Without them, data is stored in `.data/sites.json` for local development.
- `SHYFT_DATA_DIR` can move the local data folder.

## Structure

- `src/lib/schemas.ts`: Zod schemas for `BusinessProfile`, `SiteSpec` and `Site`.
- `src/data/seeds.ts`: three seed sites.
- `src/lib/storage/`: storage interface and local JSON adapter.
- `src/components/themes/calm.tsx`: first theme.
- `src/app/s/[slug]/page.tsx`: published site route.

See `DECISIONS.md` for the choices behind the build.
