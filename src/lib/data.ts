import type { Locale } from "./i18n";

export type Deal = "rent" | "rto" | "buy";
export type Fuel = "hybrid" | "ev" | "petrol" | "diesel" | "lpg";

export type Fleet = {
  slug: string;
  name: string;
  since: number;
  carsCount: number;
  rating: number;
  reviews: number;
  replyHours: number;
  address: string;
  verified: boolean;
  about: Record<Locale, string>;
};

export type Car = {
  slug: string;
  make: string;
  model: string;
  year: number;
  fuel: Fuel;
  deal: Deal;
  /** Weekly price for rent / rto, full price for buy (EUR). */
  price: number;
  deposit: number;
  termWeeks: number;
  /** Weekly km limit, 0 = unlimited. */
  kmLimit: number;
  insurance: boolean;
  service: boolean;
  mileage: number;
  seats: number;
  color: string;
  fleet: string;
  top: boolean;
  createdAt: string;
};

export type CarFilters = { deal?: Deal; fuel?: Fuel; maxPrice?: number; minYear?: number; sort?: "top" | "cheap" | "new" };

/* ------------------------------------------------------------------ *
 * Sample data. Every fleet, car and price below is invented for the  *
 * demo. When Supabase env vars are set, data comes from the database *
 * (see supabase/schema.sql) instead.                                  *
 * ------------------------------------------------------------------ */

const FLEETS: Fleet[] = [
  { slug: "vilniaus-ratai", name: "Vilniaus Ratai", since: 2017, carsCount: 64, rating: 4.8, reviews: 212, replyHours: 1, address: "Pramonės g. 12, Vilnius", verified: true,
    about: { lt: "Hibridų ir elektromobilių autoparkas Naujininkuose. Savas servisas ir pakaitinis automobilis gedimo atveju.", ru: "Автопарк гибридов и электромобилей в Науининкай. Свой сервис и подменная машина при поломке.", en: "Hybrid and EV fleet in Naujininkai. Own service shop and a replacement car if yours breaks down." } },
  { slug: "siaures-parkas", name: "Šiaurės Parkas", since: 2020, carsCount: 28, rating: 4.6, reviews: 87, replyHours: 3, address: "Ukmergės g. 220, Vilnius", verified: true,
    about: { lt: "Nedidelis autoparkas Šeškinėje. Lanksčios sąlygos naujokams, nuoma su išpirkimu nuo 12 mėnesių.", ru: "Небольшой автопарк в Шешкине. Гибкие условия для новичков, аренда с выкупом от 12 месяцев.", en: "Small fleet in Šeškinė. Flexible terms for newcomers, rent-to-own from 12 months." } },
  { slug: "gedimino-auto", name: "Gedimino Auto", since: 2014, carsCount: 41, rating: 4.4, reviews: 150, replyHours: 5, address: "Savanorių pr. 178, Vilnius", verified: false,
    about: { lt: "Prekiauja naudotais taksi automobiliais ir juos nuomoja. Lizingo partneriai vietoje.", ru: "Продаёт и сдаёт б/у машины для такси. Партнёры по лизингу на месте.", en: "Sells and rents used taxi cars. Leasing partners on site." } },
];

