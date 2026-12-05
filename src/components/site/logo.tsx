import { cn } from "@/lib/cn";

/** MOROZA mark: two ascending columns forming an "M" over a horizon line — mobility + growing value. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--brand)" />
      <path d="M8 22V11.5c0-.8.9-1.2 1.5-.7L16 16l6.5-5.2c.6-.5 1.5-.1 1.5.7V22" fill="none" stroke="var(--brand-ink)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 25.5h18" stroke="var(--brand-ink)" strokeWidth="1.6" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="text-[17px] font-bold tracking-[0.14em]">MOROZA</span>
    </span>
  );
}
