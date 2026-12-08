import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'
import Button from './Button'

/**
 * Signal-orange closing band shared by inner pages: a headline, two actions and an
 * image card that tilts upright as it scrolls into view.
 */
export default function CtaBand({
  eyebrow = 'Next step',
  title = (
    <>
      Ready when
      <br />
      you are.
    </>
  ),
  text = 'Tell us what, where and when. A specialist replies within one business hour, with a plan and a price.',
  image,
  primary = { label: 'Get a quote', to: '/contact' },
  secondary = { label: 'Track a shipment', to: '/track' },
}) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion() || !image) return
      gsap.fromTo(
        '[data-cta-card]',
        { rotate: -8, yPercent: 18, scale: 0.86 },
        {
          rotate: 3,
          yPercent: -6,
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom 40%', scrub: true },
        },
      )
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative overflow-hidden bg-signal-500 text-ink-950">
      <div className="wrap grid items-center gap-12 py-24 lg:grid-cols-12 lg:py-36">
        <div className="lg:col-span-7">
          <p data-reveal className="label-mono flex items-center gap-3 text-ink-950/60">
            <span className="inline-block size-1.5 rotate-45 bg-ink-950" />
            {eyebrow}
          </p>
          <h2 data-split className="h-display text-display-lg mt-6">
            {title}
          </h2>
          <p data-reveal className="text-lead mt-8 max-w-xl text-ink-950/75">
            {text}
          </p>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            <Button to={primary.to} variant="dark" size="lg">
              {primary.label}
            </Button>
            {secondary && (
              <Button to={secondary.to} variant="ghostDark" size="lg" icon={false}>
                {secondary.label}
              </Button>
            )}
          </div>
        </div>

        {image && (
          <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div data-cta-card className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-[0_40px_80px_-30px_rgba(5,7,11,0.55)]">
              <img src={image} alt="" loading="lazy" className="size-full object-cover" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-ink-950/80 p-4 text-bone-50 backdrop-blur">
                <div>
                  <p className="label-mono text-bone-50/50">Avg. reply time</p>
                  <p className="h-display mt-1 text-2xl">47 min</p>
                </div>
                <span className="flex items-center gap-2 text-sm text-go-400">
                  <span className="size-2 animate-pulse rounded-full bg-go-400" /> Desk online
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