const CARS: Car[] = [
  { slug: "toyota-corolla-2021-hibridas", make: "Toyota", model: "Corolla", year: 2021, fuel: "hybrid", deal: "rent", price: 215, deposit: 300, termWeeks: 4, kmLimit: 0, insurance: true, service: true, mileage: 118000, seats: 5, color: "#e8e9ec", fleet: "vilniaus-ratai", top: true, createdAt: "2026-11-28" },
  { slug: "toyota-prius-plus-2018", make: "Toyota", model: "Prius+", year: 2018, fuel: "hybrid", deal: "rent", price: 165, deposit: 200, termWeeks: 2, kmLimit: 0, insurance: true, service: true, mileage: 241000, seats: 7, color: "#2a2d34", fleet: "siaures-parkas", top: false, createdAt: "2026-11-20" },
  { slug: "kia-niro-ev-2022", make: "Kia", model: "Niro EV", year: 2022, fuel: "ev", deal: "rto", price: 249, deposit: 500, termWeeks: 104, kmLimit: 3000, insurance: true, service: true, mileage: 76000, seats: 5, color: "#1d4ed8", fleet: "vilniaus-ratai", top: true, createdAt: "2026-12-01" },
  { slug: "skoda-octavia-2020-dujos", make: "Škoda", model: "Octavia", year: 2020, fuel: "lpg", deal: "rent", price: 175, deposit: 250, termWeeks: 4, kmLimit: 0, insurance: true, service: false, mileage: 198000, seats: 5, color: "#c9ccd1", fleet: "gedimino-auto", top: false, createdAt: "2026-11-15" },
  { slug: "toyota-camry-2020", make: "Toyota", model: "Camry", year: 2020, fuel: "hybrid", deal: "buy", price: 15900, deposit: 0, termWeeks: 0, kmLimit: 0, insurance: false, service: false, mileage: 164000, seats: 5, color: "#111215", fleet: "gedimino-auto", top: false, createdAt: "2026-11-25" },
  { slug: "hyundai-ioniq-2019", make: "Hyundai", model: "Ioniq", year: 2019, fuel: "hybrid", deal: "rto", price: 189, deposit: 300, termWeeks: 78, kmLimit: 0, insurance: true, service: true, mileage: 187000, seats: 5, color: "#6b7280", fleet: "siaures-parkas", top: false, createdAt: "2026-11-18" },
  { slug: "tesla-model-3-2021", make: "Tesla", model: "Model 3", year: 2021, fuel: "ev", deal: "rent", price: 259, deposit: 500, termWeeks: 8, kmLimit: 3500, insurance: true, service: true, mileage: 132000, seats: 5, color: "#f4f5f7", fleet: "vilniaus-ratai", top: false, createdAt: "2026-11-30" },
  { slug: "toyota-rav4-2022", make: "Toyota", model: "RAV4", year: 2022, fuel: "hybrid", deal: "buy", price: 24500, deposit: 0, termWeeks: 0, kmLimit: 0, insurance: false, service: false, mileage: 98000, seats: 5, color: "#3a3f48", fleet: "gedimino-auto", top: true, createdAt: "2026-11-27" },
  { slug: "toyota-corolla-touring-2022", make: "Toyota", model: "Corolla Touring", year: 2022, fuel: "hybrid", deal: "rto", price: 229, deposit: 400, termWeeks: 104, kmLimit: 0, insurance: true, service: true, mileage: 89000, seats: 5, color: "#0f172a", fleet: "siaures-parkas", top: false, createdAt: "2026-12-02" },
  { slug: "skoda-superb-2019", make: "Škoda", model: "Superb", year: 2019, fuel: "diesel", deal: "buy", price: 11900, deposit: 0, termWeeks: 0, kmLimit: 0, insurance: false, service: false, mileage: 256000, seats: 5, color: "#9ca3af", fleet: "gedimino-auto", top: false, createdAt: "2026-11-10" },
  { slug: "kia-ceed-2021-dujos", make: "Kia", model: "Ceed SW", year: 2021, fuel: "lpg", deal: "rent", price: 159, deposit: 200, termWeeks: 2, kmLimit: 0, insurance: true, service: true, mileage: 142000, seats: 5, color: "#3b82f6", fleet: "siaures-parkas", top: false, createdAt: "2026-11-22" },
  { slug: "toyota-c-hr-2020", make: "Toyota", model: "C-HR", year: 2020, fuel: "hybrid", deal: "rent", price: 199, deposit: 300, termWeeks: 4, kmLimit: 0, insurance: true, service: true, mileage: 151000, seats: 5, color: "#ffffff", fleet: "vilniaus-ratai", top: false, createdAt: "2026-11-26" },
];

/* ------------------------------ Supabase ------------------------------ */

const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_ANON_KEY;
export const hasDb = Boolean(SB_URL && SB_KEY);

