/** Northvane mark: a split navigation vane pointing north-east. */
export function LogoMark({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 2.5 27.5 29 16 22.6Z" fill="currentColor" opacity="0.55" />
      <path d="M16 2.5 4.5 29 16 22.6Z" fill="var(--color-signal-500)" />
    </svg>
  )
}

export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="size-7 shrink-0 rotate-[18deg]" />
      <span className="h-display text-[1.05rem] leading-none tracking-[0.02em]">Northvane</span>
    </span>
  )
}
