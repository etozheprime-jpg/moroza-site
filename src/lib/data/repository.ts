// Data access. Today it reads the in-memory demo data; later the same
// functions query Supabase. Pages and components only import from here.
import { calcBuyout } from "@/lib/calc/buyout";
import { cities, listings, organizations, vehicles } from "./mock";
import type {
  CatalogFilter, City, DealMode, ListingOffer, ListingView, Organization, Segment,
} from "./types";

export const DATA_SOURCE = "mock" as const;

function view(listingId: string): ListingView | null {
  const listing = listings.find((l) => l.id === listingId);
  if (!listing) return null;
  const vehicle = vehicles.find((v) => v.id === listing.vehicleId)!;
  const org = organizations.find((o) => o.id === listing.orgId)!;
  const city = cities.find((c) => c.id === vehicle.cityId)!;
  return { listing, vehicle, org, city };
}

export function allListings(): ListingView[] {
  return listings.filter((l) => l.status === "active").map((l) => view(l.id)!);
}

export function listingBySlug(slug: string): ListingView | null {
  const v = vehicles.find((x) => x.slug === slug);
  if (!v) return null;
  const l = listings.find((x) => x.vehicleId === v.id);
  return l ? view(l.id) : null;
}

export const allCities = (): City[] => cities;
export const allOrganizations = (): Organization[] => organizations;
export const topFleets = (n = 3): Organization[] =>
  [...organizations].filter((o) => o.type === "fleet").sort((a, b) => b.trust.score - a.trust.score).slice(0, n);

/** Periodic all-in amount the client pays for an offer (cents). */
export function offerPeriodicCents(o: ListingOffer): number {
  if (o.mode === "rent_to_own" && o.buyout) {
    const b = o.buyout;
    return calcBuyout({
      priceCents: b.price.cents,
      downCents: b.downPayment.cents,
      annualRatePct: b.annualRatePct,
      periods: b.periods,
      periodsPerYear: o.period === "week" ? 52 : 12,
      insuranceCents: b.insurancePerPeriod.cents,
      maintenanceCents: b.maintenancePerPeriod.cents,
      platformFeeCents: b.platformFeePerPeriod.cents,
    }).payment;
  }
  return o.price.cents;
}

export function offersFor(lv: ListingView, segment?: Segment, mode?: DealMode): ListingOffer[] {
  return lv.listing.offers.filter(
    (o) => (!mode || o.mode === mode) && (!segment || o.segment === segment || o.mode === "sale"),
  );
}

/** The offer shown on a catalog card for the chosen segment/mode. */
export function headlineOffer(lv: ListingView, segment: Segment, mode?: DealMode): ListingOffer | null {
  const order: DealMode[] = mode ? [mode] : ["rent", "rent_to_own", "sale"];
  for (const m of order) {
    const o = offersFor(lv, segment, m).find((x) => x.mode === "sale" || x.segment === segment);
    if (o) return o;
  }
  return null;
}

export function filterCatalog(items: ListingView[], f: CatalogFilter): ListingView[] {
  const segment = f.segment ?? "taxi";
  let out = items.filter((lv) => {
    if (segment === "taxi" && !lv.vehicle.tags.includes("taxi_approved")) return false;
    if (segment === "private" && !lv.listing.offers.some((o) => o.segment === "private")) return false;
    const offer = headlineOffer(lv, segment, f.mode);
    if (!offer) return false;
    if (f.cityId && lv.vehicle.cityId !== f.cityId) return false;
    if (f.fuel && lv.vehicle.fuel !== f.fuel && !(f.fuel === "lpg" && lv.vehicle.fuel === "hybrid_lpg")) return false;
    if (f.rideApp && !lv.vehicle.rideApps.includes(f.rideApp)) return false;
    if (f.maxPrice && offer.mode !== "sale" && offerPeriodicCents(offer) > f.maxPrice * 100) return false;
    return true;
  });
  const price = (lv: ListingView) => offerPeriodicCents(headlineOffer(lv, segment, f.mode)!);
  switch (f.sort ?? "new") {
    case "price_asc": out = out.sort((a, b) => price(a) - price(b)); break;
    case "price_desc": out = out.sort((a, b) => price(b) - price(a)); break;
    case "trust": out = out.sort((a, b) => b.org.trust.score - a.org.trust.score); break;
    default: out = out.sort((a, b) => b.vehicle.publishedAt.localeCompare(a.vehicle.publishedAt));
  }
  return out;
}

/** Transparency badges, derived by rules — never set by hand. */
export type BadgeKey = "vin_verified" | "taxi_allowed" | "no_hidden_fees" | "investable" | "checked" | "deposit_fast";
export function badgesFor(lv: ListingView): BadgeKey[] {
  const b: BadgeKey[] = [];
  if (lv.vehicle.vinVerified) b.push("vin_verified");
  const taxiInsured = lv.listing.offers.some((o) => o.segment === "taxi" && o.insurance === "taxi_commercial");
  if (lv.vehicle.tags.includes("taxi_approved") && taxiInsured) b.push("taxi_allowed");
  if (lv.listing.offers.every((o) => o.mode === "sale" || o.fees.length > 0)) b.push("no_hidden_fees");
  if (lv.vehicle.checked) b.push("checked");
  if (lv.org.depositReturnDays <= 7 && lv.listing.offers.some((o) => o.deposit)) b.push("deposit_fast");
  if (lv.vehicle.investable) b.push("investable");
  return b;
}
