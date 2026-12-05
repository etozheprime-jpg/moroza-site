# MOROZA — instructions for Claude Code

Independent FinTech marketplace: car rent, rent-to-own and sales between drivers/buyers and fleets/sellers.
Core value: no amount is a surprise. Full cost is computed from structured terms; agreed terms are immutable
versions confirmed by both sides; payment states are honest.

## Stack
- Next.js 15 App Router, TypeScript strict, Tailwind v4 (tokens in `src/app/globals.css`), next-intl (EN default, LT, RU)
- Supabase (project `moroza`, eu-central-1): Postgres + RLS, Auth, Storage, Realtime, pg_cron
- Hosting: Vercel (region fra1). NOT GitHub Pages — the app has a server.

## Layout
- `supabase/migrations/` — schema, RLS, business RPCs. All money logic for deals lives in SQL functions.
- `supabase/seed/demo.sql` — synthetic demo data (replace `__DEMO_PASSWORD__`). `private.purge_demo()` removes it.
- `supabase/tests/` — plain-Postgres stub + end-to-end flow/RLS test (run in CI).
- `src/lib/domain/` — pure TS (money, cost, deal state) with Vitest tests. Must match the SQL logic.
- `src/lib/data/` — server-only reads. `src/app/actions/` — server actions (zod validation; DB enforces permissions).
- `messages/{en,lt,ru}.json` — every user-facing string. `npm run i18n:check` must pass.

## Rules
1. Money = integer cents. Never floats for stored amounts. Parse input with `parseMoneyInput`.
2. Never mark a payment as paid outside `record_provider_payment` (service role, called by the verified webhook).
   Off-platform payments are "reported by provider", never "paid".
3. Terms versions, confirmations, deal events and the admin audit log are append-only.
4. Privileged DB functions: `security definer`, `set search_path = ''`, explicit `auth.uid()` checks, EXECUTE revoked from anon.
5. No secrets in `NEXT_PUBLIC_*`. Service role key only for webhooks/cron.
6. Every new string goes into all three message files.
7. Before finishing: `npm run i18n:check && npm test && npx tsc --noEmit && npm run build`.
