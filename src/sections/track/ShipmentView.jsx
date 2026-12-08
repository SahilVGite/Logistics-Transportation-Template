import { Bell, Check, Link2, MapPin } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import WorldMap, { fitView } from '../../components/WorldMap'
import { usePageReady } from '../../context/TransitionContext'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import { ModeIcon, toneFor } from './shared'

function Milestone({ m, last, nextState }) {
  const lineOn = m.state === 'done' && nextState !== 'next'
  return (
    <li data-tr-ms className="relative flex gap-4 pb-7 last:pb-0">
      {!last && (
        <span className={`absolute top-9 bottom-1 left-[15px] w-0.5 rounded-full ${lineOn ? 'bg-signal-500' : 'bg-white/10'}`} aria-hidden="true" />
      )}
      <span
        className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full ${
          m.state === 'done'
            ? 'bg-signal-500 text-ink-950'
            : m.state === 'current'
              ? 'border-2 border-signal-500 bg-ink-900'
              : 'border-2 border-white/15 bg-ink-900'
        }`}
      >
        {m.state === 'done' && <Check className="size-4" strokeWidth={2.5} />}
        {m.state === 'current' && (
          <>
            <span className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-signal-500" />
            <span className="size-2.5 rounded-full bg-signal-500" />
          </>
        )}
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <p className={`font-medium ${m.state === 'next' ? 'text-bone-50/50' : 'text-bone-50'}`}>{m.label}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-bone-50/50">
          <MapPin className="size-3.5" /> {m.place}
        </p>
      </div>
      <p className={`label-mono pt-1.5 text-right ${m.state === 'current' ? 'text-signal-400' : 'text-bone-50/45'}`}>{m.time}</p>
    </li>
  )
}

/** The full tracking result: overview, live route map, details and milestones. */
export default function ShipmentView({ id, s }) {
  const root = useRef(null)
  const ready = usePageReady()
  const [copied, setCopied] = useState(false)
  const [notify, setNotify] = useState('idle')
  const tone = toneFor(s.status)
  const pct = Math.round(s.progress * 100)

  const routes = useMemo(
    () => [{ id, points: s.route, progress: s.progress, bulge: 0.12, labels: [s.from.city, s.to.city] }],
    [id, s],
  )
  const view = useMemo(() => fitView(s.route, { aspect: 16 / 9, pad: 0.18 }), [s])

  useGSAP(
    () => {
      if (!ready) return
      const reduced = prefersReducedMotion()
      const tl = gsap.timeline({ delay: 0.2 })
      tl.from('[data-tr-in]', { y: reduced ? 0 : 50, autoAlpha: 0, stagger: 0.08, duration: 1.1 }, 0)
        .from('[data-tr-ms]', { x: reduced ? 0 : -24, autoAlpha: 0, stagger: 0.07, duration: 0.8 }, 0.35)
      if (!reduced) {
        tl.from('[data-tr-bar]', { scaleX: 0, duration: 2, ease: 'power3.inOut' }, 0.4)
          .from('[data-tr-vehicle]', { left: '0%', duration: 2, ease: 'power3.inOut' }, 0.4)
          .from('[data-tr-pct]', { textContent: 0, snap: { textContent: 1 }, duration: 2, ease: 'power3.inOut' }, 0.4)
      }
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const details = [
    ['Mode', s.mode],
    ['Carrier', s.carrier],
    ['Unit', s.container],
    ['Gross weight', s.weight],
  ]

  return (
    <section ref={root} className="bg-ink-950 pb-24 lg:pb-36" aria-label={`Shipment ${id}`}>
      <div className="wrap grid gap-5 lg:grid-cols-12">
        {/* Overview + map */}
        <div data-tr-in className="overflow-hidden rounded-3xl border border-white/10 bg-ink-900 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4 p-6 sm:p-8">
            <div>
              <p className="label-mono text-bone-50/45">Shipment</p>
              <p className="h-display mt-2 text-3xl sm:text-4xl">{id}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${tone.ring} ${tone.text}`}>
                <span className={`size-2 rounded-full ${tone.bg} ${s.progress < 1 ? 'animate-pulse' : ''}`} />
                {s.status}
              </span>
              <p className="label-mono text-bone-50/50">{s.progress < 1 ? `ETA ${s.eta}` : s.eta}</p>
            </div>
          </div>

          {/* Origin → destination with a vehicle riding the progress bar */}
          <div className="px-6 pb-8 sm:px-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="h-display text-[clamp(1.8rem,1rem+3vw,3.6rem)] lg:text-[3.6rem] leading-none">{s.from.code}</p>
                <p className="mt-2 text-sm text-bone-50/55">{s.from.city}</p>
              </div>
              <p className="label-mono pb-1 text-bone-50/45">
                <span data-tr-pct>{pct}</span>% complete
              </p>
              <div className="text-right">
                <p className="h-display text-[clamp(1.8rem,1rem+3vw,3.6rem)] lg:text-[3.6rem] leading-none">{s.to.code}</p>
                <p className="mt-2 text-sm text-bone-50/55">{s.to.city}</p>
              </div>
            </div>
            <div className="relative mt-8 h-1 rounded-full bg-white/10">
              <span data-tr-bar className="absolute inset-y-0 left-0 origin-left rounded-full bg-signal-500" style={{ width: `${pct}%` }} />
              <span
                data-tr-vehicle
                className="absolute top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-ink-900 bg-signal-500 text-ink-950"
                style={{ left: `${pct}%` }}
              >
                <ModeIcon mode={s.mode} className="size-4" />
              </span>
            </div>
          </div>

          <div className="relative border-t border-white/10 bg-ink-950/60">
            <WorldMap routes={routes} view={view} drawIn={ready} dotColor="rgba(139,150,165,0.38)" />
            <p className="label-mono absolute top-4 left-4 flex items-center gap-2 rounded-full bg-ink-950/70 px-3 py-1.5 text-bone-50/70 backdrop-blur">
              <span className="size-1.5 animate-blink rounded-full bg-signal-500" /> Live position
            </p>
          </div>

          <dl className="grid grid-cols-2 border-t border-white/10 md:grid-cols-4">
            {details.map(([k, v], i) => (
              <div key={k} className={`p-6 ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'border-t md:border-t-0' : ''} ${i > 0 ? 'md:border-l' : ''} border-white/10`}>
                <dt className="label-mono text-bone-50/45">{k}</dt>
                <dd className="mt-2 text-sm text-bone-50/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Milestones + actions */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div data-tr-in className="rounded-3xl border border-white/10 bg-ink-900 p-6 sm:p-8">
            <div className="mb-7 flex items-center justify-between">
              <p className="label-mono text-bone-50/60">Milestones</p>
              <p className="label-mono text-bone-50/40">
                {s.milestones.filter((m) => m.state === 'done').length}/{s.milestones.length}
              </p>
            </div>
            <ol>
              {s.milestones.map((m, i) => (
                <Milestone key={m.label + m.time} m={m} last={i === s.milestones.length - 1} nextState={s.milestones[i + 1]?.state} />
              ))}
            </ol>
          </div>

          <div data-tr-in className="rounded-3xl border border-white/10 bg-ink-900 p-6 sm:p-8">
            <p className="label-mono text-bone-50/60">Stay in the loop</p>
            {notify === 'done' ? (
              <p className="mt-4 flex items-center gap-2 text-go-400">
                <Check className="size-4" /> You’ll get an email at every milestone (demo).
              </p>
            ) : (
              <form
                className="mt-4 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  setNotify('done')
                }}
              >
                <label htmlFor="notify-email" className="sr-only">
                  Email for milestone alerts
                </label>
                <input
                  id="notify-email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 text-sm outline-none transition-colors placeholder:text-bone-50/35 focus:border-signal-500"
                />
                <button type="submit" className="grid size-12 place-items-center rounded-xl bg-bone-50 text-ink-950 transition-colors hover:bg-signal-500" aria-label="Notify me">
                  <Bell className="size-4" />
                </button>
              </form>
            )}
            <button
              type="button"
              onClick={copy}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 py-3 text-sm transition-colors hover:border-bone-50/50"
            >
              {copied ? <Check className="size-4 text-go-400" /> : <Link2 className="size-4" />}
              {copied ? 'Link copied' : 'Copy tracking link'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
