// Rent-to-own (išperkamoji nuoma) maths. All amounts in integer cents.
// Payment = annuity on (price - down) + insurance + maintenance + platform fee.
//
//   W = (P - D) * r / (1 - (1 + r)^-n) + I + M + F
//
// r = annual rate / periods per year. The rounding residue goes into the last
// principal payment so that principal always sums exactly to P - D.

export interface BuyoutInput {
  priceCents: number;
  downCents: number;
  annualRatePct: number;
  periods: number;
  periodsPerYear: 52 | 12;
  insuranceCents: number;
  maintenanceCents: number;
  platformFeeCents: number;
}

export interface BuyoutRow {
  n: number;
  principal: number;
  interest: number;
  insurance: number;
  maintenance: number;
  platformFee: number;
  total: number;
  remaining: number;
}

export interface BuyoutResult {
  payment: number; // typical periodic total
  financePart: number; // principal + interest of a typical payment
  totals: {
    body: number; // principal financed (P - D)
    down: number;
    interest: number; // переплата
    insurance: number;
    maintenance: number;
    platformFee: number;
    grand: number; // everything paid incl. down
  };
  schedule: BuyoutRow[];
}

export function annuity(principalCents: number, ratePerPeriod: number, periods: number): number {
  if (periods <= 0) throw new Error("periods must be > 0");
  if (ratePerPeriod === 0) return principalCents / periods;
  return (principalCents * ratePerPeriod) / (1 - Math.pow(1 + ratePerPeriod, -periods));
}

export function calcBuyout(i: BuyoutInput): BuyoutResult {
  if (i.downCents > i.priceCents) throw new Error("down payment exceeds price");
  const body = i.priceCents - i.downCents;
  const r = i.annualRatePct / 100 / i.periodsPerYear;
  const finance = annuity(body, r, i.periods);

  const schedule: BuyoutRow[] = [];
  let remaining = body;
  let interestTotal = 0;
  for (let n = 1; n <= i.periods; n++) {
    const interest = Math.round(remaining * r);
    let principal = Math.round(finance) - interest;
    if (n === i.periods) principal = remaining; // absorb rounding residue
    remaining -= principal;
    interestTotal += interest;
    const total = principal + interest + i.insuranceCents + i.maintenanceCents + i.platformFeeCents;
    schedule.push({
      n, principal, interest,
      insurance: i.insuranceCents, maintenance: i.maintenanceCents, platformFee: i.platformFeeCents,
      total, remaining,
    });
  }

  const totals = {
    body,
    down: i.downCents,
    interest: interestTotal,
    insurance: i.insuranceCents * i.periods,
    maintenance: i.maintenanceCents * i.periods,
    platformFee: i.platformFeeCents * i.periods,
    grand: 0,
  };
  totals.grand = totals.body + totals.down + totals.interest + totals.insurance + totals.maintenance + totals.platformFee;

  return {
    payment: Math.round(finance) + i.insuranceCents + i.maintenanceCents + i.platformFeeCents,
    financePart: Math.round(finance),
    totals,
    schedule,
  };
}

/** Share of the vehicle already paid off after `paidPeriods` payments (0..1). */
export function ownedShare(result: BuyoutResult, paidPeriods: number): number {
  const priceCents = result.totals.body + result.totals.down;
  if (priceCents === 0) return 1;
  const paidPrincipal = result.schedule.slice(0, paidPeriods).reduce((s, r) => s + r.principal, 0);
  return (result.totals.down + paidPrincipal) / priceCents;
}
