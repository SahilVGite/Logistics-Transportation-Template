import { ArrowUpRight } from 'lucide-react'
import { Eyebrow } from '../../components/Primitives'
import { contact, offices } from '../../data/site'
import useClock, { zonedParts } from '../../hooks/useClock'

function OfficeCard({ office, now, index }) {
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: office.zone, hour: '2-digit', minute: '2-digit' }).format(now)
  const { hour, day } = zonedParts(now, office.zone)
  const open = day >= 1 && day <= 5 && hour >= 8 && hour < 18

  return (
    <article data-reveal className="group">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-ink-950/10">
        <img
          src={office.image}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-linear-to-t from-ink-950/80 via-ink-950/0 to-ink-950/20" />
        <div className="absolute inset-x-5 top-5 flex items-center justify-between">
          <span className="label-mono rounded-full bg-ink-950/60 px-3 py-1.5 text-bone-50/80 backdrop-blur">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium backdrop-blur ${
              open ? 'bg-go-400/90 text-ink-950' : 'bg-ink-950/60 text-bone-50/70'
            }`}
          >
            <span className={`size-1.5 rounded-full ${open ? 'animate-pulse bg-ink-950' : 'bg-bone-50/50'}`} />
            {open ? 'Open now' : 'Closed'}
          </span>
        </div>
        <div className="absolute inset-x-5 bottom-5 text-bone-50">
          <p className="h-display text-[clamp(1.5rem,0.7rem+1.25vw,2.2rem)] lg:text-[1.8rem] leading-none">{office.city}</p>
          <p className="mt-2 font-mono text-2xl tabular-nums text-bone-50/85">{time}</p>
        </div>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="label-mono text-ink-950/50">{office.role}</p>
          <p className="mt-2 text-ink-950/75">{office.address}</p>
        </div>
        <a
          href={`mailto:${contact.email}?subject=${encodeURIComponent(`${office.city} office`)}`}
          aria-label={`Email the ${office.city} office`}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-ink-950/15 transition-all duration-500 hover:rotate-45 hover:border-signal-500 hover:bg-signal-500"
        >
          <ArrowUpRight className="size-5" />
        </a>
      </div>
    </article>
  )
}

/** Regional offices with live local time and open/closed status (Mon–Fri, 08:00–18:00 local). */
export default function Offices() {
  const now = useClock(15000)

  return (
    <section className="section-y bg-bone-50 text-ink-950" aria-labelledby="offices-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="02" tone="light">
              Offices
            </Eyebrow>
            <h2 id="offices-title" data-split className="h-display text-display-lg mt-6">
              Four time zones.
              <br />
              Always awake.
            </h2>
          </div>
          <p data-reveal className="text-lead text-ink-950/65 lg:col-span-4 lg:col-start-9">
            Regional headquarters run the follow-the-sun operations desk, so a real person picks up whatever the hour.
          </p>
        </div>

        <div className="mt-14 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {offices.map((o, i) => (
            <OfficeCard key={o.city} office={o} now={now} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
