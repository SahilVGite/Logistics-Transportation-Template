import { Mail, MapPin, Phone } from 'lucide-react'
import { useRef } from 'react'
import { Roll } from '../components/Button'
import { contact } from '../data/site'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useReveals from '../hooks/useReveals'
import { usePageReady } from '../context/TransitionContext'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'
import Offices from '../sections/contact/Offices'
import QuoteForm from '../sections/contact/QuoteForm'

const channels = [
  { icon: Phone, label: 'Call the desk', value: contact.phone, href: `tel:${contact.phone.replace(/[^+\d]/g, '')}` },
  { icon: Mail, label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
  { icon: MapPin, label: 'Global HQ', value: contact.address },
]

export default function Contact() {
  const root = useRef(null)
  const ready = usePageReady()
  useReveals(root)
  useDocumentTitle('Contact & quote')

  useGSAP(
    () => {
      if (!ready) return
      const reduced = prefersReducedMotion()
      gsap
        .timeline({ delay: 0.4 })
        .from('[data-ct-fade]', { y: reduced ? 0 : 30, autoAlpha: 0, stagger: 0.08, duration: 1.1 })
        .from('[data-ct-form]', { y: reduced ? 0 : 80, autoAlpha: 0, duration: 1.4 }, 0.15)
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  return (
    <div ref={root}>
      <section className="relative overflow-hidden bg-ink-950 pt-36 pb-24 lg:pt-44 lg:pb-36" aria-labelledby="contact-title">
        <div
          className="pointer-events-none absolute -top-40 -left-40 size-[46rem] rounded-full bg-[radial-gradient(circle,rgba(255,90,31,0.14),transparent_65%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(246,244,240,1)_1px,transparent_1px),linear-gradient(90deg,rgba(246,244,240,1)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
          aria-hidden="true"
        />

        <div className="wrap relative grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p data-ct-fade className="label-mono flex items-center gap-3 text-bone-50/70">
              <span className="inline-block size-1.5 rotate-45 bg-signal-500" />
              Contact &amp; quote
            </p>
            <h1 id="contact-title" data-split="hero" className="h-display text-display-lg mt-6">
              Tell us
              <br />
              what’s
              <br />
              moving<span className="text-signal-500">.</span>
            </h1>
            <p data-ct-fade className="text-lead mt-8 max-w-md text-bone-50/70">
              Four quick steps and a specialist will come back with a plan and a price within one business hour.
            </p>

            <ul className="mt-12 border-t border-white/10">
              {channels.map((c) => {
                const body = (
                  <>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/5 transition-colors duration-500 group-hover:bg-signal-500 group-hover:text-ink-950">
                      <c.icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="label-mono block text-bone-50/45">{c.label}</span>
                      <span className="mt-1 block truncate text-bone-50">{c.href ? <Roll>{c.value}</Roll> : c.value}</span>
                    </span>
                  </>
                )
                return (
                  <li key={c.label} data-ct-fade className="border-b border-white/10">
                    {c.href ? (
                      <a href={c.href} className="group flex items-center gap-4 py-4">
                        {body}
                      </a>
                    ) : (
                      <div className="group flex items-center gap-4 py-4">{body}</div>
                    )}
                  </li>
                )
              })}
            </ul>

            <p data-ct-fade className="mt-8 flex items-center gap-3 text-sm text-bone-50/60">
              <span className="relative flex size-2.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-go-400 opacity-60 motion-reduce:animate-none" />
                <span className="relative size-2.5 rounded-full bg-go-400" />
              </span>
              Desk online · average first reply 47 min
            </p>
          </div>

          <div data-ct-form className="lg:col-span-7">
            <QuoteForm />
          </div>
        </div>
      </section>

      <Offices />
    </div>
  )
}
