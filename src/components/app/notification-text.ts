import { formatMoney } from "@/lib/domain/money";

type T = (key: string, values?: Record<string, string | number | Date>) => string;

/** Renders a notification (type + params) in the reader's language. */
export function notificationText(t: T, tStatus: T, n: { type: string; params: unknown }, locale: string) {
  const p = { ...((n.params ?? {}) as Record<string, unknown>) };
  const values: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(p)) values[k] = typeof v === "boolean" ? String(v) : (v as string | number) ?? "";
  if (typeof p.amount_cents === "number") values.amount = formatMoney(p.amount_cents, locale);
  if (n.type === "deal_status" && typeof p.status === "string") values.status = tStatus(p.status);
  if (typeof p.date === "string") values.date = new Date(p.date).toLocaleDateString(locale);
  values.approved = String(p.approved ?? "false");
  try { return t(n.type, values); } catch { return n.type; }
}

/** Converts a stored notification link into a typed next-intl href. */
export function notificationHref(link: string | null) {
  if (!link) return null;
  const m = /^\/app\/deals\/(MZ-\d{4}-\d{6})$/.exec(link);
  if (m) return { pathname: "/app/deals/[number]" as const, params: { number: m[1] } };
  return ["/app/listings", "/app/fleet", "/app/fleet/company"].includes(link) ? (link as "/app/fleet") : "/app/notifications";
}
