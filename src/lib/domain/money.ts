/** Money is always integer cents + ISO currency. Never floats for stored amounts. */
export type Cents = number;

export function formatMoney(cents: Cents | null | undefined, locale = "en", currency = "EUR", opts?: { compact?: boolean }) {
  if (cents == null) return "—";
  const value = cents / 100;
  const whole = Number.isInteger(value);
  return new Intl.NumberFormat(locale === "en" ? "en-IE" : locale === "lt" ? "lt-LT" : "ru-RU", {
    style: "currency",
    currency,
    minimumFractionDigits: whole || opts?.compact ? 0 : 2,
    maximumFractionDigits: opts?.compact ? 0 : 2,
  }).format(value);
}

/** Parse user input like "140", "140.5", "140,50" into cents. Returns null when invalid. */
export function parseMoneyInput(input: string | null | undefined): Cents | null {
  if (input == null) return null;
  const s = String(input).trim().replace(/\s/g, "").replace(",", ".");
  if (s === "") return null;
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

export function centsToInput(cents: Cents | null | undefined): string {
  if (cents == null) return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}
