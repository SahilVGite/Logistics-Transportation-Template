import { DoorOpen, Pause, Play, Snowflake } from 'lucide-react'
import { lazy, Suspense, useRef, useState } from 'react'
import Button from '../../components/Button'
import { Eyebrow } from '../../components/Primitives'
import { containers } from '../../data/site'
import useInView from '../../hooks/useInView'
import { gsap, useGSAP } from '../../lib/gsap'

const ContainerScene = lazy(() => import('../../three/ContainerScene'))

export default function ContainerLab() {
  const root = useRef(null)
  const stage = useRef(null)
  const near = useInView(stage, { rootMargin: '500px 0px' })
  const visible = useInView(stage, { rootMargin: '100px 0px', once: false })
  const [index, setIndex] = useState(0)
  const [doorsOpen, setDoorsOpen] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const [swapping, setSwapping] = useState(false)
  const spec = containers[index]

  // Spec values flip in when the container type changes.
  useGSAP(
    () => {
      gsap.fromTo('[data-spec-row]', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.04, duration: 0.8 })
    },
    { scope: root, dependencies: [index] },
  )

  return (
    <section ref={root} className="section-y relative overflow-hidden bg-bone-100 text-ink-950" aria-labelledby="lab-title">
      <div className="wrap">
        <div className="mb-12 grid gap-8 lg:mb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="05" tone="light">
              Equipment
            </Eyebrow>
            <h2 id="lab-title" data-split className="h-display text-display-lg mt-6">
              Pick the
              <br />
              right box.
            </h2>
          </div>
          <p data-reveal className="text-lead text-ink-950/65 lg:col-span-4 lg:col-start-9">
            Spin it, open it, swap it. Compare standard, high-cube and refrigerated containers before you book, at true
            relative scale.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div
            ref={stage}
            data-reveal
            data-cursor="Drag"
            className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_35%,#fbfaf7,#e5dfd5_75%)] sm:aspect-[16/11] lg:col-span-8 lg:aspect-auto lg:min-h-[38.75rem]"
          >
            {near && (
              <Suspense fallback={null}>
                <div className="absolute inset-0">
                  <ContainerScene spec={spec} doorsOpen={doorsOpen} autoRotate={autoRotate} onSwapState={setSwapping} active={visible} />
                </div>
              </Suspense>
            )}

            {/* Type switcher */}
            <div className="absolute inset-x-4 top-4 flex justify-center sm:inset-x-6 sm:top-6">
              <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-ink-950/90 p-1 backdrop-blur" role="tablist" aria-label="Container type">
                {containers.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    disabled={swapping}
                    onClick={() => {
                      setDoorsOpen(false)
                      setIndex(i)
                    }}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm whitespace-nowrap transition-colors duration-300 disabled:cursor-wait ${
                      i === index ? 'bg-bone-50 text-ink-950' : 'text-bone-50/70 hover:text-bone-50'
                    }`}
                  >
                    {c.reefer && <Snowflake className="size-3.5" />}
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
              <p className="label-mono hidden text-ink-950/45 sm:block">Drag to rotate · hover the + markers</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className="grid size-11 place-items-center rounded-full border border-ink-950/15 bg-bone-50/80 backdrop-blur"
                  aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
                >
                  {autoRotate ? <Pause className="size-4" /> : <Play className="size-4" />}
                </button>
                <button
                  type="button"
                  disabled={swapping}
                  onClick={() => setDoorsOpen((v) => !v)}
                  className="flex h-11 items-center gap-2 rounded-full bg-signal-500 px-5 text-sm font-semibold text-ink-950 transition-colors hover:bg-signal-400"
                >
                  <DoorOpen className="size-4" />
                  {doorsOpen ? 'Close doors' : 'Open doors'}
                </button>
              </div>
            </div>
          </div>

          <aside data-reveal className="flex flex-col rounded-3xl bg-ink-950 p-6 text-bone-50 sm:p-8 lg:col-span-4">
            <p className="label-mono text-bone-50/45">ISO {spec.label}</p>
            <h3 className="h-display mt-3 text-display-sm">{spec.name}</h3>
            <p className="mt-3 text-bone-50/65">{spec.use}</p>
            <dl className="mt-8 flex-1 divide-y divide-white/10 border-y border-white/10">
              {spec.specs.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 overflow-hidden py-3.5">
                  <dt className="text-sm text-bone-50/55">{k}</dt>
                  <dd data-spec-row className="font-mono text-sm tabular-nums">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <Button to="/contact" size="md" full>
                Quote a {spec.label}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
