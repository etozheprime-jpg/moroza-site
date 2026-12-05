import { getTranslations } from "next-intl/server";
import { Badge, type Tone } from "@/components/ui/badge";
import type { DealStatus } from "@/lib/domain/types";
import type { ObligationState } from "@/lib/domain/deal";

export const DEAL_TONE: Record<DealStatus, Tone> = {
  requested: "warn", received: "warn", terms_proposed: "brand", documents_ready: "brand", confirmed: "brand",
  active: "ok", completed: "neutral", rejected: "bad", cancelled: "neutral",
};
export const OBL_TONE: Record<ObligationState, Tone> = {
  paid: "ok", reported: "brand", partial: "warn", overdue: "bad", due_soon: "warn", upcoming: "neutral", cancelled: "neutral",
};

export async function DealStatusBadge({ status }: { status: DealStatus }) {
  const t = await getTranslations("deal.status");
  return <Badge tone={DEAL_TONE[status]}>{t(status)}</Badge>;
}

export function fmtDate(d: string | null | undefined, locale: string, opts?: Intl.DateTimeFormatOptions) {
  if (!d) return "—";
  return new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString(locale === "en" ? "en-GB" : locale, opts ?? { day: "numeric", month: "short", year: "numeric" });
}
export function fmtDateTime(d: string, locale: string) {
  return new Date(d).toLocaleString(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
