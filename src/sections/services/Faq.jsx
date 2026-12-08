import { Plus } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import Button from '../../components/Button'
import { Eyebrow } from '../../components/Primitives'
import { contact, faqs } from '../../data/site'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/gsap'

function FaqItem({ index, q, a, open, onToggle }) {
  const panel = useRef(null)
  const id = useId()
  const [initiallyOpen] = useState(open)

  useGSAP(
    () => {
      gsap.to(panel.current, {
        height: open ? 'auto' : 0,
        duration: prefersReducedMotion() ? 0 : 0.75,
        ease: 'expo',
        overwrite: true,
        onComplete: () => ScrollTrigger.refresh(),
      })
    },
    { dependencies: [open] },
  )

  return (
    <div data-reveal className="border-b border-white/10">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="group flex w-full items-center gap-5 py-7 text-left sm:gap-8"
        >
          <span className="label-mono w-6 shrink-0 text-bone-50/40">{String(index + 1).padStart(2, '0')}</span>
          <span className={`flex-1 text-lg font-medium transition-colors duration-300 sm:text-2xl ${open ? 'text-bone-50' : 'text-bone-50/80 group-hover:text-signal-400'}`}>
            {q}
          </span>
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-[var(--ease-out-expo)] ${
              open ? 'rotate-45 border-signal-500 bg-signal-500 text-ink-950' : 'border-white/20 group-hover:border-bone-50/60'
            }`}
          >
            <Plus className="size-5" />
          </span>
        </button>
      </h3>
      <div ref={panel} id={id} role="region" className="overflow-hidden" style={{ height: initiallyOpen ? 'auto' : 0 }}>
        <p className="max-w-2xl pb-8 pl-11 text-lg leading-relaxed text-bone-50/65 sm:pl-14">{a}</p>
      </div>
    </div>
  )
}

/** Sticky heading on the left, single-open accordion on the right. */
export default function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section className="section-y bg-ink-950" aria-labelledby="faq-title">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow index="03">FAQ</Eyebrow>
            <h2 id="faq-title" data-split className="h-display mt-6 text-[clamp(2rem,0.9rem+2.6vw,3.6rem)] lg:text-[3.2rem] leading-[0.95]">
              Questions,
              <br />
              answered.
            </h2>
            <p data-reveal className="mt-6 max-w-sm text-bone-50/60">
              Can’t find what you need? Our desk replies in under an hour, or call us on{' '}
              <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`} className="text-bone-50 underline decoration-signal-500 underline-offset-4">
                {contact.phone}
              </a>
              .
            </p>
            <div data-reveal className="mt-8">
              <Button to="/contact" variant="ghost">
                Ask a specialist
              </Button>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 lg:col-span-7">
          {faqs.map((f, i) => (
            <FaqItem key={f.q} index={i} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </div>
      </div>
    </section>
  )
}
