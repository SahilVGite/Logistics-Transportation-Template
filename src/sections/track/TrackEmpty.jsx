import { ArrowUpRight, SearchX } from 'lucide-react'
import { useRef } from 'react'
import WorldMap from '../../components/WorldMap'
import { usePageReady } from '../../context/TransitionContext'
import { demoShipments } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import { DEMO_IDS, ModeIcon, toneFor } from './shared'

const routes = DEMO_IDS.map((id) => ({ id, points: demoShipments[id].route, progress: demoShipments[id].progress, bulge: 0.12 }))

/** Shown with no tracking number (or an unknown one): the demo shipments on a world map. */
export default function TrackEmpty({ id, onPick }) {
  const root = useRef(null)
  const ready = usePageReady()

  useGSAP(
    () => {
      if (!ready) return
      gsap.from('[data-te-in]', { y: prefersReducedMotion() ? 0 : 40, autoAlpha: 0, stagger: 0.08, duration: 1.1, delay: 0.3 })
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  return (
    <section ref={root} className="bg-ink-950 pb-24 lg:pb-36">
      <div className="wrap">
        {id && (
          <div data-te-in role="status" className="mb-5 flex flex-col gap-4 rounded-3xl border border-signal-500/30 bg-signal-500/8 p-6 sm:flex-row sm:items-center sm:p-8">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-signal-500/15 text-signal-400">
              <SearchX className="size-5" />
            </span>
            <div>
              <p className="text-lg font-medium">
                No shipment found for <span className="font-mono text-signal-400">{id}</span>
              </p>
              <p className="mt-1 text-bone-50/55">
                Check the number on your booking confirmation, or pick one of the demo shipments below.
              </p>
            </div>
          </div>
        )}

        <div data-te-in className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900">
          <div className="flex flex-wrap items-center justify-between gap-3 p-6 sm:p-8">
            <p className="label-mono text-bone-50/60">Sample shipments · live map</p>
            <p className="label-mono text-bone-50/40">3 active of 1,284 in the network</p>
          </div>
          <WorldMap routes={routes} dotColor="rgba(139,150,165,0.35)" />
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {DEMO_IDS.map((demo) => {
            const s = demoShipments[demo]
            const tone = toneFor(s.status)
            return (
              <button
                key={demo}
                type="button"
                data-te-in
                onClick={() => onPick(demo)}
                className="group rounded-3xl border border-white/10 bg-ink-900 p-6 text-left transition-colors duration-500 hover:border-signal-500/60 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-white/5 transition-colors duration-500 group-hover:bg-signal-500 group-hover:text-ink-950">
                    <ModeIcon mode={s.mode} className="size-5" />
                  </span>
                  <ArrowUpRight className="size-5 text-bone-50/40 transition-transform duration-500 group-hover:rotate-45 group-hover:text-bone-50" />
                </div>
                <p className="mt-6 font-mono text-lg">{demo}</p>
                <p className="mt-1 text-bone-50/60">
                  {s.from.city} → {s.to.city}
                </p>
                <div className="mt-6 h-1 rounded-full bg-white/10">
                  <span className={`block h-full rounded-full ${tone.bg}`} style={{ width: `${s.progress * 100}%` }} />
                </div>
                <p className={`label-mono mt-3 ${tone.text}`}>● {s.status}</p>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
