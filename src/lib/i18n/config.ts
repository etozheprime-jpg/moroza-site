// URL shape: /{country}/{lang}/... — e.g. /lt/lt/, /lt/ru/, /lt/en/.
// A new market = one entry here + a row in the `countries` table.
export const markets = {
  lt: { country: "LT", languages: ["lt", "ru", "en"], defaultLanguage: "lt" },
} as const;

export type Country = keyof typeof markets;
export type Lang = "lt" | "ru" | "en";

export const allLangs: Lang[] = ["lt", "ru", "en"];

export const hreflang: Record<Lang, string> = { lt: "lt-LT", ru: "ru-LT", en: "en-LT" };
export const ogLocale: Record<Lang, string> = { lt: "lt_LT", ru: "ru_RU", en: "en_GB" };
export const langLabel: Record<Lang, string> = { lt: "LT", ru: "RU", en: "EN" };

export const isLang = (v: string): v is Lang => (allLangs as string[]).includes(v);
export const isCountry = (v: string): v is Country => v in markets;

export function staticLocaleParams() {
  return Object.entries(markets).flatMap(([country, m]) =>
    m.languages.map((lang) => ({ country, lang })),
  );
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://etozheprime-jpg.github.io/moroza-site").replace(/\/$/, "");
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const asset = (p: string) => `${BASE_PATH}${p}`;
