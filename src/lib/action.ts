import "server-only";
import { z } from "zod";

export type ActionResult<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string; fields?: Record<string, string> };

const KNOWN = new Set([
  "not_authenticated", "forbidden", "blocked", "listing_unavailable", "own_listing", "duplicate_request", "invalid_term",
  "invalid_start", "deal_closed", "reason_required", "version_not_pending", "invalid_state", "incomplete_terms",
  "invalid_amount", "invalid_date", "obligation_cancelled", "already_answered", "status_not_allowed", "plan_listing_limit",
  "plan_member_limit", "user_not_found", "already_pending", "too_many_organizations", "rate_limited", "slug_taken",
  "invalid_credentials", "email_taken", "weak_password", "file_too_large", "file_type", "validation", "not_configured", "demo_disabled",
]);

/** Map a Postgres/Supabase error to an i18n error code (errors.<code>). Never leaks raw DB messages to the UI. */
export function errorCode(e: unknown): string {
  const msg = (e as { message?: string; code?: string })?.message ?? String(e ?? "");
  const code = (e as { code?: string })?.code;
  if (code === "23505" && /slug/.test(msg)) return "slug_taken";
  if (code === "42501") return "forbidden";
  const head = msg.split(":")[0].trim();
  if (KNOWN.has(head)) return head;
  if (/invalid_(amount|number)/.test(msg)) return "invalid_amount";
  if (/Invalid login credentials/i.test(msg)) return "invalid_credentials";
  if (/already registered|already exists/i.test(msg)) return "email_taken";
  if (/rate limit/i.test(msg)) return "rate_limited";
  if (process.env.NODE_ENV !== "production") console.error("[action]", e);
  return "generic";
}

export function fail(e: unknown): ActionResult<never> {
  return { ok: false, error: errorCode(e) };
}

export function zodFail(err: z.ZodError): ActionResult<never> {
  const fields: Record<string, string> = {};
  for (const i of err.issues) fields[i.path.join(".")] = i.message;
  return { ok: false, error: "validation", fields };
}

export const zUuid = z.string().uuid();
