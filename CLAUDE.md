# MOROZA — instructions for Claude Code

Open marketplace for car rental, rent-to-own (išperkamoji nuoma) and car sales.
Lithuania first, then EU. Demand is 50/50: taxi drivers (Bolt/Uber/Forus) and private clients.
Core value: maximum transparency — every euro of a payment is explained.

## Stack
- Next.js 15 App Router, TypeScript strict, Tailwind v4 (tokens in `src/app/globals.css`)
- Today: static export (`output: "export"`) to GitHub Pages, demo data in `src/lib/data/mock.ts`
- Next: Supabase (Postgres + Auth + Storage, region Frankfurt) and Vercel — schema in `supabase/migrations/`
- Tests: Vitest (`npm test`). Build: `npm run build` → `out/`

## Layout
- `src/app/[country]/[lang]/…` — every public page. URLs look like `/lt/lt/`, `/lt/ru/`, `/lt/en/`
- `src/lib/i18n/` — `config.ts` (markets, languages), `dictionaries.ts` (all UI text, LT is the source of truth)
- `src/lib/data/` — `types.ts` (mirrors the DB), `repository.ts` (the ONLY data entry point for UI), `mock.ts`
- `src/lib/calc/` — pure money maths with tests
- `src/components/` — UI. Client components only where interaction is needed

## Rules
1. Money = integer cents + currency. Never floats for stored amounts.
2. Country-specific things (VAT, currency, languages, contract templates) live in data, never `if (country === "LT")`.
3. UI never imports `mock.ts` directly — always `repository.ts`, so the Supabase swap is one file.
4. Every user-facing string goes into all three dictionaries (lt, ru, en). LT first.
5. Transparency badges are computed by rules in `badgesFor()`; sellers cannot set them by hand.
6. Car photos may be retouched (background, light) but defects and mileage must never be hidden.
7. Light theme is the default; dark follows the device or the toggle. Gradients only on buttons/forms, never in text.
8. Mobile first: price and the apply button must be visible without scrolling past specs.
9. Before finishing: `npm test`, `npx tsc --noEmit`, `npm run build`.

## Base path
GitHub Pages serves under `/moroza-site`; the workflow sets `NEXT_PUBLIC_BASE_PATH`. Use `next/link` for links
and `asset()` from `src/lib/i18n/config.ts` for files in `public/`.

## Strategy doc
The business plan, monetization, roadmap and SEO plan: “MOROZA — стратегия и мастер-план запуска” (Claude Doc).
Specs for the next features: `docs/specs/`.
