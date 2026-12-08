import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { Eyebrow } from '../../components/Primitives'
import { testimonials } from '../../data/site'
import { Draggable, gsap, useGSAP } from '../../lib/gsap'

/** Draggable rail of quote cards with inertia, plus arrow controls. */
export default function Testimonials() {
  const root = useRef(null)
  const rail = useRef(null)
  const drag = useRef(null)

  useGSAP(
    () => {
      const bounds = () => ({ minX: Math.min(0, rail.current.parentElement.offsetWidth - rail.current.scrollWidth), maxX: 0 })
      drag.current = Draggable.create(rail.current, {
        type: 'x',
        inertia: true,
        bounds: bounds(),
        edgeResistance: 0.85,
        dragClickables: true,
        onPress() {
          this.applyBounds(bounds())
        },
      })[0]
      const onResize = () => drag.current.applyBounds(bounds())
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    },
    { scope: root },
  )

  const { contextSafe } = useGSAP({ scope: root })
  const step = contextSafe((dir) => {
    const card = rail.current.firstElementChild
    const gap = 16
    const min = Math.min(0, rail.current.parentElement.offsetWidth - rail.current.scrollWidth)
    const x = gsap.utils.clamp(min, 0, gsap.getProperty(rail.current, 'x') - dir * (card.offsetWidth + gap))
    gsap.to(rail.current, { x, duration: 0.9, ease: 'expo', onUpdate: () => drag.current?.update() })
  })

  return (
    <section ref={root} className="section-y relative overflow-hidden bg-bone-100 text-ink-950" aria-labelledby="t-title">
      <div className="wrap">
        <div className="mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between lg:mb-16">
          <div>
            <Eyebrow index="09" tone="light">
              Clients
            </Eyebrow>
            <h2 id="t-title" data-split className="h-display text-display-lg mt-6">
              Trusted with
              <br />
              what matters.
            </h2>
          </div>
          <div data-reveal className="flex gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Previous" className="grid size-14 place-items-center rounded-full border border-ink-950/20 transition-colors hover:bg-ink-950 hover:text-bone-50">
              <ArrowLeft className="size-5" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next" className="grid size-14 place-items-center rounded-full bg-ink-950 text-bone-50 transition-colors hover:bg-signal-500 hover:text-ink-950">
              <ArrowRight className="size-5" />
            </button>
          </div>
        </div>

        <div data-reveal data-cursor="Drag" className="touch-pan-y">
          <div ref={rail} className="flex w-max gap-4">
            {testimonials.map((t, i) => (
              <figure
                key={t.role}
                className={`flex w-[min(86vw,540px)] lg:w-[33.75rem] shrink-0 flex-col justify-between gap-12 rounded-3xl p-7 select-none sm:p-10 ${
                  i % 2 ? 'bg-ink-950 text-bone-50' : 'bg-white text-ink-950'
                }`}
              >
                <div>
                  <span className="h-display block text-6xl leading-none text-signal-500">“</span>
                  <blockquote className="text-lead mt-2">{t.quote}</blockquote>
                </div>
                <figcaption className="flex items-center gap-4">
                  <span className="grid size-12 place-items-center rounded-full bg-signal-500 font-mono text-sm font-semibold text-ink-950">
                    {t.initials}
                  </span>
                  <span>
                    <span className="block font-semibold">{t.role}</span>
                    <span className={`text-sm ${i % 2 ? 'text-bone-50/55' : 'text-ink-950/55'}`}>{t.company}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
