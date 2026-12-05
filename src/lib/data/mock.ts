// DEMO DATA. Fleets, cars and prices below are invented for the prototype.
// They are replaced by real fleets' data once Supabase is connected.
import type {
  City, FeeItem, Listing, ListingOffer, Money, Organization, TrustScore, Vehicle, VehicleEvent,
} from "./types";

export const eur = (euros: number): Money => ({ cents: Math.round(euros * 100), currency: "EUR" });

const trust = (score: number, parts: [string, number, number][]): TrustScore => ({
  score,
  components: parts.map(([key, weight, value]) => ({ key, weight, value })),
  calculatedAt: "2026-12-04",
});

export const cities: City[] = [
  { id: "vno", country: "LT", slug: "vilnius", name: { lt: "Vilnius", ru: "Вильнюс", en: "Vilnius" } },
  { id: "kun", country: "LT", slug: "kaunas", name: { lt: "Kaunas", ru: "Каунас", en: "Kaunas" } },
  { id: "klj", country: "LT", slug: "klaipeda", name: { lt: "Klaipėda", ru: "Клайпеда", en: "Klaipėda" } },
];

const fleetTrust = (s: number, dep: number, disp: number, match: number, resp: number, docs: number) =>
  trust(s, [
    ["deposit_return", 30, dep],
    ["disputes", 20, disp],
    ["as_described", 20, match],
    ["response_speed", 15, resp],
    ["documents", 15, docs],
  ]);

export const organizations: Organization[] = [
  { id: "o1", type: "fleet", name: "Šiaurės Parkas", country: "LT", cityId: "vno", founding: true, carsTotal: 48, depositReturnDays: 5, avgResponseHours: 3, trust: fleetTrust(91, 96, 90, 92, 88, 85) },
  { id: "o2", type: "fleet", name: "Neris Fleet", country: "LT", cityId: "vno", founding: true, carsTotal: 31, depositReturnDays: 7, avgResponseHours: 6, trust: fleetTrust(84, 88, 80, 86, 79, 85) },
  { id: "o3", type: "fleet", name: "Kauno Ratai", country: "LT", cityId: "kun", founding: true, carsTotal: 22, depositReturnDays: 7, avgResponseHours: 8, trust: fleetTrust(78, 80, 76, 82, 70, 80) },
  { id: "o4", type: "fleet", name: "Baltic Drive", country: "LT", cityId: "klj", founding: false, carsTotal: 14, depositReturnDays: 10, avgResponseHours: 12, trust: fleetTrust(69, 66, 74, 72, 60, 75) },
  { id: "o5", type: "dealer", name: "Žalgirio Auto", country: "LT", cityId: "vno", founding: false, carsTotal: 60, depositReturnDays: 7, avgResponseHours: 4, trust: fleetTrust(82, 85, 80, 84, 82, 78) },
];

const carTrust = (s: number) =>
  trust(s, [
    ["vin_history", 35, Math.min(100, s + 4)],
    ["inspections", 30, s],
    ["accidents", 20, Math.max(0, s - 6)],
    ["service_regularity", 15, s],
  ]);

const ev = (at: string, type: VehicleEvent["type"], km: number | undefined, lt: string, ru: string, en: string): VehicleEvent => ({
  at, type, odometerKm: km, note: { lt, ru, en },
});

const baseEvents = (year: number, km: number): VehicleEvent[] => [
  ev(`${year}-04-12`, "purchase", 0, "Pirmoji registracija", "Первая регистрация", "First registration"),
  ev("2025-03-02", "service", Math.round(km * 0.6), "Techninė priežiūra: tepalai, filtrai", "ТО: масло, фильтры", "Service: oil, filters"),
  ev("2025-09-18", "inspection", Math.round(km * 0.8), "Techninė apžiūra — be pastabų", "Техосмотр — без замечаний", "Roadworthiness test — passed"),
  ev("2026-10-30", "mileage", km, "Rida patikrinta pagal VIN istoriją", "Пробег сверен по истории VIN", "Mileage matched with VIN history"),
];

type VSeed = Omit<Vehicle, "events" | "trust" | "slug" | "vin"> & { trustScore: number; vinTail: string };

