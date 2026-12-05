import type { TrustScore as TS } from "@/lib/data/types";

export function trustTone(score: number) {
  if (score >= 85) return "var(--money)";
  if (score >= 70) return "var(--brand)";
  return "var(--attention)";
}

export function TrustRing({ score, size = 44 }: { score: number; size?: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} title={`Trust Score ${score}/100`}>
      <svg viewBox="0 0 44 44" width={size} height={size} aria-hidden="true">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--line)" strokeWidth="4" />
        <circle
          cx="22" cy="22" r={r} fill="none" stroke={trustTone(score)} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`} transform="rotate(-90 22 22)"
        />
      </svg>
      <span className="num absolute text-[13px] font-semibold text-ink">{score}</span>
    </span>
  );
}

export function TrustBreakdown({ trust, labels }: { trust: TS; labels: Record<string, string> }) {
  return (
    <ul className="space-y-2.5">
      {trust.components.map((c) => (
        <li key={c.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-[14px]">
          <span className="text-text">{labels[c.key] ?? c.key} <span className="text-muted">· {c.weight}%</span></span>
          <span className="num font-medium text-ink">{c.value}</span>
          <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <span className="block h-full rounded-full" style={{ width: `${c.value}%`, background: trustTone(c.value) }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
