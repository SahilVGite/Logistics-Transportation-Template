import { useRef } from 'react'
import Button from '../../components/Button'
import { Counter, Eyebrow, Marquee } from '../../components/Primitives'
import { img } from '../../data/site'
import { gsap, useGSAP } from '../../lib/gsap'

const meters = [
  ['Electric last-mile vans', 64],
  ['Asia–Europe volume on rail', 31],
  ['Renewable power at our sites', 87],
]

export default function Sustainability() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.utils.toArray('[data-meter]', root.current).forEach((m) => {
        gsap.fromTo(
          m,
          { scaleX: 0 },
          { scaleX: Number(m.dataset.meter) / 100, duration: 2, ease: 'expo', scrollTrigger: { trigger: m, start: 'top 90%', once: true } },
        )
      })
      gsap.fromTo(
        '[data-sus-img]',
        { scale: 1.25 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    },
    { scope: root },
  )

  return (
    <section id="sustainability" ref={root} className="relative overflow-hidden bg-ink-950" aria-labelledby="sus-title">
      <div className="relative min-h-[110svh]">
        <div className="absolute inset-0 overflow-hidden">
          <img data-sus-img src={img('sustain')} alt="Freight trucks on a highway through green farmland" loading="lazy" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-950/40 to-ink-950" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/50 to-transparent" />
        </div>

        <div className="wrap section-y relative grid gap-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="08">Sustainability</Eyebrow>
            <h2 id="sus-title" className="sr-only">
              Sustainability
            </h2>
            <p className="h-display mt-8 text-mega text-signal-500">
              <Counter value={-38} suffix="%" duration={2.6} />
            </p>
            <p data-reveal className="text-lead mt-4 max-w-lg text-bone-50/80">
              CO₂e per tonne-kilometre since 2019, on the way to net zero by 2040, verified against a science-based
              target.
            </p>
            <div data-reveal className="mt-10">
              <Button href="#" variant="light">
                2026 climate report
              </Button>
            </div>
          </div>

          <div data-reveal className="flex flex-col gap-7 rounded-3xl border border-white/10 bg-ink-950/50 p-6 backdrop-blur-xl sm:p-8 lg:col-span-5">
            {meters.map(([label, value]) => (
              <div key={label}>
                <div className="mb-3 flex items-baseline justify-between gap-4">
                  <span className="text-bone-50/80">{label}</span>
                  <span className="h-display text-2xl">
                    <Counter value={value} suffix="%" />
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div data-meter={value} className="h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-signal-600 to-signal-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative border-y border-white/10 bg-ink-950 py-6">
        <Marquee speed={70}>
          {['Biofuel ocean', 'Electric last mile', 'Rail-first corridors', 'Solar-powered hubs', 'GLEC-aligned reporting'].map((t) => (
            <span key={t} className="h-display flex items-center gap-8 pr-8 text-[clamp(2rem,5vw,4.5rem)] lg:text-[4.5rem] leading-none">
              <span className="text-outline text-bone-50/70">{t}</span>
              <span className="inline-block size-3 rotate-45 bg-signal-500" />
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  )
}