const vehicleSeeds: VSeed[] = [
  { id: "v1", make: "Toyota", model: "Prius", year: 2019, fuel: "hybrid", gearbox: "auto", seats: 5, color: "#C9CED6", bodyType: "liftback", consumption: "4.0 l/100 km", odometerKm: 186000, tags: ["taxi_approved", "hybrid"], rideApps: ["bolt", "uber", "forus"], operatorOrgId: "o1", cityId: "vno", vinVerified: true, checked: true, investable: true, publishedAt: "2026-12-04T09:10:00Z", trustScore: 88, vinTail: "418823" },
  { id: "v2", make: "Toyota", model: "Corolla Hybrid", year: 2021, fuel: "hybrid", gearbox: "auto", seats: 5, color: "#1F2A3C", bodyType: "sedan", consumption: "4.3 l/100 km", odometerKm: 121000, tags: ["taxi_approved", "private", "hybrid"], rideApps: ["bolt", "uber", "forus"], operatorOrgId: "o1", cityId: "vno", vinVerified: true, checked: true, investable: true, publishedAt: "2026-12-03T15:40:00Z", trustScore: 92, vinTail: "077314" },
  { id: "v3", make: "Toyota", model: "Prius+", year: 2018, fuel: "hybrid_lpg", gearbox: "auto", seats: 7, color: "#E8E9EB", bodyType: "wagon", consumption: "6.2 l LPG/100 km", odometerKm: 241000, tags: ["taxi_approved", "hybrid", "lpg"], rideApps: ["bolt", "uber"], operatorOrgId: "o2", cityId: "vno", vinVerified: true, checked: false, investable: false, publishedAt: "2026-12-02T11:00:00Z", trustScore: 76, vinTail: "552190" },
  { id: "v4", make: "Toyota", model: "Camry Hybrid", year: 2020, fuel: "hybrid", gearbox: "auto", seats: 5, color: "#0E1116", bodyType: "sedan", consumption: "4.9 l/100 km", odometerKm: 164000, tags: ["taxi_approved", "hybrid"], rideApps: ["bolt", "uber", "forus"], operatorOrgId: "o2", cityId: "vno", vinVerified: true, checked: true, investable: true, publishedAt: "2026-12-01T08:20:00Z", trustScore: 85, vinTail: "903441" },
  { id: "v5", make: "Kia", model: "Niro Hybrid", year: 2020, fuel: "hybrid", gearbox: "auto", seats: 5, color: "#7A8B99", bodyType: "suv", consumption: "4.6 l/100 km", odometerKm: 132000, tags: ["taxi_approved", "private", "hybrid", "family"], rideApps: ["bolt", "uber"], operatorOrgId: "o3", cityId: "kun", vinVerified: true, checked: false, investable: false, publishedAt: "2026-11-30T17:05:00Z", trustScore: 80, vinTail: "640027" },
  { id: "v6", make: "Škoda", model: "Octavia", year: 2019, fuel: "lpg", gearbox: "manual", seats: 5, color: "#F2F3F5", bodyType: "wagon", consumption: "7.8 l LPG/100 km", odometerKm: 208000, tags: ["taxi_approved", "lpg"], rideApps: ["bolt"], operatorOrgId: "o3", cityId: "kun", vinVerified: false, checked: false, investable: false, publishedAt: "2026-11-29T10:30:00Z", trustScore: 64, vinTail: "118305" },
  { id: "v7", make: "Hyundai", model: "Ioniq Hybrid", year: 2019, fuel: "hybrid", gearbox: "auto", seats: 5, color: "#5B87C7", bodyType: "liftback", consumption: "3.9 l/100 km", odometerKm: 176000, tags: ["taxi_approved", "hybrid"], rideApps: ["bolt", "uber", "forus"], operatorOrgId: "o4", cityId: "klj", vinVerified: true, checked: false, investable: false, publishedAt: "2026-11-28T13:15:00Z", trustScore: 74, vinTail: "289950" },
  { id: "v8", make: "Tesla", model: "Model 3", year: 2021, fuel: "ev", gearbox: "auto", seats: 5, color: "#F4F5F7", bodyType: "sedan", consumption: "15 kWh/100 km", odometerKm: 98000, tags: ["taxi_approved", "private", "ev"], rideApps: ["bolt", "uber"], operatorOrgId: "o1", cityId: "vno", vinVerified: true, checked: true, investable: true, publishedAt: "2026-11-27T09:00:00Z", trustScore: 90, vinTail: "731164" },
  { id: "v9", make: "Volkswagen", model: "Golf", year: 2020, fuel: "petrol", gearbox: "auto", seats: 5, color: "#2E5AAC", bodyType: "hatchback", consumption: "5.6 l/100 km", odometerKm: 74000, tags: ["private"], rideApps: [], operatorOrgId: "o5", cityId: "vno", vinVerified: true, checked: true, investable: false, publishedAt: "2026-12-04T14:45:00Z", trustScore: 89, vinTail: "506618" },
  { id: "v10", make: "Toyota", model: "RAV4 Hybrid", year: 2021, fuel: "hybrid", gearbox: "auto", seats: 5, color: "#8E9AA6", bodyType: "suv", consumption: "5.8 l/100 km", odometerKm: 88000, tags: ["private", "hybrid", "family"], rideApps: [], operatorOrgId: "o5", cityId: "vno", vinVerified: true, checked: true, investable: false, publishedAt: "2026-12-02T16:30:00Z", trustScore: 93, vinTail: "214470" },
  { id: "v11", make: "Škoda", model: "Fabia", year: 2019, fuel: "petrol", gearbox: "manual", seats: 5, color: "#B33A3A", bodyType: "hatchback", consumption: "5.2 l/100 km", odometerKm: 96000, tags: ["private"], rideApps: [], operatorOrgId: "o3", cityId: "kun", vinVerified: true, checked: false, investable: false, publishedAt: "2026-11-26T12:00:00Z", trustScore: 81, vinTail: "377012" },
  { id: "v12", make: "Toyota", model: "Corolla Touring Sports", year: 2022, fuel: "hybrid", gearbox: "auto", seats: 5, color: "#DADDE2", bodyType: "wagon", consumption: "4.5 l/100 km", odometerKm: 61000, tags: ["private", "taxi_approved", "hybrid", "family"], rideApps: ["bolt", "uber"], operatorOrgId: "o4", cityId: "klj", vinVerified: true, checked: true, investable: true, publishedAt: "2026-12-04T07:50:00Z", trustScore: 91, vinTail: "860259" },
];

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\+/g, "-plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const vehicles: Vehicle[] = vehicleSeeds.map(({ trustScore, vinTail, ...v }) => ({
  ...v,
  slug: `${slugify(`${v.make} ${v.model} ${v.year}`)}-${cities.find((c) => c.id === v.cityId)!.slug}-${v.id}`,
  vin: `•••••••••••${vinTail}`,
  trust: carTrust(trustScore),
  events: [
    ...baseEvents(v.year, v.odometerKm),
    ...(v.tags.includes("taxi_approved")
      ? [ev("2026-06-01", "mode_change" as const, Math.round(v.odometerKm * 0.95), "Įtraukta į taksi parką", "Добавлен в такси-парк", "Added to taxi fleet")]
      : []),
  ].sort((a, b) => b.at.localeCompare(a.at)),
}));

