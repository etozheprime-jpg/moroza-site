import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getObligations, listDeals, summarize } from "./deals";

export async function getFleetOverview(orgId: string) {
  const supabase = await createClient();
  const since30 = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const [deals, { data: vehicles }, { data: fees }, { data: receipts }, { data: payments }, { data: listings }] = await Promise.all([
    listDeals({ orgId }),
    supabase.from("vehicles").select("id").eq("org_id", orgId),
    supabase.from("platform_fees").select("amount_cents, status").eq("org_id", orgId),
    supabase.from("offplatform_receipts").select("amount_cents, received_on, deal:deals!inner(org_id)").eq("deal.org_id", orgId),
    supabase.from("payments").select("amount_cents, succeeded_at, status, deal:deals!inner(org_id)").eq("deal.org_id", orgId).eq("status", "succeeded"),
    supabase.from("listings").select("id").eq("org_id", orgId),
  ]);
  const ids = (listings ?? []).map((l) => l.id);
  const { data: stats } = ids.length ? await supabase.from("listing_stats").select("views").in("listing_id", ids).gte("day", since30) : { data: [] as { views: number }[] };
  const active = deals.filter((d) => d.status === "active");
  const obligations = await getObligations(active.map((d) => d.id));
  const sum = summarize(obligations);
  const busy = new Set(active.map((d) => d.listing?.id));
  const income30 = (receipts ?? []).filter((r) => r.received_on >= since30).reduce((a, r) => a + r.amount_cents, 0)
    + (payments ?? []).filter((p) => (p.succeeded_at ?? "") >= since30).reduce((a, p) => a + p.amount_cents, 0);

  // last 6 months: scheduled vs received
  const months: { key: string; scheduled: number; received: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    months.push({ key: d.toISOString().slice(0, 7), scheduled: 0, received: 0 });
  }
  const allObs = await getObligations(deals.filter((d) => d.status === "active" || d.status === "completed").map((d) => d.id));
  for (const o of allObs) {
    if (o.cancelled_at) continue;
    const mo = months.find((m) => m.key === o.due_date.slice(0, 7));
    if (mo) mo.scheduled += o.amount_cents;
  }
  for (const r of receipts ?? []) { const mo = months.find((m) => m.key === r.received_on.slice(0, 7)); if (mo) mo.received += r.amount_cents; }
  for (const p of payments ?? []) { const mo = months.find((m) => m.key === (p.succeeded_at ?? "").slice(0, 7)); if (mo) mo.received += p.amount_cents; }

  return {
    deals,
    cars: vehicles?.length ?? 0,
    free: Math.max((vehicles?.length ?? 0) - busy.size, 0),
    inRent: active.filter((d) => d.offer_type === "rent").length,
    onBuyout: active.filter((d) => d.offer_type === "rent_to_own").length,
    requests: deals.filter((d) => ["requested", "received", "terms_proposed", "confirmed", "documents_ready"].includes(d.status)),
    activeDeals: active.length,
    income30,
    feesExpected: (fees ?? []).filter((f) => f.status === "expected" || f.status === "accrued").reduce((a, f) => a + f.amount_cents, 0),
    overdue: sum.overdue,
    views30: (stats ?? []).reduce((a, s) => a + s.views, 0),
    months,
  };
}
