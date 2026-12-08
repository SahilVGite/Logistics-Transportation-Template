import { forwardRef, useImperativeHandle, useRef } from 'react'
import { gsap } from '../lib/gsap'

const COLUMNS = 6

/**
 * Full-screen shutter between routes: columns rise like container doors closing,
 * a route label flashes, then the columns lift away to reveal the next page.
 */
const PageTransition = forwardRef(function PageTransition(_, ref) {
  const root = useRef(null)
  const label = useRef(null)
  const bar = useRef(null)

  useImperativeHandle(ref, () => ({
    cover(text) {
      return new Promise((resolve) => {
        const cols = root.current.querySelectorAll('[data-col]')
        label.current.textContent = text
        gsap
          .timeline({ onComplete: resolve })
          .set(root.current, { autoAlpha: 1 })
          .fromTo(
            cols,
            { scaleY: 0, transformOrigin: '50% 100%' },
            { scaleY: 1, duration: 0.75, ease: 'quart', stagger: { each: 0.05, from: 'start' } },
          )
          .fromTo(label.current, { yPercent: 110 }, { yPercent: 0, duration: 0.7 }, '-=0.35')
          .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'quart' }, '<')
      })
    },
    reveal() {
      return new Promise((resolve) => {
        const cols = root.current.querySelectorAll('[data-col]')
        gsap
          .timeline({ onComplete: resolve })
          .to(label.current, { yPercent: -110, duration: 0.5, ease: 'power3.in' })
          .to(bar.current, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.4, ease: 'power3.in' }, '<')
          .to(
            cols,
            { scaleY: 0, transformOrigin: '50% 0%', duration: 0.8, ease: 'quart', stagger: { each: 0.05, from: 'end' } },
            '-=0.15',
          )
          .set(root.current, { autoAlpha: 0 })
          .set(bar.current, { transformOrigin: '0% 50%' })
      })
    },
  }))

  return (
    <div ref={root} className="pointer-events-none invisible fixed inset-0 z-[80]" aria-hidden="true">
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div
            key={i}
            data-col
            className={`h-full flex-1 scale-y-0 ${i === COLUMNS - 1 ? 'bg-signal-500' : 'bg-ink-850'} border-r border-white/5`}
          />
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-5">
          <div className="overflow-hidden">
            <p ref={label} className="h-display text-display-md text-bone-50" />
          </div>
          <div className="h-px w-40 overflow-hidden bg-white/10">
            <div ref={bar} className="h-full w-full origin-left scale-x-0 bg-signal-500" />
          </div>
        </div>
      </div>
    </div>
  )
})

export default PageTransition
