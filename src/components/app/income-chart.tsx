"use client";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useLocale } from "next-intl";
import { formatMoney } from "@/lib/domain/money";

export function IncomeChart({ data, labels }: { data: { key: string; scheduled: number; received: number }[]; labels: { scheduled: string; received: string } }) {
  const locale = useLocale();
  const rows = data.map((d) => ({ ...d, label: new Date(`${d.key}-01T12:00:00`).toLocaleDateString(locale === "en" ? "en-GB" : locale, { month: "short" }) }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--subtle)", fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} width={64} tick={{ fill: "var(--subtle)", fontSize: 12 }} tickFormatter={(v) => formatMoney(v, locale, "EUR", { compact: true })} />
          <Tooltip cursor={{ fill: "var(--surface-2)" }} contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12 }}
            formatter={(v) => formatMoney(Number(v), locale)} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="scheduled" name={labels.scheduled} fill="var(--neutral-soft)" stroke="var(--border)" radius={[6, 6, 0, 0]} />
          <Bar dataKey="received" name={labels.received} fill="var(--brand)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
