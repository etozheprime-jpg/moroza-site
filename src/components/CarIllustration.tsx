import type { Vehicle } from "@/lib/data/types";

// Neutral side-view placeholder until real photos are uploaded by the fleet.
// Body silhouette depends on body type; paint uses the car's colour.
const roofs: Record<Vehicle["bodyType"], string> = {
  sedan: "M70 78 L118 50 Q130 44 146 44 L222 44 Q238 44 250 52 L290 78",
  liftback: "M70 78 L120 48 Q132 42 150 42 L214 42 Q232 42 250 54 L304 80",
  hatchback: "M72 78 L118 48 Q130 42 146 42 L236 42 Q252 42 262 54 L276 78",
  wagon: "M70 78 L116 48 Q128 42 144 42 L276 42 Q290 42 296 54 L300 78",
  suv: "M68 76 L108 40 Q118 34 134 34 L272 34 Q288 34 294 46 L302 76",
};

export function CarIllustration({ vehicle, className = "" }: { vehicle: Pick<Vehicle, "color" | "bodyType">; className?: string }) {
  const paint = vehicle.color;
  const light = isLight(paint);
  return (
    <svg viewBox="0 0 380 170" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={`g-${paint.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={paint} />
          <stop offset="1" stopColor={shade(paint, -18)} />
        </linearGradient>
      </defs>
      <ellipse cx="190" cy="146" rx="150" ry="9" fill="var(--ink)" opacity="0.08" />
      <path
        d={`${roofs[vehicle.bodyType]} L330 84 Q346 88 348 104 L348 122 Q348 130 340 130 L40 130 Q30 130 30 120 L30 100 Q32 84 52 80 Z`}
        fill={`url(#g-${paint.slice(1)})`}
        stroke={light ? "var(--line-strong)" : "transparent"}
        strokeWidth="1.2"
      />
      <path d="M124 76 L148 52 L196 52 L196 76 Z M206 76 L206 52 L238 52 Q246 52 252 60 L262 76 Z" fill="var(--ink)" opacity={light ? 0.55 : 0.7} />
      <circle cx="102" cy="130" r="22" fill="#1A1F29" /><circle cx="102" cy="130" r="10" fill="#9AA4B2" />
      <circle cx="282" cy="130" r="22" fill="#1A1F29" /><circle cx="282" cy="130" r="10" fill="#9AA4B2" />
      <rect x="334" y="96" width="12" height="6" rx="3" fill="#FDE68A" opacity="0.9" />
      <rect x="31" y="98" width="10" height="6" rx="3" fill="#F87171" opacity="0.85" />
    </svg>
  );
}

function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function isLight(h: string) {
  const [r, g, b] = hexToRgb(h);
  return 0.299 * r + 0.587 * g + 0.114 * b > 180;
}
function shade(h: string, pct: number) {
  const [r, g, b] = hexToRgb(h).map((c) => Math.max(0, Math.min(255, Math.round(c * (1 + pct / 100)))));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
