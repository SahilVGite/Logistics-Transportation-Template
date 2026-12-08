import { ArrowDown } from 'lucide-react'
import { useRef } from 'react'
import { LoopVideo } from '../../components/Primitives'
import { usePageReady } from '../../context/TransitionContext'
import { img, services, vid } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import { scrollToTarget } from '../../lib/scroll'

/** Full-bleed aerial footage, a big two-line claim and quick-jump chips for every service. */
export default function ServicesHero() {
  const root = useRef(null)
  const ready = usePageReady()

  // Scroll: footage drifts down slower than the page while the copy lifts and fades.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('[data-sh-media]', { yPercent: 22, ease: 'none', scrollTrigger: st })
      gsap.to('[data-sh-content]', { yPercent: -14, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: '75% top' } })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      const reduced = prefersReducedMotion()
      gsap
        .timeline()
        .fromTo('[data-sh-zoom]', { scale: reduced ? 1 : 1.22 }, { scale: 1, duration: 2.4 }, 0)
        .from('[data-sh-fade]', { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1.1 }, 0.5)
        .from('[data-sh-chip]', { y: 24, autoAlpha: 0, stagger: 0.05, duration: 0.9 }, 0.75)
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  const jump = (e, id) => {
    e.preventDefault()
    scrollToTarget(`#${id}`, { offset: -20 })
  }

  return (
    <section ref={root} className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-ink-950" aria-labelledby="services-title">
      <div className="absolute inset-0 overflow-hidden">
        <div data-sh-media className="absolute inset-0">
          <div data-sh-zoom className="absolute inset-0">
            <LoopVideo src={vid('network')} poster={img('network')} eager className="size-full object-cover" />
          </div>
        </div>
        <div className="absolute inset-0 bg-ink-950/50" />
        <div className="absolute inset-0 bg-linear-to-t from-ink-950 via-ink-950/30 to-ink-950/75" />
      </div>

      <div data-sh-content className="wrap relative z-10 pt-36 pb-10 lg:pb-14">
        <p data-sh-fade className="label-mono flex items-center gap-3 text-bone-50/70">
          <span className="inline-block size-1.5 rotate-45 bg-signal-500" />
          Services · {String(services.length).padStart(2, '0')} disciplines
        </p>
        <h1 id="services-title" data-split="hero" className="h-display text-display-xl mt-6">
          Every mode.
          <br />
          <span className="text-signal-500">One</span> partner.
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <p data-sh-fade className="text-lead max-w-xl text-bone-50/75 lg:col-span-5">
            Ocean, air, road and rail, plus the warehouses, brokers and engineers that join them up. Book one
            service, or let us run the whole chain.
          </p>
          <nav aria-label="Jump to a service" className="flex flex-wrap gap-2 lg:col-span-7 lg:justify-end">
            {services.map((s) => (
              <a
                key={s.id}
                data-sh-chip
                href={`#${s.id}`}
                onClick={(e) => jump(e, s.id)}
                className="group flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1.5 pr-4 pl-1.5 text-sm backdrop-blur-md transition-colors duration-300 hover:border-signal-500 hover:bg-signal-500 hover:text-ink-950"
              >
                <span className="grid size-7 place-items-center rounded-full bg-white/10 transition-colors group-hover:bg-ink-950/10">
                  <s.icon className="size-3.5" />
                </span>
                {s.title}
              </a>
            ))}
          </nav>
        </div>

        <div data-sh-fade className="mt-12 flex items-center justify-between border-t border-white/10 pt-5">
          <p className="label-mono text-bone-50/45">1,800 ocean lanes · 4,800 trucks · 64 hubs</p>
          <p className="label-mono flex items-center gap-2 text-bone-50/60">
            Scroll <ArrowDown className="size-3.5 animate-bounce" />
          </p>
        </div>
      </div>
    </section>
  )
}
