import {
  AlertTriangle,
  ChartNoAxesColumn,
  CheckCircle2,
  Code,
  FileCheck2,
  Gauge,
  LayoutGrid,
  Leaf,
  Package,
  Plane,
  Settings,
  Ship,
  Thermometer,
  TrainFront,
  Truck,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Eyebrow } from '../../components/Primitives'
import WorldMap from '../../components/WorldMap'
import { controlTower } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'

// Static, so the map doesn't re-measure its routes every time the dashboard ticks.
const routes = controlTower.map((s) => ({ id: s.id, points: s.points, progress: s.progress, bulge: 0.12 }))

const modeIcon = { Ocean: Ship, Air: Plane, Road: Truck, Rail: TrainFront }
const statusTone = {
  'On schedule': 'bg-go-400/15 text-go-400',
  Ahead: 'bg-sky-400/15 text-sky-300',
  'Border hold': 'bg-caution-400/15 text-caution-400',
}

const alertPool = [
  { icon: AlertTriangle, tone: 'text-caution-400', title: 'NV-61428 held at border', meta: 'Re-route via Brest proposed · +18 h' },
  { icon: CheckCircle2, tone: 'text-go-400', title: 'NV-30951 delivered early', meta: 'Milan · 32 min ahead of window' },
  { icon: Thermometer, tone: 'text-sky-300', title: 'Reefer NVLU 882011 stable', meta: '4.0 °C · humidity 88%' },
  { icon: Ship, tone: 'text-signal-400', title: 'Rotterdam congestion easing', meta: 'Avg. berth wait now 6 h' },
  { icon: FileCheck2, tone: 'text-go-400', title: 'Customs pre-cleared', meta: 'NV-90314 · London Heathrow' },
]

const features = [
  { icon: Gauge, title: 'Predictive ETA', text: 'Models trained on nine years of milestones predict arrival within ±4 hours, days in advance.' },
  { icon: FileCheck2, title: 'Customs on autopilot', text: 'Declarations pre-filled from your commercial invoice and filed before the vessel berths.' },
  { icon: Leaf, title: 'Carbon per shipment', text: 'GLEC-aligned CO₂e for every booking, with lower-carbon alternatives priced side by side.' },
]

function useLiveNumber(base, spread, ms = 2600) {
  const [v, setV] = useState(base)
  useEffect(() => {
    const id = setInterval(() => setV(base + Math.round((Math.random() - 0.5) * spread)), ms)
    return () => clearInterval(id)
  }, [base, spread, ms])
  return v
}