// ---- Offers ---------------------------------------------------------------

const taxiFees: FeeItem[] = [
  { key: "late_payment", amount: eur(10), unit: "per_day" },
  { key: "cleaning", amount: eur(25), unit: "once" },
  { key: "smoking", amount: eur(100), unit: "once" },
  { key: "fine_processing", amount: eur(10), unit: "once" },
  { key: "franchise", amount: eur(400), unit: "once" },
];
const privateFees: FeeItem[] = [
  { key: "late_payment", amount: eur(5), unit: "per_day" },
  { key: "overmileage", amount: eur(0.12), unit: "per_km" },
  { key: "cleaning", amount: eur(25), unit: "once" },
  { key: "fine_processing", amount: eur(10), unit: "once" },
  { key: "franchise", amount: eur(300), unit: "once" },
];

const taxiRent = (id: string, week: number, deposit: number): ListingOffer => ({
  id, mode: "rent", segment: "taxi", period: "week", price: eur(week), deposit: eur(deposit),
  mileageLimitKm: null, insurance: "taxi_commercial", includes: ["insurance", "service", "tires"],
  minTermPeriods: 2, fees: taxiFees,
});
const privateRent = (id: string, month: number, deposit: number, km: number): ListingOffer => ({
  id, mode: "rent", segment: "private", period: "month", price: eur(month), deposit: eur(deposit),
  mileageLimitKm: km, insurance: "private", includes: ["insurance", "service", "tires", "replacement_car"],
  minTermPeriods: 1, fees: privateFees,
});
const taxiBuyout = (id: string, carPrice: number, down: number, weeks: number, ratePct = 12): ListingOffer => {
  const buyout = {
    price: eur(carPrice), downPayment: eur(down), annualRatePct: ratePct, periods: weeks,
    insurancePerPeriod: eur(15), maintenancePerPeriod: eur(10), platformFeePerPeriod: eur(0),
  };
  return {
    id, mode: "rent_to_own", segment: "taxi", period: "week", price: eur(0), deposit: eur(down),
    mileageLimitKm: null, insurance: "taxi_commercial", includes: ["insurance", "service"],
    minTermPeriods: weeks, buyout, fees: taxiFees,
  };
};
const privateBuyout = (id: string, carPrice: number, down: number, months: number, ratePct = 9.9): ListingOffer => ({
  id, mode: "rent_to_own", segment: "private", period: "month", price: eur(0), deposit: eur(down),
  mileageLimitKm: 2500, insurance: "private", includes: ["insurance"], minTermPeriods: months,
  buyout: {
    price: eur(carPrice), downPayment: eur(down), annualRatePct: ratePct, periods: months,
    insurancePerPeriod: eur(45), maintenancePerPeriod: eur(20), platformFeePerPeriod: eur(0),
  },
  fees: privateFees,
});
const sale = (id: string, price: number): ListingOffer => ({
  id, mode: "sale", segment: "private", period: "once", price: eur(price), deposit: null,
  mileageLimitKm: null, insurance: "none", includes: [], minTermPeriods: null, fees: [],
});

