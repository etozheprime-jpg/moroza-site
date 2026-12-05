// Domain types. They mirror supabase/migrations/0001_init.sql so that the
// mock repository can be swapped for a Supabase one without touching the UI.
// Money is always integer cents + ISO currency code.

export type CountryCode = "LT" | "LV" | "EE" | "PL" | "DE";
export type Currency = "EUR" | "PLN";
export type Segment = "taxi" | "private";
export type DealMode = "rent" | "rent_to_own" | "sale";
export type PricePeriod = "day" | "week" | "month" | "once";
export type Fuel = "hybrid" | "lpg" | "petrol" | "diesel" | "ev" | "hybrid_lpg";
export type Gearbox = "auto" | "manual";
export type VehicleTag = "taxi_approved" | "private" | "lpg" | "hybrid" | "ev" | "family";
export type RideApp = "bolt" | "uber" | "forus";

export type Money = { cents: number; currency: Currency };

export interface City {
  id: string;
  country: CountryCode;
  slug: string;
  name: { lt: string; ru: string; en: string };
}

export interface TrustScore {
  score: number; // 0..100
  components: { key: string; weight: number; value: number }[];
  calculatedAt: string;
}

export interface Organization {
  id: string;
  type: "fleet" | "dealer" | "private_seller";
  name: string;
  country: CountryCode;
  cityId: string;
  founding: boolean; // «парк-основатель»
  carsTotal: number;
  depositReturnDays: number; // contractual deposit return deadline
  avgResponseHours: number;
  trust: TrustScore;
}

export interface VehicleEvent {
  at: string; // ISO date
  type: "purchase" | "inspection" | "service" | "handover" | "return" | "accident" | "mode_change" | "mileage";
  odometerKm?: number;
  note: { lt: string; ru: string; en: string };
}

export interface Vehicle {
  id: string;
  slug: string;
  vin: string; // masked for public: last 6 shown
  make: string;
  model: string;
  year: number;
  fuel: Fuel;
  gearbox: Gearbox;
  seats: number;
  color: string; // hex, used for the placeholder illustration
  bodyType: "sedan" | "hatchback" | "suv" | "wagon" | "liftback";
  consumption: string; // e.g. "4.1 l/100 km"
  odometerKm: number;
  tags: VehicleTag[];
  rideApps: RideApp[];
  operatorOrgId: string;
  cityId: string;
  vinVerified: boolean;
  checked: boolean; // MOROZA Checked inspection
  investable: boolean;
  publishedAt: string;
  events: VehicleEvent[];
  trust: TrustScore;
}

export interface BuyoutTerms {
  price: Money; // vehicle price (тело)
  downPayment: Money;
  annualRatePct: number;
  periods: number; // number of payments
  insurancePerPeriod: Money;
  maintenancePerPeriod: Money;
  platformFeePerPeriod: Money;
}

export interface FeeItem {
  key: "late_payment" | "cleaning" | "smoking" | "fine_processing" | "overmileage" | "key_loss" | "franchise";
  amount: Money;
  unit?: "per_day" | "per_km" | "once";
}

export interface ListingOffer {
  id: string;
  mode: DealMode;
  segment: Segment;
  period: PricePeriod;
  price: Money; // all-in price per period (rent) or vehicle price (sale)
  deposit: Money | null;
  mileageLimitKm: number | null; // per period; null = unlimited
  insurance: "taxi_commercial" | "private" | "none";
  includes: ("insurance" | "service" | "tires" | "replacement_car" | "lpg_service")[];
  minTermPeriods: number | null;
  buyout?: BuyoutTerms;
  fees: FeeItem[];
}

export interface Listing {
  id: string;
  vehicleId: string;
  orgId: string;
  status: "active" | "paused" | "sold";
  offers: ListingOffer[];
}

export interface ListingView {
  listing: Listing;
  vehicle: Vehicle;
  org: Organization;
  city: City;
}

export interface CatalogFilter {
  segment?: Segment;
  mode?: DealMode;
  cityId?: string;
  fuel?: Fuel;
  rideApp?: RideApp;
  maxPrice?: number; // euros per period of the chosen segment
  sort?: "new" | "price_asc" | "price_desc" | "trust";
}
