import { useRef } from 'react'
import { Eyebrow } from '../../components/Primitives'
import { img } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'

// [name] = inline photo pill, ^word = highlighted word.
const STATEMENT =
  'We started with [trucks-fog] three trucks and one promise: ^own ^the ^outcome. Today [j-hub] twelve thousand people keep it, by road, rail, sea and [wing] air, for every box, every time.'

const tokens = STATEMENT.split(' ').map((t) => {
  if (t.startsWith('[')) return { type: 'img', src: img(t.slice(1, -1)) }
  if (t.startsWith('^')) return { type: 'word', text: t.slice(1), hot: true }
  return { type: 'word', text: t }
})

/** A scroll-read statement: words light up in sequence and photo pills open inline. */
export default function Manifesto() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '[data-mf-text]', start: 'top 82%', end: 'bottom 48%', scrub: true },
      })
      gsap.utils.toArray('[data-mf-token]', root.current).forEach((el, i) => {
        if (el.dataset.mfToken === 'img') {
          tl.fromTo(el, { width: 0, opacity: 0.4 }, { width: '2.3em', opacity: 1, duration: 0.6, ease: 'power2.out' }, i * 0.1)
        } else {
          tl.fromTo(el, { opacity: 0.14 }, { opacity: 1, duration: 0.3, ease: 'none' }, i * 0.1)
        }
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="section-y bg-ink-950" aria-label="Our story">
      <div className="wrap">
        <Eyebrow index="01">Our story</Eyebrow>
        <p data-mf-text className="h-display-narrow text-statement mt-10 max-w-[33ch] lg:mt-14">
          {tokens.map((t, i) =>
            t.type === 'img' ? (
              <span
                key={i}
                data-mf-token="img"
                className="mx-[0.12em] inline-block h-[0.78em] w-[2.3em] overflow-hidden rounded-full align-[-0.06em]"
              >
                <img src={t.src} alt="" loading="lazy" className="size-full object-cover" />
              </span>
            ) : (
              <span key={i}>
                <span data-mf-token="word" className={t.hot ? 'text-signal-500' : undefined}>
                  {t.text}
                </span>{' '}
              </span>
            ),
          )}
        </p>

        <div className="mt-16 grid gap-10 border-t border-white/10 pt-10 md:grid-cols-2 lg:mt-24 lg:grid-cols-12">
          <p data-reveal className="text-bone-50/65 lg:col-span-4">
            We are still independent and still privately owned. That lets us invest in our own trucks, hubs and
            software instead of chasing the next quarter.
          </p>
          <p data-reveal className="text-bone-50/65 lg:col-span-4 lg:col-start-6">
            Every account has one named operations lead who owns the shipment from booking to proof of delivery. No
            call centres, no hand-offs, no excuses.
          </p>
          <p data-reveal className="label-mono self-end text-bone-50/45 lg:col-span-2 lg:col-start-11 lg:text-right">
            The founding crew, 1998
          </p>
        </div>
      </div>
    </section>
  )
}
