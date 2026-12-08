import { useRef, useState } from 'react'
import { Eyebrow, Roller } from '../../components/Primitives'
import { img, timeline } from '../../data/site'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'

const photos = ['trucks-fog', 'j-ocean', 'apron', 'rail', 'network', 'lastmile', 'port-sunset']
const pad = (n) => String(n).padStart(2, '0')

/**
 * Milestones: the year on the left is sticky and rolls like an odometer as each
 * chapter on the right passes the reading line.
 */
export default function Timeline() {
  const root = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      gsap.utils.toArray('[data-tl-item]', root.current).forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: 'top 60%',
          end: 'bottom 60%',
          onToggle: (self) => self.isActive && setActive(i),
        })
      })
      gsap.fromTo(
        '[data-tl-bar]',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-tl-list]', start: 'top 60%', end: 'bottom 60%', scrub: true } },
      )
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-bone-50 text-ink-950" aria-labelledby="tl-title">
      <div className="wrap grid gap-10 pt-24 pb-12 lg:grid-cols-12 lg:py-0">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center">
            <Eyebrow index="02" tone="light">
              Milestones
            </Eyebrow>
            <h2 id="tl-title" data-split className="h-display text-display-md mt-6">
              28 years
              <br />
              in motion.
            </h2>
            <div className="mt-12 hidden lg:block">
              <Roller
                items={timeline.map((t) => t.year)}
                index={active}
                lineHeight={0.92}
                className="h-display text-[clamp(6rem,12vw,12.5rem)] lg:text-[10.8rem] text-signal-500"
              />
              <div className="mt-8 flex items-center gap-5">
                <span className="label-mono text-ink-950/50">
                  {pad(active + 1)} / {pad(timeline.length)}
                </span>
                <span className="h-0.5 flex-1 bg-ink-950/10">
                  <span
                    className="block h-full origin-left bg-ink-950 transition-transform duration-700 ease-[var(--ease-out-expo)]"
                    style={{ transform: `scaleX(${(active + 1) / timeline.length})` }}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>

        <ol data-tl-list className="relative lg:col-span-6 lg:col-start-7 lg:py-[18svh]">
          <span className="absolute top-0 bottom-0 left-0 w-0.5 bg-ink-950/10" aria-hidden="true">
            <span data-tl-bar className="block size-full origin-top bg-signal-500" />
          </span>
          {timeline.map((t, i) => (
            <li
              key={t.year}
              data-tl-item
              className="relative flex flex-col justify-center py-12 pl-10 lg:min-h-[78svh] lg:pl-16"
            >
              <span
                className={`absolute top-1/2 left-px size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-colors duration-500 ${
                  i <= active ? 'border-signal-500 bg-signal-500' : 'border-ink-950/20 bg-bone-50'
                }`}
                aria-hidden="true"
              />
              <p className="h-display mb-5 text-5xl text-signal-600 lg:hidden">{t.year}</p>
              <div data-img-reveal className="aspect-[16/10] overflow-hidden rounded-2xl bg-ink-950/5">
                <img src={img(photos[i])} alt="" loading="lazy" className="size-full object-cover" />
              </div>
              <h3 className="h-display-narrow text-display-sm mt-8">{t.title}</h3>
              <p className="mt-4 max-w-md text-lg text-ink-950/65">{t.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
