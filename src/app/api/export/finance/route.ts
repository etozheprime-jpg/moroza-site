import { NextResponse } from "next/server";
import { getSession } from "@/lib/data/session";
import { getObligations, listDeals } from "@/lib/data/deals";

/** CSV of the active organization's schedule and payment states. RLS + role check: owners/managers only. */
export async function GET(request: Request) {
  const org = new URL(request.url).searchParams.get("org") ?? "";
  const s = await getSession();
  const m = s?.memberships.find((x) => x.org_id === org);
  if (!s || !m || !["owner", "manager"].includes(m.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const deals = await listDeals({ orgId: org });
  const byId = new Map(deals.map((d) => [d.id, d]));
  const obs = await getObligations(deals.map((d) => d.id));
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [["deal", "customer", "car", "kind", "due_date", "amount_eur", "paid_via_provider_eur", "reported_eur", "state"].join(",")];
  for (const o of obs) {
    const d = byId.get(o.deal_id);
    lines.push([d?.number, d?.customer?.full_name, d?.listing?.title, o.kind, o.due_date, (o.amount_cents / 100).toFixed(2), (o.providerPaid / 100).toFixed(2), (o.reported / 100).toFixed(2), o.state].map(esc).join(","));
  }
  return new NextResponse("﻿" + lines.join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="moroza-finance-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
