import { useRef, useState } from 'react'
import { useTransition } from '../context/TransitionContext'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'
import { stopScroll } from '../lib/scroll'
import { LogoMark } from './Logo'

const STATUSES = ['Booking capacity', 'Loading container', 'Clearing customs', 'Vessel departed', 'Arriving']

/** Waits for fonts + the window load event (with a floor and a ceiling on time). */
function waitForAssets() {
  const fonts = document.fonts?.ready ?? Promise.resolve()
  const load = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true }))
  const floor = new Promise((r) => setTimeout(r, 1600))
  const ceiling = new Promise((r) => setTimeout(r, 7000))
  return Promise.race([Promise.all([fonts, load, floor]), ceiling])
}

/**
 * First-visit loader: a shipment "travels" Shanghai → Rotterdam while the counter runs,
 * then the screen splits open like container doors.
 */
export default function Preloader() {
  const root = useRef(null)
  const { finishLoading } = useTransition()
  const [done, setDone] = useState(false)

  useGSAP(
    () => {
      stopScroll()
      const counter = root.current.querySelector('[data-count]')
      const status = root.current.querySelector('[data-status]')
      const marker = root.current.querySelector('[data-marker]')
      const fill = root.current.querySelector('[data-fill]')
      const progress = { v: 0 }
      const render = () => {
        const v = Math.round(progress.v)
        counter.textContent = String(v).padStart(3, '0')
        status.textContent = STATUSES[Math.min(STATUSES.length - 1, Math.floor((v / 101) * STATUSES.length))]
        gsap.set(marker, { left: `${progress.v}%` })
        gsap.set(fill, { scaleX: progress.v / 100 })
      }

      gsap.from('[data-intro]', { autoAlpha: 0, y: 24, stagger: 0.08, duration: 1 })
      // Ease toward ~82% while assets load, then race to 100.
      const crawl = gsap.to(progress, { v: 82, duration: 3.2, ease: 'power2.out', onUpdate: render })

      let cancelled = false
      waitForAssets().then(() => {
        if (cancelled) return
        crawl.kill()
        const reduced = prefersReducedMotion()
        gsap
          .timeline({
            onComplete: () => {
              setDone(true)
            },
          })
          .to(progress, { v: 100, duration: reduced ? 0.2 : 0.7, ease: 'power2.inOut', onUpdate: render })
          .to('[data-intro]', { autoAlpha: 0, y: -20, stagger: 0.04, duration: 0.5, ease: 'power3.in' }, '+=0.15')
          .add(() => finishLoading(), '-=0.1')
          .to('[data-door="l"]', { xPercent: -100, duration: 1.3, ease: 'quart' }, '<')
          .to('[data-door="r"]', { xPercent: 100, duration: 1.3, ease: 'quart' }, '<')
          .to('[data-seam]', { scaleY: 0, duration: 0.6, ease: 'power3.in' }, '<')
      })
      return () => {
        cancelled = true
      }
    },
    { scope: root },
  )

  if (done) return null

  return (
    <div ref={root} className="fixed inset-0 z-[95] text-bone-50" role="status" aria-live="polite" aria-label="Loading Northvane">
      <div data-door="l" className="absolute inset-y-0 left-0 w-1/2 bg-ink-900">
        <div className="absolute inset-y-0 right-0 w-px bg-white/10" />
      </div>
      <div data-door="r" className="absolute inset-y-0 right-0 w-1/2 bg-ink-900" />
      <div data-seam className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-signal-500" />

      <div className="wrap relative flex h-full flex-col justify-between py-8">
        <div data-intro className="flex items-center justify-between">
          <span className="flex items-center gap-2.5">
            <LogoMark className="size-7 rotate-[18deg]" />
            <span className="h-display text-[1.05rem]">Northvane</span>
          </span>
          <span className="label-mono text-bone-50/50">Shipment NV-000001</span>
        </div>

        <div data-intro className="flex items-end justify-between gap-6">
          <p className="h-display text-[clamp(5rem,22vw,19rem)] lg:text-[19rem] leading-[0.8] tabular-nums">
            <span data-count>000</span>
          </p>
          <p className="label-mono mb-3 hidden max-w-[14rem] text-right text-bone-50/50 sm:block">
            Moving the world’s freight since 1998
          </p>
        </div>

        <div data-intro>
          <div className="mb-4 flex justify-between label-mono text-bone-50/60">
            <span>
              <span className="text-bone-50">CNSHA</span> · Shanghai
            </span>
            <span data-status className="hidden text-signal-400 sm:block">
              Booking capacity
            </span>
            <span>
              Rotterdam · <span className="text-bone-50">NLRTM</span>
            </span>
          </div>
          <div className="relative h-6">
            <div className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-white/25" />
            <div data-fill className="absolute inset-x-0 top-1/2 h-px origin-left scale-x-0 bg-signal-500" />
            <span className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-bone-50" />
            <span className="absolute top-1/2 right-0 size-2 -translate-y-1/2 rounded-full border border-bone-50" />
            <span
              data-marker
              className="absolute top-1/2 left-0 h-3.5 w-7 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-signal-500 shadow-[0_0_24px_rgba(255,90,31,0.7)]"
            >
              <span className="absolute inset-y-0.5 left-1/3 w-px bg-ink-950/30" />
              <span className="absolute inset-y-0.5 left-2/3 w-px bg-ink-950/30" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
