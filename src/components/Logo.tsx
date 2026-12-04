export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="mz-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b8cff" />
          <stop offset="1" stopColor="#1638c9" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#mz-g)" />
      <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
        <path d="M16 7v18M8.2 11.5l15.6 9M8.2 20.5l15.6-9" />
      </g>
      <circle cx="16" cy="16" r="3.2" fill="#fff" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span>MOROZA</span>
    </span>
  );
}
