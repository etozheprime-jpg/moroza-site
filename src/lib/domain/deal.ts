import type { DealStatus } from "./types";

/** The 8 steps of the deal timeline (spec §7). */
export const TIMELINE_STEPS = [
  "created", "received", "agreed", "documents", "confirmed", "activated", "payments", "completed",
] as const;
export type TimelineStep = (typeof TIMELINE_STEPS)[number];

/** How many timeline steps are done for a deal. */
export function timelineProgress(d: {
  status: DealStatus; current_version: number | null; pending_version: number | null; documentsReady?: boolean;
}): number {
  switch (d.status) {
    case "requested": return 1;
    case "received": return 2;
    case "terms_proposed": return d.current_version ? 3 : 2;
    case "confirmed": return 5;
    case "documents_ready": return 5;
    case "active": return 7;
    case "completed": return 8;
    default: return 0;
  }
}

export function isClosed(status: DealStatus) {
  return status === "completed" || status === "rejected" || status === "cancelled";
}

export function isOpenRequest(status: DealStatus) {
  return ["requested", "received", "terms_proposed", "confirmed", "documents_ready"].includes(status);
}

export type ObligationState = "paid" | "reported" | "partial" | "overdue" | "due_soon" | "upcoming" | "cancelled";

/** Payment state of one obligation. "paid" only when a provider confirmed it; off-platform receipts are "reported". */
export function obligationState(
  o: { amount_cents: number; due_date: string; cancelled_at: string | null },
  providerPaidCents: number,
  reportedCents: number,
  today = new Date().toISOString().slice(0, 10),
): ObligationState {
  if (o.cancelled_at) return "cancelled";
  if (providerPaidCents >= o.amount_cents) return "paid";
  if (providerPaidCents + reportedCents >= o.amount_cents) return "reported";
  if (providerPaidCents + reportedCents > 0) return "partial";
  if (o.due_date < today) return "overdue";
  const days = (Date.parse(o.due_date) - Date.parse(today)) / 86_400_000;
  return days <= 3 ? "due_soon" : "upcoming";
}
