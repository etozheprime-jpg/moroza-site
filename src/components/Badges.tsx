import type { BadgeKey } from "@/lib/data/repository";
import type { Dict } from "@/lib/i18n/dictionaries";

const icon: Record<BadgeKey, string> = {
  vin_verified: "M5 12l4 4 10-10",
  taxi_allowed: "M4 15h16M6 15l2-6h8l2 6M8 18h.01M16 18h.01",
  no_hidden_fees: "M12 3v18M16 7H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H8",
  investable: "M4 18l6-6 4 4 6-8",
  checked: "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z",
  deposit_fast: "M12 7v5l3 2M21 12a9 9 0 1 1-9-9",
};

export function Badge({ k, t, withWhy = false }: { k: BadgeKey; t: Dict; withWhy?: boolean }) {
  const content = (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[12.5px] font-medium text-text">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon[k]} /></svg>
      {t.badge[k]}
    </span>
  );
  if (!withWhy) return content;
  return (
    <details className="group">
      <summary className="cursor-pointer list-none">{content}</summary>
      <p className="mt-1.5 max-w-xs text-[13px] text-muted">{t.badgeWhy[k]}</p>
    </details>
  );
}

export function BadgeList({ keys, t, max, withWhy = false }: { keys: BadgeKey[]; t: Dict; max?: number; withWhy?: boolean }) {
  const shown = max ? keys.slice(0, max) : keys;
  return (
    <div className="flex flex-wrap items-start gap-1.5">
      {shown.map((k) => <Badge key={k} k={k} t={t} withWhy={withWhy} />)}
      {max && keys.length > max && (
        <span className="inline-flex items-center rounded-full px-1.5 py-1 text-[12.5px] text-muted">+{keys.length - max}</span>
      )}
    </div>
  );
}
