import { useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Button from '../components/Button'
import { img } from '../data/site'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useReveals from '../hooks/useReveals'
import { usePageReady } from '../context/TransitionContext'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'

// A looping, slightly lost route for the container to wander along.
const LOOP =
  'M 140 470 C 260 160, 520 90, 650 300 S 1010 600, 1090 270 S 780 40, 470 250 S 40 640, 140 470 Z'

export default function NotFound() {
  const root = useRef(null)
  const ready = usePageReady()
  const { pathname } = useLocation()
  useReveals(root)
  useDocumentTitle('Lost in transit')

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.to('[data-nf-marker]', {
        motionPath: { path: '[data-nf-path]', align: '[data-nf-path]', alignOrigin: [0.5, 0.5], autoRotate: true },
        duration: 16,
        repeat: -1,
        ease: 'none',
      })
      gsap.to('[data-nf-path]', { strokeDashoffset: -64, duration: 2.4, repeat: -1, ease: 'none' })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      gsap.from('[data-nf-fade]', { y: prefersReducedMotion() ? 0 : 30, autoAlpha: 0, stagger: 0.08, duration: 1.1, delay: 0.5 })
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  return (
    <section ref={root} className="relative flex min-h-svh items-center overflow-hidden bg-ink-950 pt-32 pb-20" aria-labelledby="nf-title">
      <img src={img('desert')} alt="" className="absolute inset-0 size-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-linear-to-b from-ink-950/70 via-ink-950/75 to-ink-950" />

      <p
        aria-hidden="true"
        className="h-display text-outline pointer-events-none absolute right-[-2vw] bottom-[-4vw] text-[34vw] leading-none text-bone-50/10 select-none"
      >
        404
      </p>

      <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <path data-nf-path d={LOOP} fill="none" stroke="rgba(246,244,240,0.28)" strokeWidth="2" strokeDasharray="8 8" />
        <g data-nf-marker>
          <rect x="-22" y="-11" width="44" height="22" rx="3" fill="#ff5a1f" />
          {[-14, -7, 0, 7, 14].map((x) => (
            <line key={x} x1={x} x2={x} y1="-7" y2="7" stroke="#05070b" strokeOpacity="0.35" strokeWidth="1.5" />
          ))}
        </g>
      </svg>

      <div className="wrap relative z-10">
        <p data-nf-fade className="label-mono flex items-center gap-3 text-bone-50/70">
          <span className="size-2 animate-blink rounded-full bg-signal-500" />
          Error 404 · Status: address unknown
        </p>
        <h1 id="nf-title" data-split="hero" className="h-display text-mega mt-6">
          Lost in
          <br />
          transit<span className="text-signal-500">.</span>
        </h1>
        <p data-nf-fade className="text-lead mt-8 max-w-lg text-bone-50/70">
          This page has been rerouted, retired or never existed. Even our best drivers couldn’t find it.
        </p>
        <div data-nf-fade className="mt-10 flex flex-wrap gap-3">
          <Button to="/" size="lg">
            Back to home
          </Button>
          <Button to="/track" variant="ghost" size="lg" icon={false}>
            Track a shipment
          </Button>
        </div>
        <p data-nf-fade className="label-mono mt-14 max-w-full truncate text-bone-50/35">
          Requested route: {pathname}
        </p>
      </div>
    </section>
  )
}
