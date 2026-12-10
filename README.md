# GetOutdoorKitchen

Next.js (App Router) + TypeScript + Tailwind v4 + Prisma/Postgres, hosted on Render.
Design source: the GetOutdoorKitchen mocks and HANDOFF.md (kept outside this repo).

## Phase 1 (foundation) — what's here

- **Design tokens** from the mocks' `base.css`, ported into the Tailwind theme (`src/app/globals.css`):
  colors, Instrument Serif / Figtree / DM Mono (self-hosted via `next/font`), 1240px wrap, 24px gutter, 12-col grid.
  The mock component classes (`.btn`, `.chip`, `.tag`, `.ph`, `.credit`, `.hdr`, `.ftr`, ...) live in the components layer.
- **Shared header and footer** (`src/components`), icon set ported from the mocks (`src/lib/icons.ts`), logo, licensed photo + credit component.
- **Pages:** home, guides index, the layout guide, a branded 404, and honest "coming soon" scaffolds for
  contractors (city URLs for all main US cities, gated by src/lib/indexing.ts), cost calculator, ideas, recipes and recipe methods. Plus about, privacy, photo credits.
- **SEO:** metadata and canonicals, `robots.txt`, `sitemap.xml` (real-content pages only; scaffolds are noindex),
  Article JSON-LD on guides, real 404 status for unknown slugs (`src/proxy.ts`).
- **Data model:** `prisma/schema.prisma` with an initial migration.
- **Render:** `render.yaml` Blueprint: web service, Postgres, and cron job stubs for the ingest jobs.

## Rules carried from the design

- No invented businesses, ratings, reviews or cost figures. Dollar ranges appear only with dated, cited sources.
- No lead forms that share visitor contact details, no email walls.
- Photos only if licensed and credited (`src/lib/photos.ts`; credit rendered on every image).
- One aligned 12-column grid; no single box centered over two columns.

## Develop

```bash
npm ci
cp .env.example .env.local   # fill in locally; never commit values
npm run dev
npm run build && npm run lint && npm run typecheck
```
