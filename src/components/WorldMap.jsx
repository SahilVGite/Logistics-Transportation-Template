import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

// Equirectangular projection cropped to inhabited latitudes.
const LAT_TOP = 84
const LAT_SPAN = 142
export const MAP_W = 1000
export const MAP_H = (MAP_W * LAT_SPAN) / 360
const FULL_VIEW = [0, 0, MAP_W, MAP_H]

export const project = ([lat, lng]) => [((lng + 180) / 360) * MAP_W, ((LAT_TOP - lat) / LAT_SPAN) * MAP_H]

/** Smooth SVG path through projected points (Catmull-Rom → cubic Bézier). Two points get a gentle arc. */
export function routePath(points, bulge = 0.18) {
  const p = points.map(project)
  if (p.length === 2) {
    const [[x0, y0], [x1, y1]] = p
    const mx = (x0 + x1) / 2
    const my = (y0 + y1) / 2
    const dx = x1 - x0
    const dy = y1 - y0
    return `M${x0},${y0} Q${mx + dy * bulge},${my - Math.abs(dx) * bulge} ${x1},${y1}`
  }
  let d = `M${p[0][0]},${p[0][1]}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  return d
}

/**
 * A map-unit view box [x, y, w, h] that frames `points` ([lat, lng]) with padding
 * at the given aspect ratio, kept inside the map.
 */
export function fitView(points, { pad = 0.22, aspect = 16 / 9, minWidth = 200 } = {}) {
  const p = points.map(project)
  const xs = p.map((q) => q[0])
  const ys = p.map((q) => q[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  let w = Math.max(minWidth, (x1 - x0) * (1 + pad * 2), (y1 - y0) * (1 + pad * 2) * aspect)
  let h = w / aspect
  if (h > MAP_H) {
    h = MAP_H
    w = h * aspect
  }
  if (w > MAP_W) {
    w = MAP_W
    h = w / aspect
  }
  const x = gsap.utils.clamp(0, MAP_W - w, (x0 + x1) / 2 - w / 2)
  const y = gsap.utils.clamp(0, MAP_H - h, (y0 + y1) / 2 - h / 2)
  return [x, y, w, h]
}

let landCache = null
function useLand() {
  const [land, setLand] = useState(landCache)
  useEffect(() => {
    if (landCache) return
    import('../data/land-points.json').then((m) => {
      landCache = m.default
      setLand(landCache)
    })
  }, [])
  return land
}

/** Dot-matrix world drawn on canvas (crisp at any DPR, only the visible part of the view). */
function LandCanvas({ color, view }) {
  const canvas = useRef(null)
  const land = useLand()
  const [vx, vy, vw, vh] = view

  useEffect(() => {
    if (!land) return
    const el = canvas.current
    const draw = () => {
      const { width, height } = el.getBoundingClientRect()
      if (!width) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(width * dpr)
      el.height = Math.round(height * dpr)
      const ctx = el.getContext('2d')
      ctx.scale(dpr, dpr)
      ctx.fillStyle = color
      const s = width / vw
      // Dots grow a little when zoomed in, so a close-up still reads as a map.
      const r = Math.min(3.2, Math.max(0.7, width / 900) * Math.sqrt(MAP_W / vw))
      for (let i = 0; i < land.length; i += 2) {
        const [x, y] = project([land[i], land[i + 1]])
        if (x < vx - 3 || x > vx + vw + 3 || y < vy - 3 || y > vy + vh + 3) continue
        ctx.beginPath()
        ctx.arc((x - vx) * s, (y - vy) * s, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    return () => ro.disconnect()
  }, [land, color, vx, vy, vw, vh])

  return <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />
}

/** Path from the start to fraction `p` of an evenly sampled route, plus its end point. */
function partial(samples, p) {
  const f = gsap.utils.clamp(0, 1, p) * (samples.length - 1)
  const i = Math.floor(f)
  const t = f - i
  const a = samples[i]
  const b = samples[Math.min(i + 1, samples.length - 1)]
  const end = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  let d = `M${samples[0][0]},${samples[0][1]}`
  for (let k = 1; k <= i; k++) d += `L${samples[k][0]},${samples[k][1]}`
  return { d: `${d}L${end[0]},${end[1]}`, end }
}

/**
 * routes: [{ id, points: [[lat,lng], ...], progress?: 0..1, bulge?, duration?, labels?: [from, to] }]
 * The travelled part is solid signal orange, the remainder dashed, and a live marker sits at `progress`.
 * `view` ([x, y, w, h] in map units, see fitView) zooms the map; `drawIn` animates the travelled leg on mount.
 * Strokes, dots and markers are sized in screen pixels, so they look the same at any zoom.
 */
export default function WorldMap({
  routes = [],
  className = '',
  dotColor = 'rgba(139,150,165,0.42)',
  animate = true,
  showEnds = true,
  view = FULL_VIEW,
  drawIn = false,
}) {
  const uid = useId().replace(/:/g, '')
  const [vx, vy, vw, vh] = view
  const box = useRef(null)
  const refs = useRef({})
  const live = useRef({})
  const [px, setPx] = useState(0)
  const [samples, setSamples] = useState({})

  const paths = useMemo(() => routes.map((r) => ({ ...r, d: routePath(r.points, r.bulge) })), [routes])

  // Map units per CSS pixel.
  const u = vw / (px || 1000)

  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => setPx(entry.contentRect.width))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  // Sample each route evenly along its length (used for the travelled leg and the marker).
  useEffect(() => {
    const next = {}
    paths.forEach((r) => {
      const el = refs.current[r.id]
      if (!el || r.progress == null) return
      const len = el.getTotalLength()
      const n = 160
      next[r.id] = Array.from({ length: n + 1 }, (_, i) => {
        const pt = el.getPointAtLength((len * i) / n)
        return [pt.x, pt.y]
      })
    })
    setSamples(next)
  }, [paths])

  // Optional draw-in: grow the travelled leg from the origin to its progress.
  useLayoutEffect(() => {
    if (!drawIn || prefersReducedMotion()) return
    const tweens = paths.map((r) => {
      const s = samples[r.id]
      const nodes = live.current[r.id]
      if (!s || !nodes?.line) return null
      const proxy = { p: 0 }
      const apply = () => {
        const { d, end } = partial(s, proxy.p)
        nodes.line.setAttribute('d', d)
        nodes.marker?.setAttribute('transform', `translate(${end[0]} ${end[1]})`)
      }
      apply()
      return gsap.to(proxy, { p: r.progress, duration: 2.4, delay: 0.3, ease: 'power3.inOut', onUpdate: apply })
    })
    return () => tweens.forEach((t) => t?.kill())
  }, [samples, paths, drawIn])

  const pos = ([x, y]) => ({ left: `${((x - vx) / vw) * 100}%`, top: `${((y - vy) / vh) * 100}%` })
  const keep = (id, key) => (el) => {
    live.current[id] = { ...live.current[id], [key]: el }
  }

  return (
    <div ref={box} className={`relative w-full ${className}`} style={{ aspectRatio: `${vw} / ${vh}` }}>
      <LandCanvas color={dotColor} view={view} />
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <defs>
          <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={3 * u} />
          </filter>
        </defs>
        {paths.map((r) => {
          const s = samples[r.id]
          const done = s ? partial(s, r.progress) : null
          const start = project(r.points[0])
          const end = project(r.points[r.points.length - 1])
          return (
            <g key={r.id}>
              <path
                ref={(el) => (refs.current[r.id] = el)}
                d={r.d}
                fill="none"
                stroke="rgba(246,244,240,0.35)"
                strokeWidth={1.2 * u}
                strokeDasharray={`${3 * u} ${5 * u}`}
              >
                {animate && (
                  <animate attributeName="stroke-dashoffset" from="0" to={-16 * u} dur="1.2s" repeatCount="indefinite" />
                )}
              </path>
              {done && (
                <path
                  ref={keep(r.id, 'line')}
                  d={done.d}
                  fill="none"
                  stroke="#ff5a1f"
                  strokeWidth={2.2 * u}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {showEnds && (
                <>
                  <circle cx={start[0]} cy={start[1]} r={3.5 * u} fill="#f6f4f0" />
                  <circle cx={end[0]} cy={end[1]} r={3.5 * u} fill="none" stroke="#f6f4f0" strokeWidth={1.5 * u} />
                </>
              )}
              {done && r.progress < 1 && (
                <g ref={keep(r.id, 'marker')} transform={`translate(${done.end[0]} ${done.end[1]})`}>
                  <circle r={10 * u} fill="#ff5a1f" opacity="0.5" filter={`url(#glow-${uid})`}>
                    {animate && (
                      <animate
                        attributeName="r"
                        values={`${6 * u};${14 * u};${6 * u}`}
                        dur="2s"
                        repeatCount="indefinite"
                      />
                    )}
                  </circle>
                  <circle r={4 * u} fill="#ff5a1f" stroke="#0a0e14" strokeWidth={1.5 * u} />
                </g>
              )}
              {r.progress == null && animate && (
                <circle r={2.6 * u} fill="#ff7a45">
                  <animateMotion dur={`${r.duration ?? 6}s`} repeatCount="indefinite" path={r.d} />
                </circle>
              )}
            </g>
          )
        })}
      </svg>

      {/* Origin / destination tags */}
      {paths.some((r) => r.labels) && (
        <div className="pointer-events-none absolute inset-0">
          {paths.flatMap((r) =>
            (r.labels ?? []).map((text, j) => (
              <span
                key={`${r.id}-${j}`}
                style={pos(project(j ? r.points[r.points.length - 1] : r.points[0]))}
                className="label-mono absolute -translate-x-1/2 translate-y-3 rounded-md border border-white/10 bg-ink-950/85 px-2 py-1 text-[0.62rem] whitespace-nowrap text-bone-50 backdrop-blur"
              >
                {text}
              </span>
            )),
          )}
        </div>
      )}
    </div>
  )
}
