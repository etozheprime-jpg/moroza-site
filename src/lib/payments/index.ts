import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "@/lib/supabase/env";

export type CheckoutInput = { obligationId: string; dealId: string; amountCents: number; currency: string; description: string; locale: string };
export type ProviderEvent = { type: "payment_succeeded" | "payment_failed" | "refunded" | "ignored"; providerRef: string; obligationId?: string; amountCents?: number; currency?: string; raw: unknown };

export interface PaymentProvider {
  id: "stripe" | "montonio";
  createCheckout(input: CheckoutInput): Promise<{ url: string; providerRef: string }>;
  /** Verifies the webhook signature and returns a normalised event. Throws when the signature is invalid. */
  parseWebhook(rawBody: string, headers: Headers): ProviderEvent;
}

/**
 * Stripe Checkout (Connect-ready). Requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET.
 * Money is collected by Stripe; MOROZA never holds customer funds. Connected-account routing
 * (transfer_data / application_fee_amount) must be enabled after legal review — see docs/payments.md.
 */
class StripeProvider implements PaymentProvider {
  id = "stripe" as const;
  constructor(private secret: string, private webhookSecret: string) {}

  async createCheckout(i: CheckoutInput) {
    const body = new URLSearchParams({
      mode: "payment",
      success_url: `${SITE_URL}/${i.locale}/app/payments?paid=1`,
      cancel_url: `${SITE_URL}/${i.locale}/app/payments`,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": i.currency.toLowerCase(),
      "line_items[0][price_data][unit_amount]": String(i.amountCents),
      "line_items[0][price_data][product_data][name]": `MOROZA ${i.description}`.slice(0, 120),
      "metadata[obligation_id]": i.obligationId,
      "metadata[deal_id]": i.dealId,
      "payment_intent_data[metadata][obligation_id]": i.obligationId,
    });
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.secret}`, "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const json = (await res.json()) as { id?: string; url?: string; error?: { message: string } };
    if (!res.ok || !json.url || !json.id) throw new Error(json.error?.message ?? "stripe_error");
    return { url: json.url, providerRef: json.id };
  }

  parseWebhook(rawBody: string, headers: Headers): ProviderEvent {
    const sig = headers.get("stripe-signature") ?? "";
    const parts = Object.fromEntries(sig.split(",").map((p) => p.split("=") as [string, string]));
    const t = parts.t;
    const v1 = sig.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
    if (!t || !v1.length) throw new Error("invalid_signature");
    if (Math.abs(Date.now() / 1000 - Number(t)) > 300) throw new Error("stale_signature");
    const expected = createHmac("sha256", this.webhookSecret).update(`${t}.${rawBody}`).digest("hex");
    const ok = v1.some((s) => s.length === expected.length && timingSafeEqual(Buffer.from(s), Buffer.from(expected)));
    if (!ok) throw new Error("invalid_signature");
    const evt = JSON.parse(rawBody) as { type: string; data: { object: Record<string, unknown> } };
    const obj = evt.data.object as { id: string; amount_total?: number; currency?: string; payment_status?: string; metadata?: Record<string, string> };
    if (evt.type === "checkout.session.completed" && obj.payment_status === "paid") {
      return { type: "payment_succeeded", providerRef: obj.id, obligationId: obj.metadata?.obligation_id, amountCents: obj.amount_total, currency: obj.currency?.toUpperCase(), raw: evt };
    }
    if (evt.type === "checkout.session.async_payment_failed") return { type: "payment_failed", providerRef: obj.id, obligationId: obj.metadata?.obligation_id, raw: evt };
    return { type: "ignored", providerRef: obj.id, raw: evt };
  }
}

/** Returns the configured provider, or null. The UI shows "not connected" when null. */
export function getPaymentProvider(): PaymentProvider | null {
  const s = process.env.STRIPE_SECRET_KEY;
  const w = process.env.STRIPE_WEBHOOK_SECRET;
  if (s && w) return new StripeProvider(s, w);
  // Montonio (bank links for the Baltics) plugs in here with the same interface once credentials exist.
  return null;
}
