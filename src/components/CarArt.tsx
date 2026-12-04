/** Flat side-view car illustration used until fleets upload real photos. */
export function CarArt({ color, label }: { color: string; label: string }) {
  const id = color.replace("#", "c");
  const light = ["#ffffff", "#f4f5f7", "#e8e9ec", "#c9ccd1", "#9ca3af"].includes(color.toLowerCase());
  return (
    <svg viewBox="0 0 320 150" role="img" aria-label={label} className="car-art">
      <defs>
        <linearGradient id={`b-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity={light ? 0.82 : 0.92} />
        </linearGradient>
        <linearGradient id={`w-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bcd0ff" />
          <stop offset="1" stopColor="#5b7bd6" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="126" rx="134" ry="7" fill="currentColor" opacity=".14" />
      <path d="M26 104 Q24 84 44 79 L92 72 Q118 47 150 44 L196 44 Q224 46 246 70 L280 77 Q298 81 298 99 L298 108 Q298 115 290 115 L36 115 Q26 115 26 104Z" fill={`url(#b-${id})`} stroke="rgba(0,0,0,.28)" strokeWidth="1.2" />
      <path d="M104 72 Q125 52 152 50 L177 50 L177 74Z" fill={`url(#w-${id})`} />
      <path d="M185 50 L198 50 Q219 52 236 74 L185 74Z" fill={`url(#w-${id})`} />
      <path d="M42 88 Q160 82 292 90" stroke={light ? "rgba(0,0,0,.12)" : "rgba(255,255,255,.22)"} strokeWidth="2" fill="none" />
      <rect x="284" y="91" width="11" height="6" rx="2" fill="#dbe6ff" />
      <rect x="28" y="91" width="8" height="6" rx="2" fill="#e11d48" />
      {[86, 236].map((x) => (
        <g key={x}>
          <circle cx={x} cy={115} r={20} fill="#15171c" />
          <circle cx={x} cy={115} r={10.5} fill="#a9afba" />
          <circle cx={x} cy={115} r={3.5} fill="#15171c" />
        </g>
      ))}
    </svg>
  );
}
