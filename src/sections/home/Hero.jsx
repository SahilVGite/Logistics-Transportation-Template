import { ArrowDown, Search } from 'lucide-react'
import { useRef, useState } from 'react'
import Button from '../../components/Button'
import { Marquee } from '../../components/Primitives'
import { usePageReady, useTransition } from '../../context/TransitionContext'
import { heroTicker, img, vid } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'

const statusTone = {
  Delivered: 'text-go-400',
  'In transit': 'text-signal-400',
  'Out for delivery': 'text-caution-400',
}

function Corner({ className }) {
  return <span className={`absolute size-5 border-bone-50/50 ${className}`} />
}

export default function Hero() {
  const root = useRef(null)
  const ready = usePageReady()
  const { go } = useTransition()
  const [trackId, setTrackId] = useState('')

  // Scroll: the full-bleed video tightens into a framed card while the copy lifts away.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap
        .timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=70%', scrub: true, pin: true, pinSpacing: true },
        })
        .fromTo(
          '[data-hero-media]',
          { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
          { clipPath: 'inset(9% 3.5% 9% 3.5% round 28px)', ease: 'none' },
          0,
        )
        .to('[data-hero-video]', { scale: 1.18, ease: 'none' }, 0)
        .to('[data-hero-content]', { yPercent: -12, autoAlpha: 0, ease: 'power1.in', duration: 0.45 }, 0)
        .to('[data-hero-ticker]', { yPercent: 100, autoAlpha: 0, ease: 'none', duration: 0.3 }, 0)
        .to('[data-hero-cue]', { autoAlpha: 0, ease: 'none', duration: 0.2 }, 0)
        .fromTo('[data-hero-hud]', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', duration: 0.3 }, 0)
    },
    { scope: root },
  )

  // Intro, after the preloader or page transition.
  useGSAP(
    () => {
      if (!ready) return
      const reduced = prefersReducedMotion()
      gsap
        .timeline()
        .fromTo('[data-hero-zoom]', { scale: reduced ? 1 : 1.25 }, { scale: 1, duration: 2.4, ease: 'expo' }, 0)
        .from('[data-hero-fade]', { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1.2 }, 0.55)
        .from('[data-hero-hud] > *', { autoAlpha: 0, duration: 0.8, stagger: 0.05 }, 0.8)
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  const submit = (e) => {
    e.preventDefault()
    go(`/track?id=${encodeURIComponent(trackId.trim().toUpperCase() || 'NV-48213')}`)
  }

  return (
    <section ref={root} className="relative h-svh min-h-[620px] lg:min-h-0 overflow-hidden bg-ink-950" aria-label="Introduction">
      <div data-hero-media className="absolute inset-0 overflow-hidden">
        <div data-hero-zoom className="absolute inset-0">
          <video
            data-hero-video
            src={vid('hero')}
            poster={img('hero')}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="size-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/80 via-ink-950/25 to-ink-950/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/75 via-ink-950/10 to-transparent" />

        {/* Camera-style HUD over the footage */}
        <div data-hero-hud className="pointer-events-none absolute inset-0 hidden md:block">
          <Corner className="top-24 left-[3.5%] border-t border-l" />
          <Corner className="top-24 right-[3.5%] border-t border-r" />
          <Corner className="bottom-24 left-[3.5%] border-b border-l" />
          <Corner className="right-[3.5%] bottom-24 border-r border-b" />
          <p className="label-mono absolute top-28 right-[calc(3.5%+2rem)] flex items-center gap-2 text-bone-50/70">
            <span className="size-2 animate-blink rounded-full bg-signal-500" /> Live · Terminal cam 04
          </p>
          <p className="label-mono absolute top-1/2 right-[calc(3.5%+0.5rem)] origin-right translate-x-1/2 rotate-90 text-bone-50/40">
            Berth 07 · Crane QC-12 · Wind 11 kn
          </p>
        </div>
      </div>

      <div data-hero-content className="wrap relative z-10 flex h-full flex-col justify-end pt-28 pb-28 md:pb-32">
        <p data-hero-fade className="label-mono mb-6 flex items-center gap-3 text-bone-50/70">
          <span className="inline-block size-1.5 rotate-45 bg-signal-500" />
          Ocean · Air · Road · Rail · Warehousing
        </p>
        <h1 data-split="hero" data-delay="0.25" className="h-display text-[clamp(2.7rem,10.4vw,9.6rem)] lg:text-[8.4rem] leading-[0.86]">
          We move
          <br />
          what moves
          <br />
          the <span className="text-signal-500">world.</span>
        </h1>

        <div className="mt-10 grid items-end gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-7 lg:col-span-6">
            <p data-hero-fade className="text-lead max-w-[34rem] text-bone-50/75">
              End-to-end freight across 186 countries: planned by specialists, moved on our own network and tracked to
              the minute.
            </p>
            <div data-hero-fade className="flex flex-wrap gap-3">
              <Button to="/contact" size="lg">
                Get a quote
              </Button>
              <Button to="/services" variant="ghost" size="lg" icon={false}>
                Explore services
              </Button>
            </div>
          </div>

          <form
            data-hero-fade
            onSubmit={submit}
            className="hidden w-full max-w-md justify-self-end rounded-2xl border border-white/12 bg-ink-950/45 p-5 backdrop-blur-xl lg:col-span-5 lg:col-start-8 lg:block"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="label-mono text-bone-50/60">Track a shipment</p>
              <p className="label-mono text-bone-50/35">Try NV-48213</p>
            </div>
            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 transition-colors focus-within:border-signal-500">
              <Search className="size-4 text-bone-50/50" />
              <span className="sr-only">Tracking number</span>
              <input
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                placeholder="Container, AWB or NV number"
                className="h-12 min-w-0 flex-1 bg-transparent font-mono text-sm tracking-wide uppercase outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-bone-50/35"
              />
              <button type="submit" className="rounded-lg bg-signal-500 px-3 py-1.5 text-sm font-semibold text-ink-950">
                Track
              </button>
            </label>
          </form>
        </div>
      </div>

      <div data-hero-ticker className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10 bg-ink-950/50 backdrop-blur-md">
        <Marquee speed={45} className="py-3.5">
          {heroTicker.map((s) => (
            <span key={s.id} className="label-mono flex items-center gap-3 pr-14 text-bone-50/60">
              <span className="text-bone-50">{s.id}</span>
              <span>{s.lane}</span>
              <span className="text-bone-50/30">/</span>
              <span>{s.mode}</span>
              <span className={statusTone[s.status] ?? 'text-steel-300'}>● {s.status}</span>
              <span className="text-bone-50/40">ETA {s.eta}</span>
            </span>
          ))}
        </Marquee>
      </div>

      <div data-hero-cue className="absolute right-[3.5%] bottom-20 z-10 hidden items-center gap-3 md:flex">
        <span className="label-mono text-bone-50/50">Scroll</span>
        <span className="grid size-10 place-items-center rounded-full border border-white/20">
          <ArrowDown className="size-4 animate-bounce" />
        </span>
      </div>
    </section>
  )
}
