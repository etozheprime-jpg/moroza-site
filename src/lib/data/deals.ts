import "server-only";
import { createClient } from "@/lib/supabase/server";
import { obligationState, type ObligationState } from "@/lib/domain/deal";
import type { DealStatus, Terms } from "@/lib/domain/types";

const DEAL_LIST_SELECT =
  "id, number, status, offer_type, created_at, updated_at, start_date, end_date, current_version, pending_version, customer_id, org_id, seller_user_id, is_demo, " +
  "listing:listings(id, title), vehicle:vehicles(make, model, year), org:organizations(name, slug), customer:profiles!deals_customer_id_fkey(full_name)";

export type DealListItem = {
  id: string; number: string; status: DealStatus; offer_type: Terms["offer_type"]; created_at: string; updated_at: string;
  start_date: string | null; end_date: string | null; current_version: number | null; pending_version: number | null;
  customer_id: string; org_id: string | null; seller_user_id: string | null; is_demo: boolean;
  listing: { id: string; title: string } | null; vehicle: { make: string; model: string; year: number } | null;
  org: { name: string; slug: string } | null; customer: { full_name: string } | null;
};

/** Deals visible to the user, scoped by their side. RLS guarantees only parties see them. */
export async function listDeals(scope: { customerId?: string; orgId?: string; sellerId?: string }, limit = 200) {
  const supabase = await createClient();
  let q = supabase.from("deals").select(DEAL_LIST_SELECT).order("updated_at", { ascending: false }).limit(limit);
  if (scope.customerId) q = q.eq("customer_id", scope.customerId);
  if (scope.orgId) q = q.eq("org_id", scope.orgId);
  if (scope.sellerId) q = q.eq("seller_user_id", scope.sellerId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as DealListItem[];
}

export type ObligationRow = {
  id: string; deal_id: string; seq: number; kind: string; due_date: string; amount_cents: number; description: string;
  terms_version: number; cancelled_at: string | null;
  providerPaid: number; reported: number; state: ObligationState;
  receipts: { id: string; amount_cents: number; received_on: string; method: string; customer_confirmed_at: string | null; customer_disputed_at: string | null }[];
};

export async function getObligations(dealIds: string[]): Promise<ObligationRow[]> {
  if (!dealIds.length) return [];
  const supabase = await createClient();
  const [{ data: obs }, { data: pays }, { data: recs }] = await Promise.all([
    supabase.from("payment_obligations").select("*").in("deal_id", dealIds).order("due_date").order("seq"),
    supabase.from("payments").select("obligation_id, amount_cents, status").in("deal_id", dealIds).eq("status", "succeeded"),
    supabase.from("offplatform_receipts").select("*").in("deal_id", dealIds),
  ]);
  const paid = new Map<string, number>();
  for (const p of pays ?? []) if (p.obligation_id) paid.set(p.obligation_id, (paid.get(p.obligation_id) ?? 0) + p.amount_cents);
  const today = new Date().toISOString().slice(0, 10);
  return (obs ?? []).map((o) => {
    const receipts = (recs ?? []).filter((r) => r.obligation_id === o.id && !r.customer_disputed_at);
    const reported = receipts.reduce((s, r) => s + r.amount_cents, 0);
    const providerPaid = paid.get(o.id) ?? 0;
    return {
      ...o, providerPaid, reported,
      receipts: (recs ?? []).filter((r) => r.obligation_id === o.id),
      state: obligationState(o, providerPaid, reported, today),
    };
  });
}

export function summarize(obs: ObligationRow[]) {
  const live = obs.filter((o) => !o.cancelled_at);
  const sum = (f: (o: ObligationRow) => number) => live.reduce((s, o) => s + f(o), 0);
  return {
    scheduled: sum((o) => o.amount_cents),
    paid: sum((o) => Math.min(o.providerPaid, o.amount_cents)),
    reported: sum((o) => Math.min(o.reported, Math.max(o.amount_cents - o.providerPaid, 0))),
    outstanding: sum((o) => Math.max(o.amount_cents - o.providerPaid - o.reported, 0)),
    overdue: sum((o) => (o.state === "overdue" || o.state === "partial") && o.due_date < new Date().toISOString().slice(0, 10) ? Math.max(o.amount_cents - o.providerPaid - o.reported, 0) : 0),
  };
}

export async function getDealByNumber(number: string) {
  const supabase = await createClient();
  const { data: deal } = await supabase
    .from("deals")
    .select(
      "*, listing:listings(id, title, offer_type), vehicle:vehicles(make, model, year, fuel, gearbox, mileage_km), " +
      "org:organizations(id, name, slug, status, phone, email), customer:profiles!deals_customer_id_fkey(id, full_name, phone), " +
      "seller:profiles!deals_seller_user_id_fkey(id, full_name, phone)",
    )
    .eq("number", number)
    .maybeSingle();
  if (!deal) return null;
  const d = deal as unknown as {
    id: string; number: string; status: DealStatus; offer_type: Terms["offer_type"]; current_version: number | null; pending_version: number | null;
    message: string; created_at: string; start_date: string | null; end_date: string | null; closed_reason: string | null; is_demo: boolean;
    desired_start: string | null; desired_term_weeks: number | null; customer_id: string; org_id: string | null; seller_user_id: string | null;
    listing: { id: string; title: string } | null;
    vehicle: { make: string; model: string; year: number; fuel: string; gearbox: string; mileage_km: number } | null;
    org: { id: string; name: string; slug: string; status: string; phone: string | null; email: string | null } | null;
    customer: { id: string; full_name: string; phone: string | null } | null;
    seller: { id: string; full_name: string; phone: string | null } | null;
  };
  const [{ data: versions }, { data: confirmations }, { data: events }, { data: messages }, { data: documents }, { data: fees }, obligations] = await Promise.all([
    supabase.from("deal_terms_versions").select("*").eq("deal_id", d.id).order("version"),
    supabase.from("deal_confirmations").select("*").eq("deal_id", d.id),
    supabase.from("deal_events").select("*").eq("deal_id", d.id).order("id"),
    supabase.from("deal_messages").select("*, sender:profiles(full_name)").eq("deal_id", d.id).order("created_at"),
    supabase.from("deal_documents").select("*").eq("deal_id", d.id).order("created_at", { ascending: false }),
    supabase.from("platform_fees").select("*").eq("deal_id", d.id),
    getObligations([d.id]),
  ]);
  return {
    deal: d,
    versions: (versions ?? []).map((v) => ({ ...v, terms: v.terms as unknown as Terms })),
    confirmations: confirmations ?? [],
    events: events ?? [],
    messages: (messages ?? []) as unknown as { id: string; sender_id: string; body: string; is_agreement: boolean; created_at: string; sender: { full_name: string } | null }[],
    documents: documents ?? [],
    fees: fees ?? [],
    obligations,
  };
}
