"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fail, zodFail, zUuid, type ActionResult } from "@/lib/action";
import { parseMoneyInput } from "@/lib/domain/money";

const moneyOpt = z.string().optional().transform((s, ctx) => {
  if (!s || !s.trim()) return null;
  const v = parseMoneyInput(s);
  if (v == null) { ctx.addIssue({ code: "custom", message: "invalid_amount" }); return z.NEVER; }
  return v;
});
const intOpt = (min: number, max: number) => z.string().optional().transform((s, ctx) => {
  if (!s || !s.trim()) return null;
  const n = Number(s);
  if (!Number.isInteger(n) || n < min || n > max) { ctx.addIssue({ code: "custom", message: "invalid" }); return z.NEVER; }
  return n;
});

const listingSchema = z.object({
  listingId: zUuid.optional(),
  vehicleId: zUuid.optional(),
  orgId: zUuid.optional(),
  make: z.string().trim().min(1).max(40),
  model: z.string().trim().min(1).max(60),
  year: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
  mileage_km: z.coerce.number().int().min(0).max(2_000_000),
  fuel: z.enum(["petrol", "diesel", "hybrid", "plug_in_hybrid", "electric", "lpg"]),
  gearbox: z.enum(["automatic", "manual"]),
  body: z.string().max(30).optional(),
  seats: intOpt(1, 9),
  color: z.string().max(30).optional(),
  plate: z.string().trim().max(12).optional(),
  vin: z.string().trim().toUpperCase().regex(/^([A-HJ-NPR-Z0-9]{17})?$/).optional(),
  city_id: z.coerce.number().int().positive(),
  offer_type: z.enum(["rent", "rent_to_own", "sale"]),
  title: z.string().trim().min(3).max(140),
  description: z.string().max(4000).default(""),
  price_day: moneyOpt, price_week: moneyOpt, price_month: moneyOpt,
  min_term_days: intOpt(1, 3650),
  deposit: moneyOpt, down_payment: moneyOpt, installment: moneyOpt,
  installment_period: z.enum(["day", "week", "month"]).optional().or(z.literal("")),
  term_count: intOpt(1, 520),
  buyout_price: moneyOpt, residual: moneyOpt, sale_price: moneyOpt,
  mileage_limit_km_week: intOpt(0, 100000), excess_km: moneyOpt,
  includes: z.object({ commercial_insurance: z.boolean(), maintenance: z.boolean(), tyres: z.boolean(), roadside: z.boolean() }),
  extra_fees: z.array(z.object({ label: z.string().trim().min(1).max(80), amount: z.string(), period: z.enum(["once", "week", "month"]) })).max(10),
  deposit_return_terms: z.string().max(2000).default(""),
  return_terms: z.string().max(2000).default(""),
  available_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  submit: z.boolean(),
});
export type ListingFormInput = z.input<typeof listingSchema>;

export async function saveListing(input: ListingFormInput): Promise<ActionResult<{ id: string }>> {
  const p = listingSchema.safeParse(input);
  if (!p.success) return zodFail(p.error);
  const v = p.data;
  const fields: Record<string, string> = {};
  if (v.offer_type === "rent" && v.price_week == null && v.price_month == null && v.price_day == null) fields.price_week = "required";
  if (v.offer_type === "rent_to_own") {
    if (v.installment == null) fields.installment = "required";
    if (!v.installment_period) fields.installment_period = "required";
    if (v.term_count == null) fields.term_count = "required";
  }
  if (v.offer_type === "sale" && v.sale_price == null) fields.sale_price = "required";
  if (v.offer_type !== "sale" && v.submit && !v.deposit_return_terms.trim() && (v.deposit ?? 0) > 0) fields.deposit_return_terms = "required";
  const extras = [];
  for (const [i, e] of v.extra_fees.entries()) {
    const c = parseMoneyInput(e.amount);
    if (c == null) fields[`extra_fees.${i}.amount`] = "invalid_amount"; else extras.push({ label: e.label, cents: c, period: e.period });
  }
  if (Object.keys(fields).length) return { ok: false, error: "validation", fields };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub as string | undefined;
  if (!uid) return { ok: false, error: "not_authenticated" };

  const vehicle = {
    make: v.make, model: v.model, year: v.year, mileage_km: v.mileage_km, fuel: v.fuel, gearbox: v.gearbox,
    body: v.body || null, seats: v.seats, color: v.color || null, city_id: v.city_id,
  };
  let vehicleId = v.vehicleId;
  if (vehicleId) {
    const { error } = await supabase.from("vehicles").update(vehicle).eq("id", vehicleId);
    if (error) return fail(error);
  } else {
    const { data, error } = await supabase.from("vehicles")
      .insert({ ...vehicle, org_id: v.orgId ?? null, owner_user_id: v.orgId ? null : uid }).select("id").single();
    if (error) return fail(error);
    vehicleId = data.id;
  }
  if (v.plate || v.vin) {
    const { error } = await supabase.from("vehicle_private").upsert({ vehicle_id: vehicleId!, plate: v.plate || null, vin: v.vin || null });
    if (error) return fail(error);
  }

  const listing = {
    vehicle_id: vehicleId!, offer_type: v.offer_type, title: v.title, description: v.description, city_id: v.city_id,
    price_day_cents: v.offer_type === "rent" ? v.price_day : null,
    price_week_cents: v.offer_type === "rent" ? v.price_week : null,
    price_month_cents: v.offer_type === "rent" ? v.price_month : null,
    min_term_days: v.offer_type === "rent" ? v.min_term_days : null,
    deposit_cents: v.offer_type === "sale" ? 0 : v.deposit ?? 0,
    down_payment_cents: v.offer_type === "rent_to_own" ? v.down_payment : null,
    installment_cents: v.offer_type === "rent_to_own" ? v.installment : null,
    installment_period: v.offer_type === "rent_to_own" && v.installment_period ? v.installment_period : null,
    term_count: v.offer_type === "rent_to_own" ? v.term_count : null,
    buyout_price_cents: v.offer_type === "rent_to_own" ? v.buyout_price : null,
    residual_cents: v.offer_type === "rent_to_own" ? v.residual : null,
    sale_price_cents: v.offer_type === "sale" ? v.sale_price : null,
    mileage_limit_km_week: v.offer_type === "sale" ? null : v.mileage_limit_km_week,
    excess_km_cents: v.offer_type === "sale" ? null : v.excess_km,
    includes: v.offer_type === "sale" ? {} : v.includes,
    extra_fees: extras,
    deposit_return_terms: v.deposit_return_terms, return_terms: v.return_terms,
    available_from: v.available_from || null,
    status: (v.submit ? "pending" : "draft") as "pending" | "draft",
  };
  let listingId = v.listingId;
  if (listingId) {
    const { error } = await supabase.from("listings").update(listing).eq("id", listingId);
    if (error) return fail(error);
  } else {
    const { data, error } = await supabase.from("listings").insert({ ...listing, created_by: uid }).select("id").single();
    if (error) return fail(error);
    listingId = data.id;
  }
  revalidatePath("/[locale]/app", "layout");
  return { ok: true, data: { id: listingId! } };
}

