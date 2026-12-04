# MOROZA

Taxi car marketplace for Lithuania (Vilnius first). Next.js 16 (App Router) · LT / RU / EN · Supabase-ready.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000 -> redirects to /lt, /ru or /en
npm run build && npm start
```
Without Supabase env vars the site runs on built-in sample data (`src/lib/data.ts`).

## Connect Supabase
1. Create a project, run `supabase/schema.sql` in the SQL editor.
2. Copy `.env.example` to `.env.local` and fill `SUPABASE_URL`, `SUPABASE_ANON_KEY`.

## SEO
- `/lt`, `/ru`, `/en` URLs with canonical + hreflang (incl. x-default) on every page (`src/lib/site.ts`)
- `sitemap.xml` with language alternates, `robots.txt`, web manifest, OG images per language
- JSON-LD: Organization, WebSite, BreadcrumbList, ItemList, Car/Product+Offer, AutoRental, FAQPage
- Filtered search URLs are `noindex, follow`; dashboard and application forms are not indexed
- Car, fleet and info pages are pre-rendered as static HTML

## Structure
- `src/app/[lang]/...` pages · `src/components` UI · `src/lib/i18n.ts` all texts · `src/lib/data.ts` data layer
- `src/proxy.ts` language redirect from `/` by Accept-Language

## Deploy to Cloudflare (Workers, free plan)
Uses the OpenNext adapter (`@opennextjs/cloudflare`). Next.js is pinned to 16.4.6 because the adapter does not run 16.5 yet.
- Local check of the Cloudflare build: `npm run preview`
- Easiest: Cloudflare dashboard → Workers & Pages → Create → Import a repository → pick this repo.
  Build command: `npx opennextjs-cloudflare build` · Deploy command: `npx opennextjs-cloudflare deploy`
- Or from a terminal: `npx wrangler login` then `npm run deploy`
