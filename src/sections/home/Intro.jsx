import { useRef } from 'react'
import { Counter, Eyebrow } from '../../components/Primitives'
import { stats } from '../../data/site'
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../../lib/gsap'

export default function Intro() {
  const root = useRef(null)

  // Words light up one by one as the statement scrolls through the viewport.
  useGSAP(
    () => {
      const el = root.current.querySelector('[data-fill]')
      SplitText.create(el, {
        type: 'words',
        autoSplit: true,
        onSplit(self) {
          if (prefersReducedMotion()) return
          return gsap.fromTo(
            self.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.12,
              scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true },
            },
          )
        },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="section-y relative bg-ink-950">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-3">
            <Eyebrow index="01">Who we are</Eyebrow>
            <p data-reveal className="label-mono text-bone-50/35">
              Est. 1998 · Rotterdam
            </p>
          </div>
          <p data-fill className="h-display-narrow text-statement font-medium lg:col-span-9">
            Northvane plans, moves and delivers freight for <span className="text-signal-500">2,400 companies</span> by
            sea, air, road and rail. Every box, every minute, visible on one screen, with one team accountable from
            first mile to last.
          </p>
        </div>

        <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 lg:mt-32 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="relative pt-6">
              <span data-line className="absolute inset-x-0 top-0 h-px bg-bone-50/15" />
              <p className="h-display text-display-md">
                <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </p>
              <p data-reveal className="mt-3 text-bone-50/55">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
