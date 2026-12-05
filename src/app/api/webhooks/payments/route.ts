import { NextResponse } from "next/server";
import { getPaymentProvider } from "@/lib/payments";
import { createServiceClient } from "@/lib/supabase/admin";

/** Payment provider webhook. A payment is marked "succeeded" ONLY here, after the signature is verified. */
export async function POST(request: Request) {
  const provider = getPaymentProvider();
  const db = createServiceClient();
  if (!provider || !db) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const raw = await request.text();
  let evt;
  try {
    evt = provider.parseWebhook(raw, request.headers);
  } catch {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }
  if (evt.type === "ignored") return NextResponse.json({ received: true });
  const { error } = await db.rpc("record_provider_payment" as never, {
    p_provider: provider.id,
    p_provider_ref: evt.providerRef,
    p_obligation: evt.obligationId ?? null,
    p_amount: evt.amountCents ?? 0,
    p_currency: evt.currency ?? "EUR",
    p_status: evt.type === "payment_succeeded" ? "succeeded" : evt.type === "refunded" ? "refunded" : "failed",
    p_raw: evt.raw as never,
  } as never);
  if (error) return NextResponse.json({ error: "record_failed" }, { status: 500 });
  return NextResponse.json({ received: true });
}