function Dashboard() {
  const active = useLiveNumber(1284, 18)
  const [alerts, setAlerts] = useState(alertPool.slice(0, 4))
  const [clock, setClock] = useState(() => new Date())

  useEffect(() => {
    let i = 4
    const id = setInterval(() => {
      setAlerts((list) => [alertPool[i % alertPool.length], ...list.slice(0, 3)])
      setClock(new Date())
      i++
    }, 4200)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="overflow-hidden rounded-[22px] border border-white/10 bg-ink-900 text-left shadow-[0_80px_140px_-50px_rgba(0,0,0,0.9)]">
      {/* window chrome */}
      <div className="flex items-center justify-between gap-4 border-b border-white/8 bg-ink-850 px-4 py-3">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <div className="label-mono hidden truncate rounded-md bg-white/5 px-3 py-1 text-bone-50/50 sm:block">app.northvane.example/control-tower</div>
        <div className="label-mono flex items-center gap-2 text-bone-50/50">
          <span className="size-1.5 animate-blink rounded-full bg-go-400" />
          {clock.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} UTC
        </div>
      </div>

      <div className="grid lg:grid-cols-[13rem_1fr]">
        <nav className="hidden flex-col gap-1 border-r border-white/8 p-4 lg:flex" aria-label="Demo navigation">
          {[
            [LayoutGrid, 'Overview', true],
            [Package, 'Shipments'],
            [FileCheck2, 'Documents'],
            [ChartNoAxesColumn, 'Analytics'],
            [Leaf, 'Carbon'],
            [Code, 'API'],
            [Settings, 'Settings'],
          ].map(([Icon, label, on]) => (
            <span
              key={label}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${on ? 'bg-white/8 text-bone-50' : 'text-bone-50/50'}`}
            >
              <Icon className="size-4" /> {label}
            </span>
          ))}
        </nav>

        <div className="grid gap-3 p-3 sm:gap-4 sm:p-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              ['Active shipments', active.toLocaleString('en-US'), '+3.1% wk'],
              ['On-time (30d)', '98.7%', '+0.4 pts'],
              ['Open exceptions', '3', '2 resolving'],
              ['CO₂e this month', '412 t', '−11% vs Nov'],
            ].map(([k, v, d]) => (
              <div key={k} className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
                <p className="text-xs text-bone-50/50">{k}</p>
                <p className="h-display mt-2 text-xl tabular-nums sm:text-2xl">{v}</p>
                <p className="label-mono mt-1 text-[0.6rem] text-go-400">{d}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.7fr_1fr]">
            <div className="relative overflow-hidden rounded-xl border border-white/8 bg-ink-950/60 p-3">
              <div className="mb-1 flex items-center justify-between px-1">
                <p className="text-sm font-medium">Live lanes</p>
                <p className="label-mono text-[0.6rem] text-bone-50/40">5 of 1,284</p>
              </div>
              <WorldMap routes={routes} dotColor="rgba(139,150,165,0.35)" showEnds />
            </div>
            <div className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-medium">Alerts</p>
                <span className="label-mono rounded bg-signal-500/15 px-1.5 py-0.5 text-[0.6rem] text-signal-400">Live</span>
              </div>
              <ul className="flex flex-col gap-2.5">
                {alerts.map((a, i) => (
                  <li
                    key={`${a.title}-${i}`}
                    className={`flex gap-3 rounded-lg p-2 transition-colors ${i === 0 ? 'bg-white/5' : ''}`}
                    style={i === 0 ? { animation: 'alert-in 0.6s var(--ease-out-expo)' } : undefined}
                  >
                    <a.icon className={`mt-0.5 size-4 shrink-0 ${a.tone}`} />
                    <span>
                      <span className="block text-sm leading-tight">{a.title}</span>
                      <span className="text-xs text-bone-50/45">{a.meta}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="label-mono text-[0.6rem] text-bone-50/40">
                  <th className="px-4 py-3 text-left font-normal">Shipment</th>
                  <th className="px-4 py-3 text-left font-normal">Lane</th>
                  <th className="px-4 py-3 text-left font-normal">Progress</th>
                  <th className="px-4 py-3 text-left font-normal">Status</th>
                  <th className="px-4 py-3 text-right font-normal">ETA</th>
                </tr>
              </thead>
              <tbody>
                {controlTower.map((s) => {
                  const Icon = modeIcon[s.mode]
                  return (
                    <tr key={s.id} className="border-t border-white/6">
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2 font-mono">
                          <Icon className="size-3.5 text-bone-50/50" /> {s.id}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-bone-50/70">
                        {s.lane[0]} → {s.lane[1]}
                      </td>
                      <td className="px-4 py-3">
                        <span className="block h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
                          <span data-bar className="block h-full origin-left rounded-full bg-signal-500" style={{ width: `${s.progress * 100}%` }} />
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-1 text-xs ${statusTone[s.status]}`}>{s.status}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-bone-50/70">{s.eta}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ControlTower() {
  const root = useRef(null)
  const tilt = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '[data-dash]',
        { rotateX: 32, scale: 0.84, yPercent: 6, transformOrigin: '50% 0%' },
        {
          rotateX: 0,
          scale: 1,
          yPercent: 0,
          ease: 'none',
          scrollTrigger: { trigger: '[data-dash-wrap]', start: 'top 95%', end: 'top 15%', scrub: 0.6 },
        },
      )
      gsap.from('[data-bar]', {
        scaleX: 0,
        stagger: 0.1,
        duration: 1.6,
        scrollTrigger: { trigger: '[data-dash-wrap]', start: 'top 40%', once: true },
      })
    },
    { scope: root },
  )

  const onMove = (e) => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(tilt.current, { rotateY: x * 5, rotateX: -y * 4, duration: 0.8, ease: 'power3.out' })
  }
  const onLeave = () => gsap.to(tilt.current, { rotateY: 0, rotateX: 0, duration: 1.2 })

  const glow = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <section ref={root} className="section-y relative overflow-hidden bg-ink-950" aria-labelledby="platform-title">
      <style>{`@keyframes alert-in { from { opacity: 0; transform: translateY(-10px) } }`}</style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[30%] left-1/2 h-[60vh] w-[90vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,90,31,0.14),transparent_65%)] blur-2xl"
      />
      <div className="wrap relative">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow index="06" className="justify-center">
            Control Tower
          </Eyebrow>
          <h2 id="platform-title" data-split className="h-display text-display-lg mt-6">
            Every shipment.
            <br />
            One screen.
          </h2>
          <p data-reveal className="text-lead mx-auto mt-6 max-w-xl text-bone-50/65">
            Bookings, milestones, documents, exceptions and emissions, live and shareable, with an API for everything you
            see.
          </p>
        </div>

        <div data-dash-wrap className="mt-14 [perspective:1800px] lg:mt-20" onPointerMove={onMove} onPointerLeave={onLeave}>
          <div data-dash className="mx-auto max-w-[80rem] [transform-style:preserve-3d]">
            <div ref={tilt} className="[transform-style:preserve-3d]">
              <Dashboard />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <article
              key={f.title}
              data-reveal
              onPointerMove={glow}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900 p-6 transition-colors hover:border-white/20"
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(320px_circle_at_var(--mx)_var(--my),rgba(255,90,31,0.16),transparent_70%)]" />
              <f.icon className="relative size-6 text-signal-500" strokeWidth={1.5} />
              <h3 className="relative mt-8 text-lg font-semibold">{f.title}</h3>
              <p className="relative mt-2 text-sm text-bone-50/60">{f.text}</p>
            </article>
          ))}
          <article
            data-reveal
            onPointerMove={glow}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900 p-6 hover:border-white/20"
          >
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(320px_circle_at_var(--mx)_var(--my),rgba(255,90,31,0.16),transparent_70%)]" />
            <div className="relative flex items-center gap-2">
              <Code className="size-6 text-signal-500" strokeWidth={1.5} />
              <h3 className="text-lg font-semibold">Open API</h3>
            </div>
            <pre className="relative mt-4 overflow-x-auto rounded-lg bg-ink-950 p-3 font-mono text-[0.7rem] leading-relaxed text-bone-50/70">
              <span className="text-go-400">GET</span> /v2/shipments/NV-48213{'\n'}
              {'{'}
              {'\n'}  <span className="text-sky-300">"status"</span>: <span className="text-signal-400">"IN_TRANSIT"</span>,{'\n'}  <span className="text-sky-300">"eta"</span>: <span className="text-signal-400">"2026-12-21T06:00Z"</span>,{'\n'}  <span className="text-sky-300">"co2e_kg"</span>: 1842{'\n'}
              {'}'}
            </pre>
          </article>
        </div>
      </div>
    </section>
  )
}
