import type { Lang } from "@/lib/i18n/config";
import { money } from "@/lib/format";

export interface BreakdownPart {
  key: string;
  label: string;
  cents: number;
  color: string; // css var
}

// Signature MOROZA pattern: one bar, every euro of the payment accounted for.
export function PriceBreakdownBar({ parts, lang, caption }: { parts: BreakdownPart[]; lang: Lang; caption?: string }) {
  const visible = parts.filter((p) => p.cents > 0);
  const total = visible.reduce((s, p) => s + p.cents, 0) || 1;
  return (
    <figure>
      {caption && <figcaption className="mb-2 text-[13px] font-medium text-muted">{caption}</figcaption>}
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-2" role="img" aria-label={visible.map((p) => `${p.label} ${money(p.cents, lang)}`).join(", ")}>
        {visible.map((p) => (
          <span key={p.key} style={{ width: `${(p.cents / total) * 100}%`, background: p.color }} className="h-full first:rounded-l-full last:rounded-r-full" />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[14px] sm:grid-cols-2">
        {visible.map((p) => (
          <li key={p.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-text">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} aria-hidden="true" />
              {p.label}
            </span>
            <span className="num font-medium text-ink">{money(p.cents, lang)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