async function sb<T>(path: string): Promise<T> {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    headers: { apikey: SB_KEY!, Authorization: `Bearer ${SB_KEY}` },
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res.json() as Promise<T>;
}

type CarRow = { slug: string; make: string; model: string; year: number; fuel: Fuel; deal: Deal; price: number; deposit: number; term_weeks: number; km_limit: number; insurance: boolean; service: boolean; mileage: number; seats: number; color: string; fleet_slug: string; top_until: string | null; created_at: string };
const fromRow = (r: CarRow): Car => ({ slug: r.slug, make: r.make, model: r.model, year: r.year, fuel: r.fuel, deal: r.deal, price: r.price, deposit: r.deposit, termWeeks: r.term_weeks, kmLimit: r.km_limit, insurance: r.insurance, service: r.service, mileage: r.mileage, seats: r.seats, color: r.color, fleet: r.fleet_slug, top: !!r.top_until && new Date(r.top_until) > new Date(), createdAt: r.created_at });
type FleetRow = { slug: string; name: string; since: number; cars_count: number; rating: number; reviews: number; reply_hours: number; address: string; verified: boolean; about_lt: string; about_ru: string; about_en: string };
const fleetFromRow = (r: FleetRow): Fleet => ({ slug: r.slug, name: r.name, since: r.since, carsCount: r.cars_count, rating: r.rating, reviews: r.reviews, replyHours: r.reply_hours, address: r.address, verified: r.verified, about: { lt: r.about_lt, ru: r.about_ru, en: r.about_en } });

async function allCars(): Promise<Car[]> {
  if (!hasDb) return CARS;
  return (await sb<CarRow[]>("cars_public?select=*")).map(fromRow);
}
export async function allFleets(): Promise<Fleet[]> {
  if (!hasDb) return FLEETS;
  return (await sb<FleetRow[]>("fleets?select=*")).map(fleetFromRow);
}

/* ------------------------------ Queries ------------------------------ */

const weekly = (c: Car) => c.deal !== "buy";

export async function getCars(f: CarFilters = {}): Promise<Car[]> {
  const list = (await allCars()).filter(
    (c) =>
      (!f.deal || c.deal === f.deal) &&
      (!f.fuel || c.fuel === f.fuel) &&
      (!f.maxPrice || !weekly(c) || c.price <= f.maxPrice) &&
      (!f.minYear || c.year >= f.minYear),
  );
  const sort = f.sort || "top";
  return list.sort((a, b) => {
    if (sort === "new") return b.year - a.year || b.createdAt.localeCompare(a.createdAt);
    if (sort === "cheap") return Number(weekly(b)) - Number(weekly(a)) || a.price - b.price;
    return Number(b.top) - Number(a.top) || b.createdAt.localeCompare(a.createdAt);
  });
}

export const getCar = async (slug: string) => (await allCars()).find((c) => c.slug === slug) ?? null;
export const getFleet = async (slug: string) => (await allFleets()).find((f) => f.slug === slug) ?? null;
export const getFleetCars = async (slug: string) => (await allCars()).filter((c) => c.fleet === slug);
export const getAllCarSlugs = async () => (await allCars()).map((c) => c.slug);
export const getSimilar = async (car: Car) => (await allCars()).filter((c) => c.slug !== car.slug && (c.deal === car.deal || c.fuel === car.fuel)).slice(0, 3);

export const carName = (c: Car) => `${c.make} ${c.model}`;

export function parseFilters(sp: Record<string, string | string[] | undefined>): CarFilters {
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const deal = s("deal");
  const fuel = s("fuel");
  const sort = s("sort");
  const maxPrice = Number(s("max")) || undefined;
  const minYear = Number(s("year")) || undefined;
  return {
    deal: deal === "rent" || deal === "rto" || deal === "buy" ? deal : undefined,
    fuel: ["hybrid", "ev", "petrol", "diesel", "lpg"].includes(fuel || "") ? (fuel as Fuel) : undefined,
    sort: sort === "cheap" || sort === "new" ? sort : "top",
    maxPrice,
    minYear,
  };
}
