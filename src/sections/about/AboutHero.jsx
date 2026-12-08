import { useRef } from 'react'
import { usePageReady } from '../../context/TransitionContext'
import { img } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'

const facts = [
  ['1998', 'Founded in Rotterdam'],
  ['12,000', 'People, 60 countries'],
  ['186', 'Countries served'],
]

/** Oversized statement, then a harbour photo that opens out to full bleed as you scroll. */
export default function AboutHero() {
  const root = useRef(null)
  const ready = usePageReady()

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '[data-ah-frame]',
        { clipPath: 'inset(0% 4% 0% 4% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          ease: 'none',
          scrollTrigger: { trigger: '[data-ah-frame]', start: 'top 80%', end: 'top 5%', scrub: true },
        },
      )
      gsap.fromTo(
        '[data-ah-img]',
        { yPercent: -8 },
        { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '[data-ah-frame]', start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      const reduced = prefersReducedMotion()
      gsap
        .timeline()
        .from('[data-ah-fade]', { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1.1 }, 0.45)
        .from('[data-ah-rise]', { y: reduced ? 0 : 120, autoAlpha: 0, duration: 1.6 }, 0.5)
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  return (
    <section ref={root} className="relative bg-ink-950 pt-36 lg:pt-44" aria-labelledby="about-title">
      <div className="wrap">
        <p data-ah-fade className="label-mono flex items-center gap-3 text-bone-50/70">
          <span className="inline-block size-1.5 rotate-45 bg-signal-500" />
          About Northvane
        </p>
        <h1 id="about-title" data-split="hero" className="h-display text-mega mt-6">
          Built on
          <br />
          the docks<span className="text-signal-500">.</span>
        </h1>

        <div className="mt-12 grid gap-10 pb-16 lg:grid-cols-12 lg:items-end lg:pb-24">
          <p data-ah-fade className="text-lead max-w-xl text-bone-50/75 lg:col-span-5">
            Northvane started with three trucks on the Maas in 1998. Today we run one of the largest independent
            freight networks in the world, and we still answer the phone ourselves.
          </p>
          <dl className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 lg:col-span-6 lg:col-start-7">
            {facts.map(([value, label]) => (
              <div key={label} data-ah-fade className="flex flex-col">
                <dt className="label-mono order-2 mt-2 text-bone-50/50">{label}</dt>
                <dd className="h-display text-[clamp(1.6rem,1rem+2vw,3rem)] lg:text-[2.8rem] leading-none">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div data-ah-rise>
        <div data-ah-frame className="relative h-[68svh] overflow-hidden lg:h-[94svh]">
          <img
            data-ah-img
            src={img('port-sunset')}
            alt="A harbour at first light, seen from the hills above"
            className="absolute inset-x-0 -top-[9%] h-[118%] w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-ink-950/80 via-transparent to-ink-950/20" />
          <div className="wrap absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 pb-8">
            <p className="label-mono text-bone-50/70">Harbourfront · first light</p>
            <p className="label-mono hidden text-bone-50/50 sm:block">Moving freight since 1998</p>
          </div>
        </div>
      </div>
    </section>
  )
}
