import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/gsap'

/** Section eyebrow: "01 — Network" in mono with a signal tick. */
export function Eyebrow({ index, children, tone = 'dark', className = '' }) {
  const muted = tone === 'dark' ? 'text-bone-50/50' : 'text-ink-950/50'
  return (
    <p data-reveal className={`label-mono flex items-center gap-3 ${muted} ${className}`}>
      <span className="inline-block size-1.5 rotate-45 bg-signal-500" />
      {index && <span className={tone === 'dark' ? 'text-bone-50' : 'text-ink-950'}>{index}</span>}
      <span>{children}</span>
    </p>
  )
}

/** Counts up to `value` the first time it scrolls into view. */
export function Counter({ value, decimals = 0, prefix = '', suffix = '', duration = 2.2, className = '' }) {
  const el = useRef(null)
  useGSAP(() => {
    const obj = { v: 0 }
    const fmt = (v) => `${prefix}${v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`
    el.current.textContent = fmt(0)
    gsap.to(obj, {
      v: value,
      duration: prefersReducedMotion() ? 0 : duration,
      ease: 'power3.out',
      onUpdate: () => (el.current.textContent = fmt(obj.v)),
      scrollTrigger: { trigger: el.current, start: 'top 92%', once: true },
    })
  }, [value])
  return (
    <span ref={el} className={`tabular-nums ${className}`}>
      {prefix}
      {value}
      {suffix}
    </span>
  )
}

/**
 * Odometer-style text: every item is stacked in a one-line window and the stack
 * slides to `index`. Font size comes from `className`.
 */
export function Roller({ items, index, className = '', lineHeight = 1.1 }) {
  return (
    <span
      className={`relative block overflow-hidden ${className}`}
      style={{ height: `${lineHeight}em`, lineHeight }}
      aria-live="polite"
    >
      <span
        className="block transition-transform duration-[900ms] ease-[var(--ease-out-expo)] motion-reduce:transition-none"
        style={{ transform: `translateY(${-index * lineHeight}em)` }}
      >
        {items.map((item, i) => (
          <span key={i} className="block whitespace-nowrap" style={{ height: `${lineHeight}em` }} aria-hidden={i !== index}>
            {item}
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * Infinite marquee whose speed and direction follow scroll velocity.
 * Children are rendered twice so the loop is seamless.
 */
export function Marquee({ children, speed = 60, reverse = false, className = '' }) {
  const root = useRef(null)
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const track = root.current.firstElementChild
      // Re-measured on resize, since the type scales with the window.
      let half = track.scrollWidth / 2
      const ro = new ResizeObserver(() => (half = track.scrollWidth / 2))
      ro.observe(track)
      let x = 0
      let dir = reverse ? 1 : -1
      let boost = 0
      const tick = (_, delta) => {
        x += (dir * (speed + boost) * delta) / 1000
        if (x <= -half) x += half
        if (x > 0) x -= half
        gsap.set(track, { x })
        boost *= 0.92
      }
      gsap.ticker.add(tick)
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate(self) {
          boost = Math.min(Math.abs(self.getVelocity()) / 6, 900)
          dir = (self.direction === 1 ? -1 : 1) * (reverse ? -1 : 1)
        },
      })
      return () => {
        ro.disconnect()
        gsap.ticker.remove(tick)
        st.kill()
      }
    },
    { scope: root },
  )
  return (
    <div ref={root} className={`overflow-hidden ${className}`}>
      <div className="flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}

/**
 * Muted looping video that only plays while on screen (saves battery and bandwidth).
 * `active` can force play/pause from a parent (e.g. hover-expanded panels).
 */
export function LoopVideo({ src, poster, className = '', active, eager = false, ...props }) {
  const video = useRef(null)
  const visible = useRef(false)

  useEffect(() => {
    const el = video.current
    const sync = () => {
      const shouldPlay = visible.current && (active === undefined || active) && !prefersReducedMotion()
      if (shouldPlay) {
        if (el.preload !== 'auto') el.preload = 'auto'
        el.play().catch(() => {})
      } else el.pause()
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting
        sync()
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(el)
    sync()
    return () => io.disconnect()
  }, [active])

  return (
    <video
      ref={video}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload={eager ? 'auto' : 'none'}
      className={className}
      {...props}
    />
  )
}
