import { useRef } from 'react'
import { Eyebrow } from '../../components/Primitives'
import { journey } from '../../data/site'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/gsap'

const TOTAL_DAYS = 29
// Elapsed day at each stage node (matches the `time` field of each journey stage).
const STAGE_DAYS = [0, 2, 9, 27, 28, 29]

/**
 * "From factory floor to front door": a pinned horizontal story on desktop
 * (route line draws itself, a container marker rides along it), a vertical timeline on mobile.
 */
export default function Journey() {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const pin = root.current.querySelector('[data-pin]')
        const track = root.current.querySelector('[data-track]')
        const svg = root.current.querySelector('[data-route]')
        const path = svg.querySelector('[data-route-path]')
        const ghost = svg.querySelector('[data-route-ghost]')
        const marker = svg.querySelector('[data-marker]')
        const stages = gsap.utils.toArray('[data-stage]', root.current)
        const nodes = gsap.utils.toArray('[data-node]', svg)
        const dayEl = root.current.querySelector('[data-day]')
        const stepEl = root.current.querySelector('[data-step]')
        const bar = root.current.querySelector('[data-progress]')

        let nodeAt = []

        // Build the route in real pixels so the marker isn't distorted.
        const buildRoute = () => {
          // The drawing is 120 units tall; on screen it scales with the rest of the layout.
          const scale = svg.clientHeight / 120 || 1
          const w = track.scrollWidth / scale
          svg.setAttribute('viewBox', `0 0 ${w} 120`)
          svg.style.width = `${track.scrollWidth}px`
          const pts = stages.map((s, i) => [(s.offsetLeft + s.offsetWidth * 0.32) / scale, i % 2 ? 86 : 34])
          pts.unshift([0, 60])
          pts.push([w, 60])
          let d = `M ${pts[0][0]} ${pts[0][1]}`
          for (let i = 1; i < pts.length; i++) {
            const [x0, y0] = pts[i - 1]
            const [x1, y1] = pts[i]
            const dx = (x1 - x0) / 2
            d += ` C ${x0 + dx} ${y0}, ${x1 - dx} ${y1}, ${x1} ${y1}`
          }
          path.setAttribute('d', d)
          ghost.setAttribute('d', d)
          nodes.forEach((n, i) => {
            n.setAttribute('transform', `translate(${pts[i + 1][0]} ${pts[i + 1][1]})`)
          })

          // Where along the path (0–1, by length) each node sits, so the counters
          // switch exactly when the marker reaches a node.
          const total = path.getTotalLength()
          const samples = 600
          let s = 0
          nodeAt = stages.map((_, i) => {
            const x = pts[i + 1][0]
            while (s < samples && path.getPointAtLength((s / samples) * total).x < x) s++
            return s / samples
          })
        }
        buildRoute()

        const dayAt = (p) => {
          if (p <= nodeAt[0]) return 0
          for (let i = 1; i < nodeAt.length; i++) {
            if (p <= nodeAt[i]) {
              const t = (p - nodeAt[i - 1]) / (nodeAt[i] - nodeAt[i - 1] || 1)
              return STAGE_DAYS[i - 1] + (STAGE_DAYS[i] - STAGE_DAYS[i - 1]) * t
            }
          }
          return TOTAL_DAYS
        }

        const distance = () => track.scrollWidth - window.innerWidth
        let active = -2

        const scroll = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            pin: true,
            scrub: 1,
            start: 'top top',
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
            onRefreshInit: buildRoute,
          },
          // Runs on every scrubbed frame, so the counters stay in step with the marker
          // (both share the same scrub smoothing).
          onUpdate() {
            const p = this.progress()
            dayEl.textContent = String(Math.floor(dayAt(p))).padStart(2, '0')
            gsap.set(bar, { scaleX: p })
            // Index of the last node the marker has passed (-1 before the first).
            let idx = -1
            while (idx + 1 < nodeAt.length && p >= nodeAt[idx + 1] - 0.003) idx++
            if (idx !== active) {
              active = idx
              stepEl.textContent = journey[Math.max(0, idx)].step
              nodes.forEach((n, i) => n.classList.toggle('is-active', i <= idx))
            }
          },
        })

        const st = { trigger: pin, start: 'top top', end: () => `+=${distance()}`, scrub: 1, invalidateOnRefresh: true }
        gsap.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: st })
        gsap.to(marker, {
          ease: 'none',
          motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true },
          scrollTrigger: st,
        })

        stages.forEach((stage) => {
          const media = stage.querySelector('[data-stage-media]')
          gsap.fromTo(
            media,
            { xPercent: -10, scale: 1.18 },
            {
              xPercent: 10,
              scale: 1.18,
              ease: 'none',
              scrollTrigger: { trigger: stage, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: true },
            },
          )
          gsap.from(stage.querySelectorAll('[data-stage-in]'), {
            y: 50,
            autoAlpha: 0,
            stagger: 0.07,
            duration: 1,
            scrollTrigger: { trigger: stage, containerAnimation: scroll, start: 'left 72%', toggleActions: 'play none none reverse' },
          })
        })

        return () => ScrollTrigger.refresh()
      })

      mm.add('(max-width: 1023px)', () => {
        gsap.fromTo(
          '[data-vline]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: '[data-track]', start: 'top 70%', end: 'bottom 70%', scrub: true },
          },
        )
        gsap.utils.toArray('[data-stage]', root.current).forEach((stage) => {
          gsap.from(stage.querySelectorAll('[data-stage-in], [data-stage-frame]'), {
            y: 40,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 1,
            scrollTrigger: { trigger: stage, start: 'top 80%', once: true },
          })
        })
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  const reduced = typeof window !== 'undefined' && prefersReducedMotion()

  return (
    <section ref={root} className="relative bg-bone-100 text-ink-950" aria-labelledby="journey-title">
      <div data-pin className="relative overflow-hidden lg:h-svh" style={reduced ? { overflowX: 'auto' } : undefined}>
        {/* Header strip */}
        <div className="wrap relative z-10 flex flex-col gap-6 pt-24 pb-10 lg:absolute lg:inset-x-0 lg:top-0 lg:flex-row lg:items-end lg:justify-between lg:pt-28 lg:pb-0">
          <div>
            <Eyebrow index="04" tone="light">
              The journey
            </Eyebrow>
            <h2 id="journey-title" className="h-display text-display-md mt-5 max-w-[16ch]">
              Factory floor to front door.
            </h2>
          </div>
          <div className={`hidden items-end gap-10 lg:flex ${reduced ? 'lg:hidden' : ''}`}>
            <div>
              <p className="label-mono text-ink-950/45">Elapsed</p>
              <p className="h-display text-4xl tabular-nums">
                Day <span data-day>00</span>
                <span className="text-ink-950/30">/{TOTAL_DAYS}</span>
              </p>
            </div>
            <div>
              <p className="label-mono text-ink-950/45">Stage</p>
              <p className="h-display text-4xl tabular-nums">
                <span data-step>01</span>
                <span className="text-ink-950/30">/06</span>
              </p>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 top-0 hidden h-1 bg-ink-950/10 lg:block">
          <div data-progress className="h-full origin-left scale-x-0 bg-signal-500" />
        </div>

        {/* Track */}
        <div
          data-track
          className="wrap relative flex flex-col gap-16 pb-24 lg:absolute lg:inset-y-0 lg:left-0 lg:w-max lg:max-w-none lg:flex-row lg:items-center lg:gap-[6.3rem] lg:px-[5.4rem] lg:pt-36 lg:pb-28"
        >
          <span data-vline className="absolute top-0 bottom-24 left-[calc(clamp(1.15rem,3.6vw,4rem)+11px)] w-0.5 origin-top bg-signal-500 lg:hidden" />

          <div className="hidden w-[27rem] shrink-0 lg:block">
            <p className="h-display-narrow text-display-sm leading-tight">
              29 days. 9,400 nautical miles. Six hand-offs.{' '}
              <span className="text-signal-600">Zero surprises.</span>
            </p>
            <p className="mt-6 max-w-sm text-ink-950/60">
              Follow one real-world shipment of auto components from a supplier in Suzhou to a plant in Düsseldorf. Keep
              scrolling.
            </p>
          </div>

          {journey.map((s) => (
            <article key={s.id} data-stage className="relative pl-12 lg:w-[57.5rem] lg:shrink-0 lg:pl-0">
              <span className="absolute top-1 left-[5px] size-4 rounded-full border-[3px] border-bone-100 bg-signal-500 lg:hidden" />
              <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-10">
                <div data-stage-frame className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-ink-900">
                  <img data-stage-media src={s.image} alt={`${s.title}, ${s.place}`} loading="lazy" className="size-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
                  <p className="label-mono absolute bottom-4 left-4 flex items-center gap-2 text-bone-50">
                    <span className="size-1.5 rounded-full bg-go-400" /> {s.time}
                  </p>
                  <p className="label-mono absolute top-4 right-4 rounded-full bg-ink-950/60 px-2.5 py-1 text-bone-50/80 backdrop-blur">
                    {s.place}
                  </p>
                </div>
                <div>
                  <p data-stage-in className="h-display text-outline text-[clamp(3rem,6vw,6rem)] lg:text-[5.4rem] leading-none text-ink-950/25">
                    {s.step}
                  </p>
                  <h3 data-stage-in className="h-display mt-3 text-display-sm">
                    {s.title}
                  </h3>
                  <p data-stage-in className="mt-4 max-w-md text-ink-950/70">
                    {s.text}
                  </p>
                  <dl data-stage-in className="mt-6 grid grid-cols-3 gap-3 border-t border-ink-950/12 pt-4">
                    {s.data.map(([k, v]) => (
                      <div key={k}>
                        <dt className="label-mono text-[0.62rem] text-ink-950/45">{k}</dt>
                        <dd className="mt-1 font-mono text-sm">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </article>
          ))}

          {/* Route line (desktop) */}
          <svg
            data-route
            className="pointer-events-none absolute bottom-[4vh] left-0 hidden h-[7.5rem] overflow-visible lg:block"
            aria-hidden="true"
          >
            <path data-route-ghost fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
            <path data-route-path fill="none" stroke="#ff5a1f" strokeWidth="2.5" strokeLinecap="round" />
            {journey.map((s) => (
              <g key={s.id} data-node className="[&.is-active_circle:first-child]:fill-signal-500">
                <circle r="7" className="fill-bone-100 stroke-ink-950/40 transition-colors duration-500" strokeWidth="2" />
                <text y="-16" textAnchor="middle" className="fill-ink-950/50 font-mono text-[10px] tracking-widest uppercase">
                  {s.step} {s.title}
                </text>
              </g>
            ))}
            <g data-marker>
              <circle r="18" fill="#ff5a1f" opacity="0.18" />
              <rect x="-15" y="-8" width="30" height="16" rx="2" fill="#ff5a1f" />
              <path d="M-7 -6 V6 M0 -6 V6 M7 -6 V6" stroke="#0a0e14" strokeOpacity="0.35" strokeWidth="1.2" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  )
}
