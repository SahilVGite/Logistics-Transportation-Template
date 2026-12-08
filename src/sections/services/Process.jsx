import { useRef } from 'react'
import { Eyebrow } from '../../components/Primitives'
import { process } from '../../data/site'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'

const timing = ['< 1 hour', 'Same day', '24 / 7', 'On arrival']

/**
 * "How it works": on desktop the section pins and a signal line runs through the four
 * steps, switching each one on as it arrives. On mobile the line runs vertically.
 */
export default function Process() {
  const root = useRef(null)

  useGSAP(
    () => {
      const steps = gsap.utils.toArray('[data-pr-step]', root.current)
      const setOn = (count) => steps.forEach((s, i) => s.toggleAttribute('data-on', i < count))
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        setOn(0)
        gsap.fromTo(
          '[data-pr-fill]',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { trigger: '[data-pr-pin]', start: 'top top', end: '+=130%', pin: true, scrub: 0.6 },
            onUpdate() {
              // Step i switches on when the line reaches its node (nodes sit at i / n).
              const p = this.progress()
              setOn(steps.filter((_, i) => p >= i / steps.length + 0.015).length)
            },
          },
        )
      })

      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        setOn(0)
        gsap.fromTo(
          '[data-pr-vfill]',
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-pr-list]', start: 'top 65%', end: 'bottom 65%', scrub: true } },
        )
        steps.forEach((step) =>
          ScrollTrigger.create({
            trigger: step,
            start: 'top 65%',
            onEnter: () => step.setAttribute('data-on', ''),
            onLeaveBack: () => step.removeAttribute('data-on'),
          }),
        )
      })

      mm.add('(prefers-reduced-motion: reduce)', () => setOn(steps.length))
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-bone-50 text-ink-950" aria-labelledby="pr-title">
      <div data-pr-pin className="wrap flex min-h-svh flex-col justify-center py-24 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="02" tone="light">
              How it works
            </Eyebrow>
            <h2 id="pr-title" data-split className="h-display text-display-lg mt-6">
              Four steps.
              <br />
              Zero guesswork.
            </h2>
          </div>
          <p data-reveal className="text-lead text-ink-950/65 lg:col-span-4 lg:col-start-9">
            From first quote to final invoice, every shipment follows the same playbook, whatever the mode.
          </p>
        </div>

        <div data-pr-list className="relative mt-16 lg:mt-24">
          {/* Track: horizontal on desktop, vertical on mobile */}
          <div className="absolute top-6 right-0 left-0 hidden h-0.5 bg-ink-950/10 lg:block">
            <div data-pr-fill className="h-full origin-left bg-signal-500" />
          </div>
          <div className="absolute top-2 bottom-2 left-6 w-0.5 bg-ink-950/10 lg:hidden">
            <div data-pr-vfill className="size-full origin-top bg-signal-500" />
          </div>

          <ol className="grid gap-14 lg:grid-cols-4 lg:gap-10">
            {process.map((p, i) => (
              <li key={p.step} data-pr-step className="group relative pl-20 lg:pl-0">
                <span className="absolute top-0 left-0 grid size-12 place-items-center rounded-full border-2 border-ink-950/15 bg-bone-50 font-mono text-sm transition-all duration-500 group-data-[on]:scale-110 group-data-[on]:border-signal-500 group-data-[on]:bg-signal-500 lg:relative">
                  {p.step}
                </span>
                <div className="transition-opacity duration-700 group-data-[on]:opacity-100 lg:mt-10 lg:opacity-30">
                  <p className="label-mono text-ink-950/50">{timing[i]}</p>
                  <h3 className="h-display mt-3 text-[clamp(1.9rem,1rem+2.4vw,3.4rem)] lg:text-[3.15rem] leading-none">{p.title}</h3>
                  <p className="mt-4 max-w-xs text-ink-950/65">{p.text}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="h-display text-outline pointer-events-none absolute -top-6 right-0 hidden text-[7rem] leading-none text-ink-950/8 transition-colors duration-700 group-data-[on]:text-signal-500/40 lg:block"
                >
                  {p.step}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
