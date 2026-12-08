import { useRef } from 'react'
import { img, vid } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'

const captions = [
  { k: '4,800 trucks.', v: 'Every one of them live on the map, from Lisbon to Lahore.' },
  { k: 'Telemetry every 30 s.', v: 'Speed, trailer temperature, door status and driver hours, streamed to your Control Tower.' },
  { k: '12% less fuel.', v: 'AI routing re-plans around traffic, tolls and weather before the driver ever meets them.' },
]

/**
 * Pinned, scroll-scrubbed drone shot over a highway with a live-telematics HUD.
 * The video is encoded with short keyframe intervals so seeking stays smooth.
 */
export default function DriveScrub() {
  const root = useRef(null)
  const video = useRef(null)

  useGSAP(
    () => {
      const v = video.current
      const reduced = prefersReducedMotion()
      const speed = root.current.querySelector('[data-speed]')
      const dist = root.current.querySelector('[data-dist]')
      const temp = root.current.querySelector('[data-temp]')
      const eta = root.current.querySelector('[data-eta]')
      const lat = root.current.querySelector('[data-lat]')

      let target = 0
      let current = 0
      const tick = () => {
        if (!v.duration) return
        current += (target - current) * 0.18
        if (Math.abs(v.currentTime - current) > 0.01) v.currentTime = current
      }
      gsap.ticker.add(tick)
      // iOS needs a play/pause before seeking works reliably.
      const prime = () => v.play().then(() => v.pause()).catch(() => {})
      v.addEventListener('loadedmetadata', prime, { once: true })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          pin: '[data-drive-pin]',
          start: 'top top',
          end: '+=260%',
          scrub: true,
          onUpdate(self) {
            const p = self.progress
            if (v.duration && !reduced) target = p * (v.duration - 0.05)
            speed.textContent = Math.round(84 + Math.sin(p * 14) * 5)
            dist.textContent = (412.6 + p * 9.4).toFixed(1)
            temp.textContent = (4.1 + Math.sin(p * 6) * 0.3).toFixed(1)
            eta.textContent = `${String(Math.max(0, 3 - Math.floor(p * 0.4))).padStart(2, '0')}:${String(Math.round((1 - p) * 59)).padStart(2, '0')}`
            lat.textContent = (50.9375 + p * 0.0842).toFixed(4)
          },
        },
      })

      tl.fromTo('[data-drive-frame]', { clipPath: 'inset(12% 10% 12% 10% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power2.out' })
        .from('[data-hud]', { autoAlpha: 0, duration: 0.5 }, 0.6)
      captions.forEach((_, i) => {
        const el = `[data-caption="${i}"]`
        tl.fromTo(el, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 1 + i * 1.5)
        if (i < captions.length - 1) tl.to(el, { autoAlpha: 0, y: -60, duration: 0.6 }, 1 + i * 1.5 + 1.1)
      })
      tl.to({}, { duration: 0.6 })

      return () => gsap.ticker.remove(tick)
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-ink-950" aria-label="Road network in motion">
      <div data-drive-pin className="relative h-svh overflow-hidden">
        <div data-drive-frame className="absolute inset-0 overflow-hidden">
          <video
            ref={video}
            src={vid('drive')}
            poster={img('drive')}
            muted
            playsInline
            preload="auto"
            className="size-full scale-105 object-cover"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(5,7,11,0.85))]" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/30 to-transparent" />
        </div>

        {/* Telematics HUD */}
        <div data-hud className="pointer-events-none absolute inset-0 font-mono text-bone-50">
          <div className="wrap flex h-full flex-col justify-between pt-24 pb-8">
            <div className="flex items-start justify-between text-[0.7rem] tracking-[0.12em] uppercase">
              <div className="flex flex-col gap-1.5 text-bone-50/70">
                <span className="flex items-center gap-2 text-bone-50">
                  <span className="size-2 animate-blink rounded-full bg-signal-500" /> Unit NV-T 4471 · Live
                </span>
                <span>A3 · Köln → Frankfurt</span>
                <span>
                  Lat <span data-lat>50.9375</span> · Lng 6.9603
                </span>
              </div>
              <div className="hidden flex-col items-end gap-1.5 text-bone-50/70 sm:flex">
                <span>Trailer reefer · set 4.0 °C</span>
                <span>Doors sealed · Driver 2 h 14 m</span>
              </div>
            </div>

            {/* reticle */}
            <div className="absolute top-1/2 left-1/2 hidden size-40 -translate-1/2 md:block">
              <span className="absolute top-0 left-0 size-4 border-t border-l border-bone-50/50" />
              <span className="absolute top-0 right-0 size-4 border-t border-r border-bone-50/50" />
              <span className="absolute bottom-0 left-0 size-4 border-b border-l border-bone-50/50" />
              <span className="absolute right-0 bottom-0 size-4 border-r border-b border-bone-50/50" />
              <span className="absolute top-1/2 left-1/2 size-1.5 -translate-1/2 rounded-full bg-signal-500" />
            </div>

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 backdrop-blur-md sm:grid-cols-4">
              {[
                ['Speed', 'data-speed', '84', 'km/h'],
                ['Odometer', 'data-dist', '412.6', 'km'],
                ['Cargo temp', 'data-temp', '4.1', '°C'],
                ['ETA hub', 'data-eta', '03:59', 'h:m'],
              ].map(([label, attr, value, unit]) => (
                <div key={label} className="bg-ink-950/55 px-4 py-3">
                  <p className="text-[0.62rem] tracking-[0.14em] text-bone-50/45 uppercase">{label}</p>
                  <p className="mt-1 text-xl tabular-nums sm:text-2xl">
                    <span {...{ [attr]: '' }}>{value}</span> <span className="text-xs text-bone-50/45">{unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Captions */}
        <div className="pointer-events-none absolute inset-0">
          <div className="wrap relative flex h-full items-center">
            {captions.map((c, i) => (
              <div key={c.k} data-caption={i} className="invisible absolute max-w-[min(36rem,85vw)]">
                <p className="label-mono mb-4 text-signal-400">0{i + 1} — Road network</p>
                <p className="h-display text-display-md">{c.k}</p>
                <p className="text-lead mt-4 text-bone-50/75">{c.v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
