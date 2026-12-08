import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import { gsap } from '../lib/gsap'
import TransitionLink from './TransitionLink'

const variants = {
  primary: 'bg-signal-500 text-ink-950 hover:bg-signal-400',
  light: 'bg-bone-50 text-ink-950 hover:bg-white',
  dark: 'bg-ink-900 text-bone-50 hover:bg-ink-800',
  ghost: 'border border-bone-50/25 text-bone-50 hover:border-bone-50/60 backdrop-blur-md bg-white/[0.03]',
  ghostDark: 'border border-ink-950/20 text-ink-950 hover:border-ink-950/60',
}

const sizes = {
  sm: 'h-10 pl-4 pr-1.5 text-sm gap-3',
  md: 'h-13 pl-6 pr-2 text-[0.95rem] gap-4',
  lg: 'h-16 pl-8 pr-2.5 text-base gap-5',
}

/** Rolling-label text: two stacked copies that swap on hover. */
export function Roll({ children }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  )
}

/**
 * Pill button with magnetic pull, rolling label and a rotating arrow chip.
 * Pass `to` for an internal route, `href` for an external link, or neither for a <button>.
 */
export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  icon = true,
  magnetic = true,
  full = false,
  className = '',
  children,
  ...props
}) {
  const wrap = useRef(null)
  const inner = useRef(null)

  const onMove = (e) => {
    if (!magnetic || !window.matchMedia('(pointer: fine)').matches) return
    const r = wrap.current.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width / 2) * 0.3
    const y = (e.clientY - r.top - r.height / 2) * 0.4
    gsap.to(inner.current, { x, y, duration: 0.6, ease: 'power3.out' })
  }
  const onLeave = () => gsap.to(inner.current, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' })

  const chipTone =
    variant === 'primary' || variant === 'light' ? 'bg-ink-950 text-bone-50' : variant === 'dark' ? 'bg-signal-500 text-ink-950' : 'bg-signal-500 text-ink-950'

  const content = (
    <span
      ref={inner}
      className={`group relative inline-flex items-center rounded-full font-medium tracking-tight transition-colors duration-300 ${variants[variant]} ${sizes[size]} ${icon ? '' : 'pr-6'} ${full ? 'w-full justify-between' : ''} ${className}`}
    >
      <Roll>{children}</Roll>
      {icon && (
        <span
          className={`grid aspect-square h-[calc(100%-0.5rem)] place-items-center rounded-full ${chipTone} transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:rotate-45`}
        >
          <ArrowUpRight className="size-[45%]" strokeWidth={2} />
        </span>
      )}
    </span>
  )

  const display = full ? 'block w-full' : 'inline-block'
  const wrapProps = { ref: wrap, onPointerMove: onMove, onPointerLeave: onLeave, className: display }
  const linkClass = `${display} rounded-full`

  if (to)
    return (
      <span {...wrapProps}>
        <TransitionLink to={to} className={linkClass} {...props}>
          {content}
        </TransitionLink>
      </span>
    )
  if (href)
    return (
      <span {...wrapProps}>
        <a href={href} className={linkClass} {...props}>
          {content}
        </a>
      </span>
    )
  return (
    <span {...wrapProps}>
      <button type="button" className={`${linkClass} text-left`} {...props}>
        {content}
      </button>
    </span>
  )
}
