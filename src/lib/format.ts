import type { Locale } from "./i18n";
import type { Car } from "./data";

const nf = (lang: Locale) => new Intl.NumberFormat(lang === "en" ? "en-IE" : lang, { maximumFractionDigits: 0 });
export const num = (lang: Locale, n: number) => nf(lang).format(n);
export const eur = (lang: Locale, n: number) => `${num(lang, n)} €`;
export const isWeekly = (c: Car) => c.deal !== "buy";
