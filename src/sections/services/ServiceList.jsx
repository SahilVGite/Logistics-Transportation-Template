import { Check } from 'lucide-react'
import { useRef, useState } from 'react'
import Button from '../../components/Button'
import { Eyebrow, Roller } from '../../components/Primitives'
import { services } from '../../data/site'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/gsap'

const pad = (n) => String(n).padStart(2, '0')

/**
 * Sticky media column (desktop): as each service scrolls past the middle of the screen,
 * its photo wipes in over the previous one and the counters roll to match.
 */
export default function ServiceList() {
  const root = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const frames = gsap.utils.toArray('[data-sl-frame]', root.current)
      const reduced = prefersReducedMotion()
      let current = 0
      let z = 1

      const show = (i) => {
        if (i === current) return
        const dir = i > current ? 1 : -1
        current = i
        setActive(i)
        const frame = frames[i]
        gsap.set(frame, { zIndex: ++z })
        if (reduced) {
          gsap.fromTo(frame, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, overwrite: true })
          return
        }
        gsap.fromTo(
          frame,
          { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'quart', overwrite: true },
        )
        gsap.fromTo(
          frame.querySelector('img'),
          { scale: 1.35, yPercent: 8 * dir },
          { scale: 1, yPercent: 0, duration: 1.6, ease: 'expo', overwrite: true },
        )
      }

      gsap.utils.toArray('[data-sl-item]', root.current).forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && show(i),
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="section-y relative bg-ink-950" aria-labelledby="sl-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="01">What we do</Eyebrow>
            <h2 id="sl-title" data-split className="h-display text-display-lg mt-6">
              Seven services.
              <br />
              One control tower.
            </h2>
          </div>
          <p data-reveal className="text-lead text-bone-50/65 lg:col-span-4 lg:col-start-9">
            Each discipline has its own specialists. All of them plug into the same live platform, so you see the
            whole journey in one place.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:mt-0 lg:grid-cols-12">
          {/* Sticky media (desktop) */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-0 flex h-svh items-center py-24">
              <div className="relative aspect-[4/5] max-h-full w-full overflow-hidden rounded-3xl bg-ink-800">
                {services.map((s, i) => (
                  <div
                    key={s.id}
                    data-sl-frame
                    className="absolute inset-0 overflow-hidden"
                    style={i === 0 ? { zIndex: 1 } : undefined}
                  >
                    <img
                      src={s.image}
                      alt=""
                      loading={i < 2 ? 'eager' : 'lazy'}
                      className="size-full object-cover"
                    />
                  </div>
                ))}
                <div className="pointer-events-none absolute inset-0 z-[60] bg-linear-to-t from-ink-950/85 via-ink-950/5 to-ink-950/35" />

                <div className="absolute inset-x-6 top-6 z-[61] flex items-start justify-between">
                  <Roller items={services.map((_, i) => pad(i + 1))} index={active} className="h-display text-6xl" lineHeight={1} />
                  <span className="label-mono rounded-full border border-white/15 bg-ink-950/50 px-3 py-1.5 text-bone-50/70 backdrop-blur">
                    of {pad(services.length)}
                  </span>
                </div>

                <div className="absolute inset-x-6 bottom-6 z-[61] flex items-end justify-between gap-6">
                  <div>
                    <Roller items={services.map((s) => s.metric[0])} index={active} className="h-display text-[2.4rem]" />
                    <Roller items={services.map((s) => s.metric[1])} index={active} className="label-mono mt-1 text-bone-50/60" />
                  </div>
                  <Roller items={services.map((s) => s.title)} index={active} className="label-mono text-right text-bone-50/80" />
                </div>
              </div>
            </div>
          </div>

          {/* Service blocks */}
          <div className="lg:col-span-6 lg:col-start-7">
            {services.map((s, i) => (
              <article
                key={s.id}
                id={s.id}
                data-sl-item
                className={`scroll-mt-20 border-t border-white/10 py-14 transition-opacity duration-700 lg:flex lg:min-h-[88svh] lg:flex-col lg:justify-center lg:py-20 ${
                  active === i ? 'lg:opacity-100' : 'lg:opacity-35'
                }`}
              >
                <div data-img-reveal className="mb-8 aspect-[16/10] overflow-hidden rounded-2xl lg:hidden">
                  <img src={s.image} alt="" loading="lazy" className="size-full object-cover" />
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`grid size-12 place-items-center rounded-full border transition-colors duration-500 ${
                      active === i ? 'border-signal-500 bg-signal-500 text-ink-950' : 'border-white/15 text-bone-50'
                    }`}
                  >
                    <s.icon className="size-5" />
                  </span>
                  <span className="label-mono text-bone-50/45">
                    {pad(i + 1)} / {pad(services.length)}
                  </span>
                </div>

                <h3 className="h-display text-display-md mt-7">{s.title}</h3>
                <p className="text-lead mt-5 max-w-xl text-bone-50/70">{s.lead}</p>

                <ul className="mt-9 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-3 border-b border-white/8 pb-3 text-bone-50/85">
                      <Check className="mt-0.5 size-4 shrink-0 text-signal-500" />
                      {p}
                    </li>
                  ))}
                </ul>

                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <Button to="/contact" size="md">
                    Quote {s.title.toLowerCase()}
                  </Button>
                  <p className="lg:hidden">
                    <span className="h-display text-2xl">{s.metric[0]}</span>{' '}
                    <span className="label-mono text-bone-50/50">{s.metric[1]}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
