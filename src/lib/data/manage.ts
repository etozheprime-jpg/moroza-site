import "server-only";
import { createClient } from "@/lib/supabase/server";
import { centsToInput } from "@/lib/domain/money";
import type { EditorInitial } from "@/components/app/listing-editor";

export async function getCities(locale: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("cities").select("id, name_en, name_lt, name_ru").order("id");
  return (data ?? []).map((c) => ({ id: c.id, name: locale === "lt" ? c.name_lt : locale === "ru" ? c.name_ru : c.name_en }));
}

export async function getManagedListings(scope: { orgId?: string; ownerId?: string }) {
  const supabase = await createClient();
  let q = supabase.from("listings").select("id, title, status, offer_type, rejected_reason, monthly_cost_cents, sale_price_cents, price_week_cents, installment_cents, updated_at, is_demo, vehicle:vehicles(make, model, year, mileage_km), photos:listing_photos(url, position)").order("updated_at", { ascending: false });
  q = scope.orgId ? q.eq("org_id", scope.orgId) : q.eq("owner_user_id", scope.ownerId!);
  const { data } = await q;
  const ids = (data ?? []).map((l) => l.id);
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const [{ data: stats }, { data: deals }] = await Promise.all([
    ids.length ? supabase.from("listing_stats").select("listing_id, views").in("listing_id", ids).gte("day", since) : Promise.resolve({ data: [] as { listing_id: string; views: number }[] }),
    ids.length ? supabase.from("deals").select("listing_id, status").in("listing_id", ids) : Promise.resolve({ data: [] as { listing_id: string; status: string }[] }),
  ]);
  return (data ?? []).map((l) => ({
    ...l,
    views: (stats ?? []).filter((s) => s.listing_id === l.id).reduce((a, s) => a + s.views, 0),
    requests: (deals ?? []).filter((d) => d.listing_id === l.id).length,
    activeDeal: (deals ?? []).some((d) => d.listing_id === l.id && d.status === "active"),
  }));
}

export async function getListingForEdit(id: string) {
  const supabase = await createClient();
  const { data: l } = await supabase.from("listings").select("*, vehicle:vehicles(*), photos:listing_photos(id, url, position)").eq("id", id).maybeSingle();
  if (!l) return null;
  const { data: priv } = await supabase.from("vehicle_private").select("plate, vin").eq("vehicle_id", l.vehicle_id).maybeSingle();
  const c = (v: number | null) => (v == null ? "" : centsToInput(v));
  const v = l.vehicle!;
  const inc = (l.includes ?? {}) as Record<string, boolean>;
  const initial: EditorInitial = {
    listingId: l.id, vehicleId: l.vehicle_id, orgId: l.org_id ?? undefined,
    make: v.make, model: v.model, year: v.year, mileage_km: v.mileage_km, fuel: v.fuel, gearbox: v.gearbox,
    body: v.body ?? "", seats: v.seats ? String(v.seats) : "", color: v.color ?? "", plate: priv?.plate ?? "", vin: priv?.vin ?? "",
    city_id: l.city_id ?? v.city_id ?? 1, offer_type: l.offer_type, title: l.title, description: l.description,
    price_day: c(l.price_day_cents), price_week: c(l.price_week_cents), price_month: c(l.price_month_cents),
    min_term_days: l.min_term_days ? String(l.min_term_days) : "", deposit: c(l.deposit_cents), down_payment: c(l.down_payment_cents),
    installment: c(l.installment_cents), installment_period: l.installment_period ?? "week", term_count: l.term_count ? String(l.term_count) : "",
    buyout_price: c(l.buyout_price_cents), residual: c(l.residual_cents), sale_price: c(l.sale_price_cents),
    mileage_limit_km_week: l.mileage_limit_km_week ? String(l.mileage_limit_km_week) : "", excess_km: c(l.excess_km_cents),
    includes: { commercial_insurance: !!inc.commercial_insurance, maintenance: !!inc.maintenance, tyres: !!inc.tyres, roadside: !!inc.roadside },
    extra_fees: ((l.extra_fees ?? []) as { label: string; cents: number; period: "once" | "week" | "month" }[]).map((e) => ({ label: e.label, amount: centsToInput(e.cents), period: e.period })),
    deposit_return_terms: l.deposit_return_terms, return_terms: l.return_terms, available_from: l.available_from ?? "",
    status: l.status, rejected_reason: l.rejected_reason,
  };
  return { initial, photos: [...(l.photos ?? [])].sort((a, b) => a.position - b.position), status: l.status, title: l.title, id: l.id };
}
