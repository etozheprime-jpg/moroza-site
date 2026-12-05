import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type PublicListing = Database["public"]["Views"]["public_listings"]["Row"];
export type OfferType = Database["public"]["Enums"]["offer_type"];

export type CatalogFilters = {
  offer?: OfferType;
  city?: string;
  make?: string;
  fuel?: string;
  gearbox?: string;
  yearFrom?: number;
  maxMonthly?: number; // euros
  maxWeekly?: number; // euros (hero search)
  availableSoon?: boolean;
  sort?: "recommended" | "newest" | "price_asc" | "price_desc" | "year";
  page?: number;
};

export const PAGE_SIZE = 12;

const OFFER_PARAM: Record<string, OfferType> = { rent: "rent", "rent-to-own": "rent_to_own", buy: "sale", sale: "sale", rent_to_own: "rent_to_own" };

export function parseFilters(sp: Record<string, string | string[] | undefined>, preset?: OfferType): CatalogFilters {
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const n = (k: string) => { const v = Number(s(k)); return Number.isFinite(v) && v > 0 ? v : undefined; };
  const sort = s("sort");
  return {
    offer: preset ?? (s("offer") ? OFFER_PARAM[s("offer")!] : undefined),
    city: s("city")?.slice(0, 40),
    make: s("make")?.slice(0, 40),
    fuel: s("fuel")?.slice(0, 20),
    gearbox: s("gearbox")?.slice(0, 20),
    yearFrom: n("year"),
    maxMonthly: n("max"),
    maxWeekly: n("week"),
    availableSoon: s("soon") === "1",
    sort: (["recommended", "newest", "price_asc", "price_desc", "year"] as const).find((x) => x === sort) ?? "recommended",
    page: Math.max(1, Math.min(100, n("page") ?? 1)),
  };
}

export async function searchListings(f: CatalogFilters) {
  const supabase = await createClient();
  let q = supabase.from("public_listings").select("*", { count: "exact" });
  if (f.offer) q = q.eq("offer_type", f.offer);
  if (f.city) q = q.eq("city_slug", f.city);
  if (f.make) q = q.eq("make", f.make);
  if (f.fuel) q = q.eq("fuel", f.fuel as Database["public"]["Enums"]["fuel_type"]);
  if (f.gearbox) q = q.eq("gearbox", f.gearbox as Database["public"]["Enums"]["gearbox_type"]);
  if (f.yearFrom) q = q.gte("year", f.yearFrom);
  if (f.maxMonthly) q = q.lte("monthly_cost_cents", f.maxMonthly * 100);
  if (f.maxWeekly) q = q.lte("price_week_cents", f.maxWeekly * 100);
  if (f.availableSoon) q = q.lte("available_from", new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10));
  switch (f.sort) {
    case "newest": q = q.order("published_at", { ascending: false }); break;
    case "price_asc": q = q.order("monthly_cost_cents", { ascending: true, nullsFirst: false }).order("sale_price_cents", { ascending: true }); break;
    case "price_desc": q = q.order("monthly_cost_cents", { ascending: false, nullsFirst: false }).order("sale_price_cents", { ascending: false }); break;
    case "year": q = q.order("year", { ascending: false }); break;
    default: q = q.order("is_promoted", { ascending: false }).order("priority_boost", { ascending: false }).order("published_at", { ascending: false });
  }
  const page = f.page ?? 1;
  q = q.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const { data, count, error } = await q;
  if (error) throw error;
  return { items: data ?? [], total: count ?? 0, pages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE)) };
}

export async function getFacets() {
  const supabase = await createClient();
  const [{ data: cities }, { data: rows }] = await Promise.all([
    supabase.from("cities").select("id, slug, name_en, name_lt, name_ru").order("id"),
    supabase.from("public_listings").select("make, offer_type, city_slug"),
  ]);
  const makes = [...new Set((rows ?? []).map((r) => r.make).filter(Boolean) as string[])].sort();
  const counts = { rent: 0, rent_to_own: 0, sale: 0 } as Record<OfferType, number>;
  for (const r of rows ?? []) if (r.offer_type) counts[r.offer_type]++;
  return { cities: cities ?? [], makes, counts, total: rows?.length ?? 0 };
}

