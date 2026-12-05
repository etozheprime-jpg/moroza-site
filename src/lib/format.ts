import type { Lang } from "@/lib/i18n/config";
import type { Money } from "@/lib/data/types";

const intl: Record<Lang, string> = { lt: "lt-LT", ru: "ru-RU", en: "en-IE" };

export function money(cents: number, lang: Lang, currency = "EUR", fraction = false): string {
  return new Intl.NumberFormat(intl[lang], {
    style: "currency",
    currency,
    minimumFractionDigits: fraction ? 2 : 0,
    maximumFractionDigits: fraction ? 2 : 0,
  }).format(cents / 100);
}

export const fmtMoney = (m: Money, lang: Lang, fraction = false) => money(m.cents, lang, m.currency, fraction);

export function num(n: number, lang: Lang): string {
  return new Intl.NumberFormat(intl[lang]).format(n);
}

export function date(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(intl[lang], { year: "numeric", month: "short", day: "numeric" }).format(new Date(iso));
}
