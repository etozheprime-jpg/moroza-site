"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fail, zUuid, type ActionResult } from "@/lib/action";
import { parseMoneyInput } from "@/lib/domain/money";

const done = () => { revalidatePath("/[locale]/admin", "layout"); return { ok: true } as const; };

export async function moderateListing(id: string, approve: boolean, reason?: string): Promise<ActionResult> {
  if (!zUuid.safeParse(id).success) return { ok: false, error: "validation" };
  if (!approve && !reason?.trim()) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_moderate_listing", { p_listing: id, p_approve: approve, p_reason: reason?.slice(0, 500) });
  return error ? fail(error) : done();
}

export async function reviewVerification(id: string, approve: boolean, note?: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_review_verification", { p_request: id, p_approve: approve, p_note: note?.slice(0, 500) });
  return error ? fail(error) : done();
}

export async function verificationDocUrl(path: string): Promise<ActionResult<{ url: string }>> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from("org-documents").createSignedUrl(path, 300);
  if (error || !data) return fail(error ?? "forbidden");
  return { ok: true, data: { url: data.signedUrl } };
}

export async function setOrgStatus(id: string, status: "verified" | "suspended" | "unverified"): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_org_status", { p_org: id, p_status: status });
  return error ? fail(error) : done();
}

export async function blockUser(id: string, block: boolean, reason?: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_block_user", { p_user: id, p_block: block, p_reason: reason?.slice(0, 300) });
  return error ? fail(error) : done();
}

export async function setAdminRole(id: string, role: string): Promise<ActionResult> {
  const r = z.enum(["super_admin", "admin", "moderator", "support", "finance_manager", ""]).safeParse(role);
  if (!r.success) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_admin_role", { p_user: id, p_role: (r.data || null) as never });
  return error ? fail(error) : done();
}

export async function updateCommission(offer: "rent" | "rent_to_own" | "sale", ratePct: string, fixed: string, cap: string): Promise<ActionResult> {
  const rate = Number(ratePct.replace(",", "."));
  if (!Number.isFinite(rate) || rate < 0 || rate > 50) return { ok: false, error: "validation" };
  const fixedC = fixed.trim() ? parseMoneyInput(fixed) : 0;
  const capC = cap.trim() ? parseMoneyInput(cap) : null;
  if (fixedC == null || (cap.trim() && capC == null)) return { ok: false, error: "invalid_amount" };
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { error } = await supabase.from("commission_rules").update({
    rate_bp: Math.round(rate * 100), fixed_cents: fixedC, cap_cents: capC, updated_by: claims?.claims.sub as string, updated_at: new Date().toISOString(),
  }).eq("offer_type", offer);
  return error ? fail(error) : done();
}

export async function updatePlan(code: string, input: { price: string; max_listings: string; max_members: string; active: boolean }): Promise<ActionResult> {
  const price = parseMoneyInput(input.price);
  const ml = Number(input.max_listings), mm = Number(input.max_members);
  if (price == null || !Number.isInteger(ml) || ml < 1 || !Number.isInteger(mm) || mm < 1) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.from("plans").update({ price_cents: price, max_listings: ml, max_members: mm, active: input.active }).eq("code", code);
  return error ? fail(error) : done();
}

export async function updatePromoProduct(code: string, price: string, days: string, active: boolean): Promise<ActionResult> {
  const p = parseMoneyInput(price);
  const d = Number(days);
  if (p == null || !Number.isInteger(d) || d < 1) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.from("promotion_products").update({ price_cents: p, duration_days: d, active }).eq("code", code);
  return error ? fail(error) : done();
}

export async function setSubscription(orgId: string, plan: string, status: "active" | "pending_payment" | "past_due" | "canceled"): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_subscription", { p_org: orgId, p_plan: plan, p_status: status });
  return error ? fail(error) : done();
}

export async function updateReport(id: string, status: "open" | "in_review" | "resolved" | "dismissed", resolution?: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_report", { p_report: id, p_status: status, p_resolution: resolution?.slice(0, 1000) });
  return error ? fail(error) : done();
}

export async function saveFaq(input: { id?: string; locale: string; audience: string; question: string; answer: string; sort: number; published: boolean }): Promise<ActionResult> {
  const p = z.object({
    id: zUuid.optional(), locale: z.enum(["en", "lt", "ru"]), audience: z.enum(["all", "driver", "fleet", "seller"]),
    question: z.string().trim().min(3).max(300), answer: z.string().trim().min(3).max(3000), sort: z.number().int(), published: z.boolean(),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { id, ...row } = p.data;
  const { error } = id ? await supabase.from("faq_items").update(row).eq("id", id) : await supabase.from("faq_items").insert(row);
  return error ? fail(error) : done();
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("faq_items").delete().eq("id", id);
  return error ? fail(error) : done();
}