export async function getListingForPage(id: string) {
  const supabase = await createClient();
  const { data: l } = await supabase
    .from("listings")
    .select("*, vehicle:vehicles(*), city:cities(*), org:organizations(id, name, slug, status, verified_at, founded_year, created_at, logo_path, description, kind), photos:listing_photos(*)")
    .eq("id", id)
    .maybeSingle();
  if (!l) return null;
  let seller: { full_name: string; created_at: string } | null = null;
  if (l.owner_user_id) {
    // private sellers: only first name shown publicly; contacts are shared inside a deal
    seller = { full_name: "", created_at: l.created_at };
  }
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const { data: stats } = await supabase.from("listing_stats").select("views").eq("listing_id", id).gte("day", since);
  return { ...l, seller, views30: (stats ?? []).reduce((s, r) => s + r.views, 0) };
}

export async function getSimilar(l: { id: string; offer_type: OfferType; city_id: number | null }) {
  const supabase = await createClient();
  const { data } = await supabase.from("public_listings").select("*").eq("offer_type", l.offer_type).neq("id", l.id).limit(8);
  const items = data ?? [];
  return items.sort((a, b) => Number(b.city_id === l.city_id) - Number(a.city_id === l.city_id)).slice(0, 4);
}

export async function getFeatured(limit = 8) {
  const supabase = await createClient();
  const { data } = await supabase.from("public_listings").select("*")
    .order("is_promoted", { ascending: false }).order("priority_boost", { ascending: false }).order("published_at", { ascending: false }).limit(limit);
  return data ?? [];
}

export async function getListingsByIds(ids: string[]) {
  if (!ids.length) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("public_listings").select("*").in("id", ids.slice(0, 4));
  return data ?? [];
}

export async function getFleets(opts?: { verifiedOnly?: boolean; limit?: number }) {
  const supabase = await createClient();
  let q = supabase.from("organizations").select("id, name, slug, kind, status, city:cities(name_en, name_lt, name_ru), description, founded_year, verified_at, plan_code, is_demo, logo_path");
  if (opts?.verifiedOnly) q = q.eq("status", "verified");
  const { data: orgs } = await q.order("name").limit(opts?.limit ?? 100);
  const { data: counts } = await supabase.from("public_listings").select("org_id");
  const byOrg = new Map<string, number>();
  for (const c of counts ?? []) if (c.org_id) byOrg.set(c.org_id, (byOrg.get(c.org_id) ?? 0) + 1);
  return (orgs ?? [])
    .map((o) => ({ ...o, listings: byOrg.get(o.id) ?? 0 }))
    .sort((a, b) => Number(b.status === "verified") - Number(a.status === "verified") || b.listings - a.listings);
}

export async function getFleet(slug: string) {
  const supabase = await createClient();
  const { data: org } = await supabase.from("organizations")
    .select("id, name, slug, kind, status, city:cities(name_en, name_lt, name_ru), description, founded_year, verified_at, is_demo, logo_path, website")
    .eq("slug", slug).maybeSingle();
  if (!org) return null;
  const { data: listings } = await supabase.from("public_listings").select("*").eq("org_id", org.id).order("published_at", { ascending: false });
  return { org, listings: listings ?? [] };
}

export async function getFaq(locale: string, audience?: string) {
  const supabase = await createClient();
  let q = supabase.from("faq_items").select("id, question, answer, audience").eq("locale", locale).eq("published", true).order("sort");
  if (audience) q = q.in("audience", ["all", audience]);
  const { data } = await q;
  return data ?? [];
}

export async function getPlansAndRules() {
  const supabase = await createClient();
  const [{ data: plans }, { data: rules }, { data: promos }] = await Promise.all([
    supabase.from("plans").select("*").eq("active", true).order("sort"),
    supabase.from("commission_rules").select("*"),
    supabase.from("promotion_products").select("*").eq("active", true),
  ]);
  return { plans: plans ?? [], rules: rules ?? [], promos: promos ?? [] };
}
