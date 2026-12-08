import { ArrowUp } from 'lucide-react'
import { useRef } from 'react'
import { contact, footerColumns, hubClocks } from '../data/site'
import useClock, { zonedParts } from '../hooks/useClock'
import { gsap, useGSAP } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import Button, { Roll } from './Button'
import { LogoMark } from './Logo'
import TransitionLink from './TransitionLink'

function HubClock({ city, zone, now }) {
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now)
  const { hour } = zonedParts(now, zone)
  const day = hour >= 6 && hour < 20
  return (
    <li className="flex items-center justify-between gap-4 border-b border-white/8 py-2.5">
      <span className="flex items-center gap-2 text-bone-50/80">
        <span className={`size-1.5 rounded-full ${day ? 'bg-caution-400' : 'bg-steel-400'}`} />
        {city}
      </span>
      <span className="font-mono text-sm tabular-nums text-bone-50/60">{time}</span>
    </li>
  )
}

export default function Footer() {
  const root = useRef(null)
  const now = useClock()

  useGSAP(
    () => {
      gsap.from('[data-foot-cta] > *', {
        y: 60,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1.2,
        scrollTrigger: { trigger: '[data-foot-cta]', start: 'top 85%', once: true },
      })
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="relative overflow-hidden bg-ink-950 pt-24 text-bone-50 lg:pt-36">
      <div className="wrap">
        <div data-foot-cta className="flex flex-col gap-10 border-b border-white/10 pb-16 lg:flex-row lg:items-end lg:justify-between lg:pb-24">
          <h2 className="h-display text-display-lg max-w-[12ch]">
            Let’s move <span className="text-signal-500">something.</span>
          </h2>
          <div className="flex max-w-md flex-col gap-6">
            <p className="text-lead text-bone-50/65">
              Tell us what, where and when. A logistics specialist replies within one business hour with a route and a
              firm rate.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button to="/contact" size="lg">
                Request a quote
              </Button>
              <Button href={`mailto:${contact.email}`} variant="ghost" size="lg" icon={false}>
                {contact.email}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <p className="label-mono mb-5 text-bone-50/40">Hub time</p>
            <ul>
              {hubClocks.map((hub) => (
                <HubClock key={hub.city} {...hub} now={now} />
              ))}
            </ul>
          </div>
          {footerColumns.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <p className="label-mono mb-5 text-bone-50/40">{col.title}</p>
              <ul className="flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <TransitionLink to={link.to} className="group text-bone-50/80 hover:text-bone-50">
                        <Roll>{link.label}</Roll>
                      </TransitionLink>
                    ) : (
                      <a href={link.href} className="group text-bone-50/80 hover:text-bone-50" target="_blank" rel="noreferrer">
                        <Roll>{link.label} ↗</Roll>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="sm:col-span-2 lg:col-span-2">
            <p className="label-mono mb-5 text-bone-50/40">Freight briefing</p>
            <p className="mb-4 text-sm text-bone-50/60">Monthly rate outlook and capacity alerts. No spam.</p>
            <form
              className="flex items-center gap-2 border-b border-white/20 pb-2 focus-within:border-signal-500"
              onSubmit={(e) => {
                e.preventDefault()
                e.currentTarget.reset()
                e.currentTarget.querySelector('button').textContent = '✓'
              }}
            >
              <label htmlFor="newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter"
                type="email"
                required
                placeholder="you@company.com"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-bone-50/30"
              />
              <button type="submit" className="grid size-9 place-items-center rounded-full bg-signal-500 text-ink-950" aria-label="Subscribe">
                →
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="wrap flex flex-col gap-4 border-t border-white/10 py-6 text-sm text-bone-50/50 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <LogoMark className="size-4" /> © {now.getFullYear()} Northvane Logistics. Template content.
        </p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-bone-50">
            Privacy
          </a>
          <a href="#" className="hover:text-bone-50">
            Terms
          </a>
          <button
            type="button"
            onClick={() => scrollToTarget(0, { duration: 2 })}
            className="flex items-center gap-2 hover:text-bone-50"
          >
            Back to top <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  )
}
