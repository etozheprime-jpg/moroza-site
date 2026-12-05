"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fail, zodFail, zUuid, type ActionResult } from "@/lib/action";
import { slugify } from "@/lib/domain/slug";

export async function updateProfile(input: { full_name: string; phone: string; city_id: string; locale: string; email_enabled: boolean }): Promise<ActionResult> {
  const p = z.object({
    full_name: z.string().trim().min(2).max(120),
    phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/),
    city_id: z.string(),
    locale: z.enum(["en", "lt", "ru"]),
    email_enabled: z.boolean(),
  }).safeParse(input);
  if (!p.success) return zodFail(p.error);
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub as string;
  const { error } = await supabase.from("profiles").update({
    full_name: p.data.full_name, phone: p.data.phone || null, city_id: p.data.city_id ? Number(p.data.city_id) : null, locale: p.data.locale,
  }).eq("id", uid);
  if (error) return fail(error);
  const { error: e2 } = await supabase.from("notification_preferences").upsert({ user_id: uid, email_enabled: p.data.email_enabled });
  if (e2) return fail(e2);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

export async function addSelfRole(role: "seller" | "driver"): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_self_role" as never, { p_role: role } as never);
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

export async function markNotificationsRead(ids?: string[]): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  let q = supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", claims?.claims.sub as string).is("read_at", null);
  if (ids?.length) q = q.in("id", ids);
  const { error } = await q;
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

export async function submitContact(input: { name: string; email: string; topic: string; message: string }): Promise<ActionResult> {
  const p = z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(200),
    topic: z.enum(["general", "fleet", "deal", "press"]),
    message: z.string().trim().min(10).max(4000),
  }).safeParse(input);
  if (!p.success) return zodFail(p.error);
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_contact", { p_name: p.data.name, p_email: p.data.email, p_topic: p.data.topic, p_message: p.data.message });
  if (error) return fail(error);
  return { ok: true };
}

// ───────────── organizations ─────────────
export async function createOrganization(input: Record<string, string>): Promise<ActionResult<{ id: string }>> {
  const p = z.object({
    name: z.string().trim().min(2).max(120),
    slug: z.string().trim().max(80).optional(),
    kind: z.enum(["fleet", "dealer"]),
    city_id: z.coerce.number().int().positive(),
    company_code: z.string().trim().max(20).optional(),
    vat_code: z.string().trim().max(20).optional(),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().email().max(200).optional().or(z.literal("")),
    description: z.string().max(2000).optional(),
  }).safeParse(input);
  if (!p.success) return zodFail(p.error);
  const slug = slugify(p.data.slug || p.data.name).slice(0, 60) || `fleet-${Date.now()}`;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_organization", {
    p_name: p.data.name, p_slug: slug, p_kind: p.data.kind, p_city: p.data.city_id,
    p_company_code: p.data.company_code || undefined, p_vat_code: p.data.vat_code || undefined,
    p_phone: p.data.phone || undefined, p_email: p.data.email || undefined, p_description: p.data.description ?? "",
  });
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true, data: { id: data as string } };
}

export async function updateOrganization(orgId: string, input: Record<string, string>): Promise<ActionResult> {
  const p = z.object({
    name: z.string().trim().min(2).max(120),
    company_code: z.string().trim().max(20),
    vat_code: z.string().trim().max(20),
    phone: z.string().trim().max(30),
    email: z.string().trim().max(200),
    website: z.string().trim().max(200).regex(/^(https?:\/\/[^\s]+)?$/),
    address: z.string().trim().max(200),
    description: z.string().max(2000),
    city_id: z.coerce.number().int().positive(),
  }).safeParse(input);
  if (!p.success || !zUuid.safeParse(orgId).success) return p.success ? { ok: false, error: "validation" } : zodFail(p.error);
  const supabase = await createClient();
  const { error } = await supabase.from("organizations").update({
    ...p.data, company_code: p.data.company_code || null, vat_code: p.data.vat_code || null, phone: p.data.phone || null,
    email: p.data.email || null, website: p.data.website || null, address: p.data.address || null,
  }).eq("id", orgId);
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}

export async function addMember(orgId: string, email: string, role: "manager" | "staff"): Promise<ActionResult> {
  if (!z.string().email().safeParse(email.trim()).success) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("org_add_member", { p_org: orgId, p_email: email.trim(), p_role: role });
  if (error) return fail(error);
  revalidatePath("/[locale]/app/fleet/team", "page");
  return { ok: true };
}

export async function removeMember(orgId: string, userId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("org_remove_member", { p_org: orgId, p_user: userId });
  if (error) return fail(error);
  revalidatePath("/[locale]/app/fleet/team", "page");
  return { ok: true };
}

export async function requestPlan(orgId: string, plan: string): Promise<ActionResult<{ status: string }>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("request_plan_change", { p_org: orgId, p_plan: plan });
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true, data: { status: data as string } };
}

export async function submitVerification(form: FormData): Promise<ActionResult> {
  const orgId = String(form.get("orgId"));
  if (!zUuid.safeParse(orgId).success) return { ok: false, error: "validation" };
  const note = String(form.get("note") ?? "").slice(0, 2000);
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 5);
  const supabase = await createClient();
  const paths: string[] = [];
  for (const f of files) {
    if (f.size > 10 * 1024 * 1024) return { ok: false, error: "file_too_large" };
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(f.type)) return { ok: false, error: "file_type" };
    const path = `${orgId}/${crypto.randomUUID()}-${f.name.replace(/[^\w.\-]+/g, "_").slice(-60)}`;
    const up = await supabase.storage.from("org-documents").upload(path, f, { contentType: f.type });
    if (up.error) return fail(up.error);
    paths.push(path);
  }
  const { error } = await supabase.rpc("submit_verification", { p_org: orgId, p_note: note, p_paths: paths });
  if (error) return fail(error);
  revalidatePath("/[locale]/app", "layout");
  return { ok: true };
}
