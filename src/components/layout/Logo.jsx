import { cn } from "../../lib/utils"

// A doorway with the sun on the horizon behind it. On photos and dark areas it turns white (see index.css).
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-9", className)} aria-hidden="true">
      <path d="M5 30V14a11 11 0 0 1 22 0v16z" fill="var(--color-logo)" className="transition-[fill] duration-300" />
      <path d="M9.5 22.5a6.5 6.5 0 0 1 13 0z" fill="#f2a516" />
      <path d="M9.5 25.6h13" stroke="var(--color-logo-line)" strokeWidth="1.5" strokeLinecap="round" className="transition-[stroke] duration-300" />
    </svg>
  )
}

export function Logo({ className }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-[1.625rem] leading-none tracking-[-0.01em]">Wanderlust</span>
    </span>
  )
}
