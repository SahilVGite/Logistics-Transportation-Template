import { Eye, Leaf, ShieldCheck, Users } from 'lucide-react'
import { useRef } from 'react'
import { Counter, Eyebrow } from '../../components/Primitives'
import { values } from '../../data/site'
import { gsap } from '../../lib/gsap'

const icons = [ShieldCheck, Eye, Leaf, Users]

const numbers = [
  { value: 12000, label: 'People in 60 countries' },
  { value: 4800, label: 'Trucks on the road' },
  { value: 52, label: 'Countries with own brokers' },
  { value: 41, suffix: '%', label: 'Less CO₂ per tonne-km since 2019' },
]

/** Card that tilts toward the pointer in 3D, with a spotlight that follows it. */
function TiltCard({ children }) {
  const card = useRef(null)

  const onMove = (e) => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const r = card.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    card.current.style.setProperty('--mx', `${x * 100}%`)
    card.current.style.setProperty('--my', `${y * 100}%`)
    gsap.to(card.current, {
      rotateY: (x - 0.5) * 14,
      rotateX: (0.5 - y) * 14,
      transformPerspective: 900,
      duration: 0.6,
      ease: 'power3.out',
    })
  }
  const onLeave = () => gsap.to(card.current, { rotateX: 0, rotateY: 0, duration: 1, ease: 'elastic.out(1, 0.5)' })

  return (
    <div
      ref={card}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative flex min-h-[22rem] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-ink-900 p-7 transition-colors duration-500 hover:border-signal-500/50 [transform-style:preserve-3d] lg:min-h-[26rem]"
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(255,90,31,0.16), transparent 60%)' }}
      />
      {children}
    </div>
  )
}

export default function Values() {
  return (
    <section className="section-y bg-ink-950" aria-labelledby="values-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="03">What we stand for</Eyebrow>
            <h2 id="values-title" data-split className="h-display text-display-lg mt-6">
              Four rules.
              <br />
              We don’t bend them.
            </h2>
          </div>
          <p data-reveal className="text-lead text-bone-50/65 lg:col-span-4 lg:col-start-9">
            They decide who we hire, which partners we work with and what we do when something goes wrong.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {values.map((v, i) => {
            const Icon = icons[i]
            return (
              <div key={v.title} data-reveal>
                <TiltCard>
                  <div className="relative flex items-start justify-between [transform:translateZ(40px)]">
                    <span className="grid size-14 place-items-center rounded-2xl bg-white/5 text-bone-50 transition-colors duration-500 group-hover:bg-signal-500 group-hover:text-ink-950">
                      <Icon className="size-6" />
                    </span>
                    <span className="label-mono text-bone-50/35">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="relative [transform:translateZ(30px)]">
                    <h3 className="h-display-narrow text-3xl leading-tight">{v.title}</h3>
                    <p className="mt-3 text-bone-50/60">{v.text}</p>
                  </div>
                </TiltCard>
              </div>
            )
          })}
        </div>

        <dl className="mt-20 grid grid-cols-2 border-t border-white/10 lg:mt-28 lg:grid-cols-4">
          {numbers.map((n, i) => (
            <div
              key={n.label}
              data-reveal
              className={`flex flex-col gap-3 border-white/10 py-8 pr-4 ${i % 2 ? 'pl-6' : ''} ${i > 0 ? 'lg:border-l lg:pl-8' : ''} ${
                i % 2 ? 'border-l' : ''
              }`}
            >
              <dt className="label-mono order-2 text-bone-50/50">{n.label}</dt>
              <dd className="h-display text-[clamp(2.2rem,1rem+3.4vw,4.8rem)] lg:text-[4rem] leading-none">
                <Counter value={n.value} suffix={n.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
