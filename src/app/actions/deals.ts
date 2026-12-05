"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fail, zodFail, zUuid, type ActionResult } from "@/lib/action";
import { parseMoneyInput } from "@/lib/domain/money";
import { getPaymentProvider } from "@/lib/payments";

const revalidateDeal = (number?: string) => {
  revalidatePath("/[locale]/app", "layout");
  if (number) revalidatePath(`/[locale]/app/deals/${number}`, "page");
};

export async function requestDeal(input: { listingId: string; message: string; start?: string; weeks?: number }): Promise<ActionResult<{ number: string }>> {
  const p = z.object({
    listingId: zUuid,
    message: z.string().max(2000),
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
    weeks: z.number().int().min(1).max(520).optional(),
  }).safeParse(input);
  if (!p.success) return zodFail(p.error);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("request_deal", {
    p_listing: p.data.listingId, p_message: p.data.message,
    p_desired_start: p.data.start || undefined, p_term_weeks: p.data.weeks,
  });
  if (error) return fail(error);
  revalidateDeal();
  return { ok: true, data: { number: data as string } };
}

type Simple = "deal_mark_received" | "deal_set_documents_ready" | "deal_complete";
export async function dealAction(name: Simple, dealId: string, number: string): Promise<ActionResult> {
  if (!zUuid.safeParse(dealId).success) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.rpc(name, { p_deal: dealId });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

export async function activateDeal(dealId: string, number: string, start: string): Promise<ActionResult> {
  if (!zUuid.safeParse(dealId).success || !/^\d{4}-\d{2}-\d{2}$/.test(start)) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("deal_activate", { p_deal: dealId, p_start: start });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

export async function cancelDeal(dealId: string, number: string, reason: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("deal_cancel", { p_deal: dealId, p_reason: reason.slice(0, 1000) });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

export async function confirmTerms(dealId: string, number: string, version: number): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("deal_confirm_terms", { p_deal: dealId, p_version: version });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

export async function declineTerms(dealId: string, number: string, version: number, reason: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("deal_decline_terms", { p_deal: dealId, p_version: version, p_reason: reason.slice(0, 1000) });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

const money = z.string().transform((s, ctx) => {
  if (s.trim() === "") return undefined;
  const v = parseMoneyInput(s);
  if (v == null) { ctx.addIssue({ code: "custom", message: "invalid_amount" }); return z.NEVER; }
  return v;
});
const termsSchema = z.object({
  price: money.optional(), billing_period: z.enum(["day", "week", "month"]).optional(), term_periods: z.coerce.number().int().min(1).max(1000).optional(),
  deposit: money.optional(), down_payment: money.optional(), installment: money.optional(),
  installment_period: z.enum(["day", "week", "month"]).optional(), term_count: z.coerce.number().int().min(1).max(520).optional(),
  buyout_price: money.optional(), sale_price: money.optional(),
  mileage_limit_km_week: z.string().optional(), excess_km: money.optional(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  extra_fees: z.array(z.object({ label: z.string().trim().min(1).max(80), amount: z.string(), period: z.enum(["once", "week", "month"]) })).max(10),
  includes: z.object({ commercial_insurance: z.boolean(), maintenance: z.boolean(), tyres: z.boolean(), roadside: z.boolean() }),
  deposit_return_terms: z.string().max(2000).optional(), return_terms: z.string().max(2000).optional(),
});
export type TermsFormInput = z.input<typeof termsSchema>;

export async function proposeTerms(dealId: string, number: string, input: TermsFormInput, reason: string): Promise<ActionResult<{ version: number }>> {
  const p = termsSchema.safeParse(input);
  if (!p.success) return zodFail(p.error);
  const t = p.data;
  const extras = [];
  for (const e of t.extra_fees) {
    const c = parseMoneyInput(e.amount);
    if (c == null) return { ok: false, error: "invalid_amount" };
    extras.push({ label: e.label, cents: c, period: e.period });
  }
  const km = t.mileage_limit_km_week?.trim() ? Number(t.mileage_limit_km_week) : undefined;
  const terms = Object.fromEntries(Object.entries({
    price_cents: t.price, billing_period: t.billing_period, term_periods: t.term_periods, deposit_cents: t.deposit,
    down_payment_cents: t.down_payment, installment_cents: t.installment, installment_period: t.installment_period,
    term_count: t.term_count, buyout_price_cents: t.buyout_price, sale_price_cents: t.sale_price,
    mileage_limit_km_week: Number.isFinite(km) ? km : undefined, excess_km_cents: t.excess_km,
    start_date: t.start_date || undefined, extra_fees: extras, includes: t.includes,
    deposit_return_terms: t.deposit_return_terms, return_terms: t.return_terms,
  }).filter(([, v]) => v !== undefined));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("deal_propose_terms", { p_deal: dealId, p_terms: terms, p_reason: reason.slice(0, 1000) });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true, data: { version: data as number } };
}

export async function sendMessage(dealId: string, number: string, body: string, isAgreement: boolean): Promise<ActionResult> {
  const text = body.trim();
  if (!text || text.length > 4000) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { error } = await supabase.from("deal_messages").insert({ deal_id: dealId, sender_id: claims?.claims.sub as string, body: text, is_agreement: isAgreement });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

const DOC_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
export async function uploadDocument(form: FormData): Promise<ActionResult> {
  const dealId = String(form.get("dealId"));
  const number = String(form.get("number"));
  const kind = String(form.get("kind") ?? "other");
  const file = form.get("file");
  if (!zUuid.safeParse(dealId).success || !(file instanceof File)) return { ok: false, error: "validation" };
  if (file.size > 10 * 1024 * 1024) return { ok: false, error: "file_too_large" };
  if (!DOC_TYPES.includes(file.type)) return { ok: false, error: "file_type" };
  if (!["contract", "handover_act", "return_act", "invoice", "insurance", "other"].includes(kind)) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
  const path = `${dealId}/${crypto.randomUUID()}-${safeName}`;
  const up = await supabase.storage.from("deal-documents").upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) return fail(up.error);
  const { error } = await supabase.from("deal_documents").insert({
    deal_id: dealId, uploaded_by: claims?.claims.sub as string, storage_path: path, file_name: file.name.slice(0, 200),
    mime_type: file.type, size_bytes: file.size, kind,
  });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

/** Short-lived signed URL; storage RLS checks that the caller is a party. */
export async function documentUrl(path: string): Promise<ActionResult<{ url: string }>> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from("deal-documents").createSignedUrl(path, 300);
  if (error || !data) return fail(error ?? "forbidden");
  return { ok: true, data: { url: data.signedUrl } };
}

export async function recordReceipt(input: { obligationId: string; number: string; amount: string; date: string; method: string; note: string }): Promise<ActionResult> {
  const cents = parseMoneyInput(input.amount);
  if (cents == null || cents <= 0) return { ok: false, error: "invalid_amount" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return { ok: false, error: "invalid_date" };
  if (!["bank_transfer", "cash", "card_terminal", "other"].includes(input.method)) return { ok: false, error: "validation" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("record_offplatform_receipt", {
    p_obligation: input.obligationId, p_amount: cents, p_received_on: input.date, p_method: input.method, p_note: input.note.slice(0, 500),
  });
  if (error) return fail(error);
  revalidateDeal(input.number);
  return { ok: true };
}

export async function respondReceipt(receiptId: string, number: string, confirm: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_offplatform_receipt", { p_receipt: receiptId, p_confirm: confirm });
  if (error) return fail(error);
  revalidateDeal(number);
  return { ok: true };
}

/** Online payment for one obligation. Returns not_configured until a provider is connected — never simulates success. */
export async function payObligation(obligationId: string, locale: string): Promise<ActionResult<{ url: string }>> {
  if (!zUuid.safeParse(obligationId).success) return { ok: false, error: "validation" };
  const provider = getPaymentProvider();
  if (!provider) return { ok: false, error: "not_configured" };
  const supabase = await createClient();
  const { data: o } = await supabase.from("payment_obligations").select("id, deal_id, amount_cents, currency, description").eq("id", obligationId).maybeSingle();
  if (!o) return { ok: false, error: "forbidden" };
  try {
    const session = await provider.createCheckout({ obligationId: o.id, dealId: o.deal_id, amountCents: o.amount_cents, currency: o.currency, description: o.description, locale });
    return { ok: true, data: { url: session.url } };
  } catch (e) {
    return fail(e);
  }
}
