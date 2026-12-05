import { describe, expect, it } from "vitest";
import { formatMoney, parseMoneyInput, centsToInput } from "./money";
import { costOfTerms, diffTerms } from "./cost";
import { obligationState, timelineProgress } from "./deal";
import { idFromSlug, listingSlug, slugify } from "./slug";

describe("money", () => {
  it("parses inputs to integer cents", () => {
    expect(parseMoneyInput("140")).toBe(14000);
    expect(parseMoneyInput("140,5")).toBe(14050);
    expect(parseMoneyInput("1 200.99")).toBe(120099);
    expect(parseMoneyInput("-5")).toBeNull();
    expect(parseMoneyInput("1.234")).toBeNull();
    expect(parseMoneyInput("")).toBeNull();
  });
  it("round-trips", () => {
    expect(centsToInput(14050)).toBe("140.50");
    expect(centsToInput(14000)).toBe("140");
  });
  it("formats", () => {
    expect(formatMoney(14000, "en")).toContain("140");
    expect(formatMoney(null)).toBe("—");
  });
});

describe("costOfTerms", () => {
  // matches the SQL trigger test: 140 €/week, 4 weeks, 10 €/week insurance, 20 € once, 200 € deposit
  const rent = {
    offer_type: "rent" as const, currency: "EUR", billing_period: "week" as const, price_cents: 14000, term_periods: 8,
    deposit_cents: 20000,
    extra_fees: [{ label: "Insurance", cents: 1000, period: "week" as const }, { label: "Cleaning", cents: 2000, period: "once" as const }],
  };
  it("rent: deposit is separate, extras included", () => {
    const c = costOfTerms(rent);
    expect(c.deposit).toBe(20000);
    expect(c.upfront).toBe(20000 + 14000 + 2000);
    expect(c.monthlyEquivalent).toBe(60667 + 4333);
    expect(c.totalCost).toBe(14000 * 8 + 2000 + Math.round(4333 * (56 / 30)));
    expect(c.totalWithDeposit).toBe(c.totalCost + 20000);
  });
  it("rent to own: down + installments + buyout", () => {
    const c = costOfTerms({
      offer_type: "rent_to_own", currency: "EUR", installment_cents: 16000, installment_period: "week", term_count: 78,
      down_payment_cents: 100000, buyout_price_cents: 100, deposit_cents: 20000,
    });
    expect(c.totalCost).toBe(100000 + 16000 * 78 + 100);
    expect(c.upfront).toBe(20000 + 100000 + 16000);
    expect(c.buyout).toBe(100);
  });
  it("sale", () => {
    expect(costOfTerms({ offer_type: "sale", currency: "EUR", sale_price_cents: 799000 }).totalCost).toBe(799000);
  });
  it("diff", () => {
    expect(diffTerms(rent, { ...rent, price_cents: 13000 }).map((d) => d.key)).toEqual(["price_cents"]);
  });
});

describe("deal", () => {
  it("timeline", () => {
    expect(timelineProgress({ status: "requested", current_version: null, pending_version: 1 })).toBe(1);
    expect(timelineProgress({ status: "active", current_version: 2, pending_version: null })).toBe(7);
    expect(timelineProgress({ status: "rejected", current_version: null, pending_version: null })).toBe(0);
  });
  it("obligation state never calls an off-platform receipt 'paid'", () => {
    const o = { amount_cents: 14000, due_date: "2026-12-01", cancelled_at: null };
    expect(obligationState(o, 0, 14000, "2026-12-05")).toBe("reported");
    expect(obligationState(o, 14000, 0, "2026-12-05")).toBe("paid");
    expect(obligationState(o, 0, 0, "2026-12-05")).toBe("overdue");
    expect(obligationState({ ...o, due_date: "2026-12-07" }, 0, 0, "2026-12-05")).toBe("due_soon");
    expect(obligationState(o, 0, 5000, "2026-12-05")).toBe("partial");
  });
});

describe("slug", () => {
  it("transliterates and parses ids", () => {
    expect(slugify("Šiaurės Auto")).toBe("siaures-auto");
    expect(slugify("Аренда авто")).toBe("arenda-avto");
    const id = "6f9619ff-8b86-4011-b42d-00c04fc964ff";
    expect(idFromSlug(listingSlug({ id, title: "Toyota Prius, 2017" }))).toBe(id);
    expect(idFromSlug("nope")).toBeNull();
  });
});
