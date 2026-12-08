import { ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import Button from '../../components/Button'
import { Eyebrow, LoopVideo } from '../../components/Primitives'
import TransitionLink from '../../components/TransitionLink'
import { modes } from '../../data/site'
import { gsap, useGSAP } from '../../lib/gsap'

/**
 * Five freight modes as panels. Desktop: hover expands a panel horizontally and plays its film.
 * Mobile: tap expands a panel vertically.
 */
export default function Modes() {
  const root = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      gsap.from('[data-panel]', {
        yPercent: 18,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1.3,
        scrollTrigger: { trigger: '[data-panels]', start: 'top 82%', once: true },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="section-y relative bg-bone-50 text-ink-950" aria-labelledby="modes-title">
      <div className="wrap">
        <div className="mb-14 grid gap-8 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="02" tone="light">
              Services
            </Eyebrow>
            <h2 id="modes-title" data-split className="h-display text-display-lg mt-6">
              Every mode.
              <br />
              One network.
            </h2>
          </div>
          <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:col-start-9">
            <p data-reveal className="text-lead text-ink-950/65">
              Mix and switch modes on a single booking. We pick the fastest, cheapest or lowest-carbon route, and tell you
              the trade-offs.
            </p>
            <span data-reveal>
              <Button to="/services" variant="dark">
                All services
              </Button>
            </span>
          </div>
        </div>

        <div data-panels className="flex flex-col gap-2 lg:h-[44rem] lg:min-h-0 lg:flex-row">
          {modes.map((m, i) => {
            const isActive = active === i
            const Icon = m.icon
            return (
              <article
                key={m.id}
                data-panel
                data-active={isActive}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                tabIndex={0}
                aria-expanded={isActive}
                className="group/panel relative h-[92px] cursor-pointer overflow-hidden rounded-2xl bg-ink-900 text-bone-50 outline-none transition-[height,flex-grow] duration-[900ms] ease-[var(--ease-out-expo)] focus-visible:ring-2 focus-visible:ring-signal-500 data-[active=true]:h-[520px] lg:h-auto lg:flex-[1_1_0%] lg:data-[active=true]:h-auto lg:data-[active=true]:flex-[4.6_1_0%]"
              >
                <img
                  src={m.poster}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 size-full object-cover transition-[opacity,scale] duration-1000 ${
                    isActive ? 'scale-100 opacity-100' : 'scale-110 opacity-45'
                  }`}
                />
                <LoopVideo
                  src={m.video}
                  active={isActive}
                  className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${isActive ? 'opacity-100' : 'opacity-0'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/95 via-ink-950/35 to-ink-950/20" />

                {/* Collapsed label */}
                <div
                  className={`absolute inset-0 flex items-center justify-between px-6 transition-opacity duration-500 lg:flex-col lg:items-center lg:justify-between lg:px-0 lg:py-7 ${
                    isActive ? 'pointer-events-none opacity-0' : 'opacity-100 delay-200'
                  }`}
                >
                  <span className="label-mono text-bone-50/60">{m.index}</span>
                  <span className="h-display text-xl lg:rotate-180 lg:text-2xl lg:[writing-mode:vertical-rl]">{m.title}</span>
                  <Icon className="size-5 text-signal-500" strokeWidth={1.5} />
                </div>

                {/* Expanded content */}
                <div
                  className={`absolute inset-0 flex flex-col justify-between p-6 transition-all duration-700 sm:p-8 lg:p-10 ${
                    isActive ? 'translate-y-0 opacity-100 delay-300' : 'pointer-events-none translate-y-6 opacity-0'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-full bg-signal-500 text-ink-950">
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <span className="label-mono text-bone-50/70">
                        {m.index} / {String(modes.length).padStart(2, '0')}
                      </span>
                    </span>
                    <span className="label-mono hidden rounded-full border border-white/20 px-3 py-1.5 text-bone-50/80 sm:block">
                      {m.transit}
                    </span>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
                    <div>
                      <h3 className="h-display text-display-sm">{m.title}</h3>
                      <p className="mt-4 max-w-md text-bone-50/75">{m.text}</p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {m.points.map((p) => (
                          <li key={p} className="rounded-full bg-white/10 px-3 py-1.5 text-sm backdrop-blur-md">
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex items-end justify-between gap-4 lg:flex-col lg:items-end">
                      <p className="text-left lg:text-right">
                        <span className="h-display block text-display-sm text-signal-500">{m.stat[0]}</span>
                        <span className="text-sm text-bone-50/60">{m.stat[1]}</span>
                      </p>
                      <TransitionLink
                        to={`/services#${m.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="group/link flex items-center gap-2 text-sm font-medium"
                        tabIndex={isActive ? 0 : -1}
                      >
                        Explore
                        <span className="grid size-9 place-items-center rounded-full bg-bone-50 text-ink-950 transition-transform duration-500 group-hover/link:rotate-45">
                          <ArrowUpRight className="size-4" />
                        </span>
                      </TransitionLink>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
