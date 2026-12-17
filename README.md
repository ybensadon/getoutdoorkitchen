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

## Contractors pipeline (phase 2)

Owner decisions (Dec 9, 2026): builders come only from open data (Overture Maps places, which include
Foursquare open places), are checked against the builder's own website and state license boards, and no
third-party ratings or reviews are stored or shown. No Google Places, Yelp or Foursquare API.

- `scripts/ingest/contractors.mjs` (cron `gok-ingest-contractors`): upserts `src/content/cities.json`
  (72 main cities, Census 2024 Gazetteer points), reads the latest Overture release with DuckDB, dedupes on
  name + phone + domain, then reads each builder's site (robots.txt, 1.5 s per host minimum, user agent
  `GetOutdoorKitchenBot/1.0`) for outdoor-kitchen pages. Stores evidence URLs with the check date.
  Built for the 512 MB cron plan: `contractors.mjs` is a thin launcher that runs `contractors-job.mjs` with a small
  fixed heap; DuckDB runs in its own short-lived process per city (`scripts/lib/overture-worker.mjs`) on only the
  Overture file(s) that overlap the city; every city is saved to Postgres as it finishes. A killed run is marked
  `failed` by the next run, which resumes from the cities already saved (same release, within 7 days;
  `INGEST_FRESH=1` starts over). Each city logs its memory (`rss`) so a regression shows up in the Render logs.
- `scripts/ingest/licenses.mjs` (cron `gok-ingest-licenses`, monthly): checks builders that have evidence.
  Adapters: WA (L&I open data), OR (CCB open data), NC (NCLBGC search), and two bulk-file adapters that
  download the board's public file once per run and stream it (flat memory, no per-contractor lookups):
  CA (CSLB License Master, `DownLoadFile.ashx?fName=MasterLicenseData&type=C`, matched by site license number
  or phone) and FL (DBPR `CONSTRUCTIONLICENSE_1.csv`, no header row; keeps CGC/CBC/CRC/RG/RB/RR and SCC class SM;
  active = primary C and secondary A; QB and FRO rows skipped; matched by site license number, or by licensee/DBA
  name plus city or ZIP). `CSLB_MASTER_CSV` and `FL_CONSTRUCTION_CSV` (path or https URL) are optional overrides tried
  before the default download. A name that is not found stays unverified; it is never marked revoked. Texas: no
  state license, cited. AZ ROC and NV NSCB put their searches behind bot challenges (no free automated file), so
  those states get `no_adapter` and their builders are not verified. Pages read only Postgres; nothing is looked up
  at page load. Check a file locally: `node scripts/admin/license-files-check.mjs fl|ca [path-or-url] [business name]...`.
- **Everything publishes automatically** (owner decision, Dec 10, 2026). A builder is published
  (`status = verified`) when it is open and its own site shows outdoor-kitchen work. A license match is only a
  trust extra shown on its card; the one license result that keeps a builder off the list is a board record
  that says the license is inactive (`EXCLUDE_INACTIVE_LICENSE` in scripts/lib/status.mjs). City pages
  render from the DB through `cityEligibility` (src/lib/indexing.ts, twin: `gate` in scripts/lib/status.mjs):
  fewer than 3 qualifying builders (or hidden by an admin) is a 404 from `src/proxy.ts`; 3 or 4 render with
  noindex; 5+ with website checks under 90 days old are indexable and in the sitemap. The write-up is
  generated from real data (src/lib/city-writeup.ts: builder count, where they are based, distances,
  dedicated pages, matched license files, check date; no LLM, no invented numbers) with a short automatic-
  generation note. An admin's own text (`City.cityText`) replaces it.
- Admin CLIs (run with the database's DATABASE_URL; they are only for hiding or looking, nothing needs approval):
  `node scripts/admin/contractor.mjs show|hide|unhide|recheck`,
  `node scripts/admin/city.mjs status|list|hide|unhide|set-text|clear-text|add-fact|clear-facts` and
  `node scripts/admin/photo.mjs slots|list|hide|unhide|approve`. Hidden builders, cities and photos are never
  brought back by the jobs. Pages update within 15 minutes.
- Run order the first time: `gok-ingest-contractors` (also seeds the appliances), then `gok-ingest-licenses`
  (trust extra only), then `gok-ingest-photos`. Appliances also seed in every deploy (preDeployCommand).
- Every run writes an `IngestRun` row (counts and errors). All jobs are idempotent.

## Photos and recipes (phase 2)

- `scripts/ingest/photos.mjs` (cron `gok-ingest-photos`): searches Unsplash and Pixabay (Pexels only if
  `PEXELS_API_KEY` is set) for each photo slot (one per recipe, one per cooking method) and stores candidates
  with license and attribution. Each query is searched at most once a week per provider.
- Photos are approved automatically (scripts/lib/photo-approval.mjs): a licensed source with the license
  recorded, a photographer name and profile link, a photo page link and an image at least 1000 px wide is
  approved (one per slot, `approvedBy = auto`); anything missing a license or credit is rejected. Then the
  job meets each provider's terms in the same run: Unsplash photos are hotlinked and render only after the
  download endpoint has been fired; Pixabay forbids hotlinking, so approved images are copied into
  `PhotoAsset` and served from `/photo-assets/{id}`. Credits ("Name / Provider") are on every image and on
  /photo-credits. Without an approved photo, pages fall back to the self-hosted set in `src/lib/photos.ts`,
  then to a labeled placeholder.
- Recipes live in `src/content/recipes.json` (original, 2–3 per method, USDA safe temperatures) and render
  at `/recipes`, `/recipes/method/{method}` and `/recipes/{slug}` with Recipe + BreadcrumbList JSON-LD.
  They are live without approval. For the sitemap, a recipe is indexable only after a person cooks and edits it
  (`reviewedBy` + `reviewedAt`); method pages need 3 indexable recipes. Until then they render with noindex.

## Develop

```bash
npm ci
cp .env.example .env.local   # fill in locally; never commit values
npm run dev
npm run build && npm run lint && npm run typecheck && npm test
```

## IndexNow

Same setup as BuildItCost and TripAssembler. The key is public by design: it is the file
`public/7baff4770111b6386eca347a72458837.txt`, served at `/7baff4770111b6386eca347a72458837.txt`.

- **Deploys:** on a production start on Render (`src/instrumentation.ts`), the server diffs the sitemap
  (URL + lastmod; only indexable pages are listed there) against the `IndexNowSnapshot` table and submits only
  new, changed or removed URLs to `api.indexnow.org`. A first run with no snapshot submits only a small seed
  list (`/`, `/cost-calculator`, `/contractors`, `/guides`), once the public key file is live.
- **Cron jobs:** the contractors, licenses and recipes-support (monthly price refresh) jobs run the same sync
  after they finish (`scripts/indexnow-sync.mjs`), so city pages added or changed between deploys are submitted
  too. The calculator is stamped with the price snapshot's check date, so a price refresh counts as an update.
- **Gating:** automatic pings run only on Render (`RENDER=true`), or with `INDEXNOW_AUTO=1` / `INDEXNOW_ENABLED=1`.
  `INDEXNOW_DISABLE=1` or `INDEXNOW_ENABLED=0` turns them off. Local runs, builds and tests never ping.
  No key or env var needs to be added in Render.
- **Manual:** `npm run indexnow -- --dry-run` shows what a sync would submit (reads the live sitemap and the
  snapshot, sends nothing, writes nothing). `npm run indexnow -- --dry-run /cost-calculator` prints the URLs for
  specific paths.
