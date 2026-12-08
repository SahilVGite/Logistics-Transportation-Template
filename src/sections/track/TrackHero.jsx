import { Search } from 'lucide-react'
import { useRef } from 'react'
import { usePageReady } from '../../context/TransitionContext'
import { demoShipments } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import { DEMO_IDS, ModeIcon } from './shared'

/** Headline plus the tracking form. `id` is the current query; `onSearch` updates the URL. */
export default function TrackHero({ id, onSearch }) {
  const root = useRef(null)
  const input = useRef(null)
  const ready = usePageReady()

  useGSAP(
    () => {
      if (!ready) return
      gsap.from('[data-th-fade]', {
        y: prefersReducedMotion() ? 0 : 30,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1.1,
        delay: 0.45,
      })
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  const submit = (e) => {
    e.preventDefault()
    onSearch(input.current.value.trim().toUpperCase())
  }

  return (
    <section ref={root} className="relative overflow-hidden bg-ink-950 pt-36 pb-14 lg:pt-44 lg:pb-20" aria-labelledby="track-title">
      {/* Faint radar rings behind the headline */}
      <div className="pointer-events-none absolute top-1/2 right-[-10%] hidden aspect-square w-[52vw] -translate-y-1/2 lg:block" aria-hidden="true">
        {[1, 0.75, 0.5, 0.25].map((s) => (
          <span key={s} className="absolute inset-0 m-auto rounded-full border border-white/6" style={{ width: `${s * 100}%`, height: `${s * 100}%` }} />
        ))}
        <span className="absolute inset-0 animate-[spin_7s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,rgba(255,90,31,0.16),transparent_22%)] motion-reduce:animate-none" />
      </div>

      <div className="wrap relative grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p data-th-fade className="label-mono flex items-center gap-3 text-bone-50/70">
            <span className="inline-block size-1.5 rotate-45 bg-signal-500" />
            Track &amp; trace
          </p>
          <h1 id="track-title" data-split="hero" className="h-display text-display-lg mt-6">
            Where’s my
            <br />
            freight<span className="text-signal-500">?</span>
          </h1>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <form
            data-th-fade
            onSubmit={submit}
            role="search"
            className="rounded-3xl border border-white/12 bg-ink-900/80 p-5 backdrop-blur-xl sm:p-6"
          >
            <label htmlFor="track-id" className="label-mono text-bone-50/60">
              Container, AWB or NV number
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 transition-colors focus-within:border-signal-500">
                <Search className="size-4 shrink-0 text-bone-50/50" />
                <input
                  ref={input}
                  id="track-id"
                  key={id}
                  defaultValue={id}
                  placeholder="e.g. NV-48213"
                  autoComplete="off"
                  spellCheck="false"
                  className="h-14 min-w-0 flex-1 bg-transparent font-mono tracking-wider uppercase outline-none placeholder:tracking-normal placeholder:normal-case placeholder:text-bone-50/35"
                />
              </div>
              <button
                type="submit"
                className="h-14 rounded-2xl bg-signal-500 px-7 font-semibold text-ink-950 transition-colors hover:bg-signal-400"
              >
                Track
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="label-mono mr-1 text-bone-50/40">Try a demo:</span>
              {DEMO_IDS.map((demo) => {
                const on = demo === id
                return (
                  <button
                    key={demo}
                    type="button"
                    onClick={() => onSearch(demo)}
                    aria-pressed={on}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
                      on ? 'border-signal-500 bg-signal-500 text-ink-950' : 'border-white/15 text-bone-50/80 hover:border-bone-50/50'
                    }`}
                  >
                    <ModeIcon mode={demoShipments[demo].mode} className="size-3.5" /> {demo}
                  </button>
                )
              })}
            </div>
          </form>
          <p data-th-fade className="mt-4 text-sm text-bone-50/40">
            Demo environment: only the three sample shipments above return results.
          </p>
        </div>
      </div>
    </section>
  )
}