export const listings: Listing[] = [
  { id: "l1", vehicleId: "v1", orgId: "o1", status: "active", offers: [taxiRent("f1", 199, 300), taxiBuyout("f2", 9000, 1000, 104)] },
  { id: "l2", vehicleId: "v2", orgId: "o1", status: "active", offers: [taxiRent("f3", 239, 300), privateRent("f4", 689, 500, 2500), taxiBuyout("f5", 15500, 1500, 156), privateBuyout("f6", 15500, 2000, 48)] },
  { id: "l3", vehicleId: "v3", orgId: "o2", status: "active", offers: [taxiRent("f7", 209, 250)] },
  { id: "l4", vehicleId: "v4", orgId: "o2", status: "active", offers: [taxiRent("f8", 259, 350), taxiBuyout("f9", 16900, 2000, 156)] },
  { id: "l5", vehicleId: "v5", orgId: "o3", status: "active", offers: [taxiRent("f10", 219, 300), privateRent("f11", 599, 400, 2000), privateBuyout("f12", 13900, 1500, 48)] },
  { id: "l6", vehicleId: "v6", orgId: "o3", status: "active", offers: [taxiRent("f13", 169, 200)] },
  { id: "l7", vehicleId: "v7", orgId: "o4", status: "active", offers: [taxiRent("f14", 189, 250), taxiBuyout("f15", 10500, 1000, 104)] },
  { id: "l8", vehicleId: "v8", orgId: "o1", status: "active", offers: [taxiRent("f16", 289, 400), privateRent("f17", 849, 800, 3000), sale("f18", 24900)] },
  { id: "l9", vehicleId: "v9", orgId: "o5", status: "active", offers: [privateRent("f19", 549, 500, 2000), privateBuyout("f20", 14200, 1500, 48), sale("f21", 14200)] },
  { id: "l10", vehicleId: "v10", orgId: "o5", status: "active", offers: [privateRent("f22", 799, 700, 2500), sale("f23", 26500)] },
  { id: "l11", vehicleId: "v11", orgId: "o3", status: "active", offers: [privateRent("f24", 389, 300, 2000), sale("f25", 8400)] },
  { id: "l12", vehicleId: "v12", orgId: "o4", status: "active", offers: [taxiRent("f26", 249, 300), privateRent("f27", 729, 600, 2500), privateBuyout("f28", 19900, 2500, 60)] },
];
