import { ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Eyebrow } from '../../components/Primitives'
import { industries } from '../../data/site'
import { gsap, useGSAP } from '../../lib/gsap'

/** Big typographic list; on desktop an image card trails the cursor and swaps per row. */
export default function Industries() {
  const root = useRef(null)
  const preview = useRef(null)
  const mover = useRef(null)
  const [hovered, setHovered] = useState(0)

  const { contextSafe } = useGSAP(() => gsap.set(preview.current, { scale: 0.6 }), { scope: root })

  const onEnterList = contextSafe(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    gsap.to(preview.current, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'expo' })
  })
  const onLeaveList = contextSafe(() => gsap.to(preview.current, { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: 'power3' }))
  const onMove = contextSafe((e) => {
    if (!mover.current.xTo) {
      mover.current.xTo = gsap.quickTo(mover.current, 'x', { duration: 0.7, ease: 'power3' })
      mover.current.yTo = gsap.quickTo(mover.current, 'y', { duration: 0.7, ease: 'power3' })
      mover.current.rTo = gsap.quickTo(mover.current, 'rotate', { duration: 0.9, ease: 'power3' })
      mover.current.lastX = e.clientX
    }
    const r = root.current.getBoundingClientRect()
    mover.current.xTo(e.clientX - r.left)
    mover.current.yTo(e.clientY - r.top)
    mover.current.rTo(gsap.utils.clamp(-10, 10, (e.clientX - mover.current.lastX) * 0.6))
    mover.current.lastX = e.clientX
  })

  return (
    <section ref={root} className="section-y relative overflow-hidden bg-bone-50 text-ink-950" aria-labelledby="ind-title">
      <div className="wrap">
        <div className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="07" tone="light">
              Industries
            </Eyebrow>
            <h2 id="ind-title" data-split className="h-display text-display-lg mt-6">
              Built for cargo
              <br />
              that can’t wait.
            </h2>
          </div>
          <p data-reveal className="text-lead text-ink-950/65 lg:col-span-4 lg:col-start-9">
            Sector teams who speak your language, from production schedules to cold-chain validation.
          </p>
        </div>

        <ul onPointerEnter={onEnterList} onPointerLeave={onLeaveList} onPointerMove={onMove} className="border-b border-ink-950/12">
          {industries.map((ind, i) => (
            <li key={ind.name} data-reveal>
              <a
                href="/services"
                onPointerEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onClick={(e) => e.preventDefault()}
                className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden border-t border-ink-950/12 py-5 sm:gap-8 md:grid-cols-[4rem_1fr_minmax(0,22rem)_auto] lg:py-7"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-ink-950 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
                <img src={ind.image} alt="" loading="lazy" className="relative size-14 rounded-lg object-cover md:hidden" />
                <span className="label-mono relative hidden text-ink-950/40 transition-colors duration-500 group-hover:text-bone-50/50 md:block">
                  0{i + 1}
                </span>
                <span className="h-display-narrow relative text-[clamp(1.6rem,1rem+3.4vw,4.6rem)] lg:text-[4rem] leading-none transition-[color,translate] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-4 group-hover:text-bone-50">
                  {ind.name}
                </span>
                <span className="relative hidden text-ink-950/60 transition-colors duration-500 group-hover:text-bone-50/70 md:block">
                  {ind.note}
                </span>
                <span className="relative grid size-11 place-items-center rounded-full border border-ink-950/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-signal-500 group-hover:bg-signal-500">
                  <ArrowUpRight className="size-5" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Cursor-follow preview (desktop) */}
      <div ref={mover} className="pointer-events-none absolute top-0 left-0 z-10 hidden [@media(pointer:fine)]:block">
        <div
          ref={preview}
          className="invisible relative -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl shadow-2xl"
          style={{ width: 'clamp(13.75rem, 20vw, 18rem)', aspectRatio: '4 / 5' }}
        >
          {industries.map((ind, i) => (
            <img
              key={ind.name}
              src={ind.image}
              alt=""
              loading="lazy"
              className={`absolute inset-0 size-full object-cover transition-[opacity,scale] duration-700 ${
                hovered === i ? 'scale-100 opacity-100' : 'scale-110 opacity-0'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
