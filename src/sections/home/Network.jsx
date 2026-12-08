import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Counter, Eyebrow } from '../../components/Primitives'
import { hubs } from '../../data/site'
import useInView from '../../hooks/useInView'

const Globe = lazy(() => import('../../three/Globe'))

function LocalTime({ lng }) {
  // Approximate solar-offset local time is enough for a hub card readout.
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])
  const offset = Math.round(lng / 15)
  const t = new Date(now.getTime() + offset * 3600000)
  return (
    <>
      {String(t.getUTCHours()).padStart(2, '0')}:{String(t.getUTCMinutes()).padStart(2, '0')} UTC{offset >= 0 ? '+' : ''}
      {offset}
    </>
  )
}

export default function Network() {
  const stage = useRef(null)
  const near = useInView(stage, { rootMargin: '400px 0px' })
  const visible = useInView(stage, { rootMargin: '100px 0px', once: false })
  const [focus, setFocus] = useState(null)
  const hub = hubs.find((h) => h.id === focus) ?? hubs[0]

  return (
    <section id="network" className="section-y relative overflow-hidden bg-ink-950" aria-labelledby="network-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[-10%] size-[80vw] max-w-[1100px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(93,127,176,0.18),transparent_62%)]"
      />
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-4">
          <Eyebrow index="03">Global network</Eyebrow>
          <h2 id="network-title" data-split className="h-display text-display-md mt-6">
            64 hubs.
            <br />
            1,800 lanes.
            <br />
            <span className="text-signal-500">One network.</span>
          </h2>
          <p data-reveal className="mt-6 max-w-md text-bone-50/65">
            We own the critical nodes, including port offices, air gateways, rail terminals and distribution centres, so
            hand-offs happen inside one system instead of between five companies.
          </p>

          <div data-reveal className="mt-10">
            <p className="label-mono mb-3 text-bone-50/40">Select a hub</p>
            <div className="flex flex-wrap gap-2">
              {hubs.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setFocus(h.id)}
                  aria-pressed={focus === h.id}
                  className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-300 ${
                    focus === h.id
                      ? 'border-signal-500 bg-signal-500 text-ink-950'
                      : 'border-white/12 text-bone-50/70 hover:border-white/40 hover:text-bone-50'
                  }`}
                >
                  {h.city}
                </button>
              ))}
            </div>
          </div>

          <div data-reveal className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md" aria-live="polite">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="h-display text-xl">{hub.city}</p>
                <p className="text-sm text-bone-50/55">{hub.country}</p>
              </div>
              <span className="label-mono rounded-md bg-signal-500/15 px-2 py-1 text-signal-400">{hub.code}</span>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-white/10 pt-4 text-sm">
              <div className="col-span-3 sm:col-span-1">
                <dt className="label-mono mb-1 text-bone-50/40">Role</dt>
                <dd className="text-bone-50/85">{hub.role}</dd>
              </div>
              <div>
                <dt className="label-mono mb-1 text-bone-50/40">Volume</dt>
                <dd className="text-bone-50/85">{hub.volume}</dd>
              </div>
              <div>
                <dt className="label-mono mb-1 text-bone-50/40">Local</dt>
                <dd className="font-mono text-bone-50/85">
                  <LocalTime lng={hub.lng} />
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="relative lg:col-span-8">
          <div ref={stage} data-cursor="Drag" className="relative mx-auto aspect-square w-full max-w-[min(100%,88vh)]">
            {near ? (
              <Suspense fallback={<GlobeFallback />}>
                <Globe focus={focus} onSelect={setFocus} active={visible} />
              </Suspense>
            ) : (
              <GlobeFallback />
            )}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
            {[
              [1286, 'Vessels tracked live'],
              [3.2, 'Days avg. port dwell', 1],
              [17, 'Air gateways'],
            ].map(([v, l, d]) => (
              <div key={l}>
                <p className="h-display text-2xl sm:text-3xl">
                  <Counter value={v} decimals={d ?? 0} />
                </p>
                <p className="label-mono mt-1 text-bone-50/45">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function GlobeFallback() {
  return (
    <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#1c2531,#0a0e14_70%)] shadow-[0_0_120px_rgba(93,127,176,0.25)]" />
  )
}
