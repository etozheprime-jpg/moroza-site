export type OfferType = "rent" | "rent_to_own" | "sale";
export type BillingPeriod = "day" | "week" | "month";
export type ExtraFee = { label: string; cents: number; period: "once" | "week" | "month" };
export type Includes = { commercial_insurance?: boolean; maintenance?: boolean; tyres?: boolean; roadside?: boolean };
export type DealStatus =
  | "requested" | "received" | "terms_proposed" | "documents_ready" | "confirmed"
  | "active" | "completed" | "rejected" | "cancelled";

export type Terms = {
  offer_type: OfferType;
  currency: string;
  billing_period?: BillingPeriod;
  price_cents?: number;
  term_periods?: number;
  deposit_cents?: number;
  down_payment_cents?: number;
  installment_cents?: number;
  installment_period?: BillingPeriod;
  term_count?: number;
  buyout_price_cents?: number;
  residual_cents?: number;
  sale_price_cents?: number;
  mileage_limit_km_week?: number;
  excess_km_cents?: number;
  includes?: Includes;
  extra_fees?: ExtraFee[];
  deposit_return_terms?: string;
  return_terms?: string;
  start_date?: string;
};
