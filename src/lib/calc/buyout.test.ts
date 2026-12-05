import { describe, expect, it } from "vitest";
import { annuity, calcBuyout, ownedShare } from "./buyout";

const base = {
  priceCents: 900_000,
  downCents: 100_000,
  annualRatePct: 12,
  periods: 104,
  periodsPerYear: 52 as const,
  insuranceCents: 1_500,
  maintenanceCents: 1_000,
  platformFeeCents: 0,
};

describe("calcBuyout", () => {
  it("matches the worked example from the strategy doc (≈ €87 + €25 = €112/week)", () => {
    const r = calcBuyout(base);
    expect(r.financePart).toBeGreaterThanOrEqual(8_650);
    expect(r.financePart).toBeLessThanOrEqual(8_670);
    expect(Math.round(r.payment / 100)).toBe(112);
  });

  it("principal sums exactly to price minus down payment", () => {
    const r = calcBuyout(base);
    const principal = r.schedule.reduce((s, x) => s + x.principal, 0);
    expect(principal).toBe(800_000);
    expect(r.schedule.at(-1)!.remaining).toBe(0);
  });

  it("totals add up and overpayment is about €1,000", () => {
    const r = calcBuyout(base);
    expect(r.totals.insurance).toBe(156_000);
    expect(r.totals.maintenance).toBe(104_000);
    expect(r.totals.interest).toBeGreaterThan(98_000);
    expect(r.totals.interest).toBeLessThan(103_000);
    expect(r.totals.grand).toBe(
      r.totals.body + r.totals.down + r.totals.interest + r.totals.insurance + r.totals.maintenance,
    );
  });

  it("handles a zero interest rate", () => {
    const r = calcBuyout({ ...base, annualRatePct: 0 });
    expect(r.totals.interest).toBe(0);
    expect(annuity(1200, 0, 12)).toBe(100);
  });

  it("rejects a down payment above the price", () => {
    expect(() => calcBuyout({ ...base, downCents: 1_000_000 })).toThrow();
  });

  it("owned share grows from the down payment to 100%", () => {
    const r = calcBuyout(base);
    expect(ownedShare(r, 0)).toBeCloseTo(100_000 / 900_000, 5);
    expect(ownedShare(r, 104)).toBeCloseTo(1, 5);
    expect(ownedShare(r, 52)).toBeGreaterThan(ownedShare(r, 26));
  });
});