export async function setListingStatus(listingId: string, status: "archived" | "draft"): Promise<ActionResult> {
  if (!zUuid.safeParse(listingId).success) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.from("listings").update({ status }).eq("id", listingId);
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

export async function deleteListing(listingId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("listings").delete().eq("id", listingId);
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

const IMG = ["image/jpeg", "image/png", "image/webp"];
export async function uploadPhotos(form: FormData): Promise<ActionResult> {
  const listingId = String(form.get("listingId"));
  if (!zUuid.safeParse(listingId).success) return { ok: false, error: "validation" };
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 12);
  const supabase = await createClient();
  const { count } = await supabase.from("listing_photos").select("id", { count: "exact", head: true }).eq("listing_id", listingId);
  let pos = count ?? 0;
  for (const f of files) {
    if (f.size > 8 * 1024 * 1024) return { ok: false, error: "file_too_large" };
    if (!IMG.includes(f.type)) return { ok: false, error: "file_type" };
    const path = `${listingId}/${crypto.randomUUID()}.${f.type.split("/")[1]}`;
    const up = await supabase.storage.from("listing-photos").upload(path, f, { contentType: f.type });
    if (up.error) return fail(up.error);
    const url = supabase.storage.from("listing-photos").getPublicUrl(path).data.publicUrl;
    const { error } = await supabase.from("listing_photos").insert({ listing_id: listingId, url, position: pos++ });
    if (error) return fail(error);
  }
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

export async function deletePhoto(photoId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("listing_photos").delete().eq("id", photoId);
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

export async function toggleFavorite(listingId: string): Promise<ActionResult<{ saved: boolean }>> {
  if (!zUuid.safeParse(listingId).success) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub as string | undefined;
  if (!uid) return { ok: false, error: "not_authenticated" };
  const { data: existing } = await supabase.from("favorites").select("listing_id").eq("user_id", uid).eq("listing_id", listingId).maybeSingle();
  if (existing) {
    await supabase.from("favorites").delete().eq("user_id", uid).eq("listing_id", listingId);
    revalidatePath("/[locale]/app/favorites", "page");
    return { ok: true, data: { saved: false } };
  }
  const { error } = await supabase.from("favorites").insert({ user_id: uid, listing_id: listingId });
  if (error) return fail(error);
  revalidatePath("/[locale]/app/favorites", "page");
  return { ok: true, data: { saved: true } };
}

export async function reportListing(listingId: string, reason: string, details: string): Promise<ActionResult> {
  const r = z.enum(["misleading_price", "hidden_fees", "fraud", "wrong_info", "behaviour", "other"]).safeParse(reason);
  if (!r.success || !zUuid.safeParse(listingId).success) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_report", { p_target_type: "listing", p_target: listingId, p_reason: r.data, p_details: details.slice(0, 2000) });
  if (error) return fail(error);
  return { ok: true };
}

export async function trackView(listingId: string) {
  if (!zUuid.safeParse(listingId).success) return;
  const supabase = await createClient();
  await supabase.rpc("track_listing_view", { p_listing: listingId });
}

/** Creates a promotion order in "pending_payment". It becomes active only after payment is confirmed. */
export async function requestPromotion(listingId: string, product: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: p } = await supabase.from("promotion_products").select("price_cents").eq("code", product).eq("active", true).maybeSingle();
  if (!p) return { ok: false, error: "validation" };
  const { error } = await supabase.from("promotions").insert({
    product_code: product, listing_id: listingId, price_cents: p.price_cents, created_by: claims?.claims.sub as string,
  });
  if (error) return fail(error);
  return { ok: true, message: "promoteNotConnected" };
}
