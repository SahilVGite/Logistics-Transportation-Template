import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

/**
 * Custom cursor for fine pointers: a dot plus a trailing ring.
 * Elements with data-cursor="Label" turn the ring into a filled badge with that label.
 */
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || prefersReducedMotion()) return
    const html = document.documentElement
    html.classList.add('has-cursor')

    const dotX = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' })
    const dotY = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' })
    const ringX = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' })
    const ringY = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' })
    let state = ''
    let visible = false

    const setState = (next, text = '') => {
      if (next === state && label.current.textContent === text) return
      state = next
      label.current.textContent = text
      const badge = next === 'badge'
      gsap.to(ring.current, {
        width: badge ? 96 : next === 'link' ? 56 : 34,
        height: badge ? 96 : next === 'link' ? 56 : 34,
        backgroundColor: badge ? 'rgba(255,90,31,1)' : 'rgba(255,90,31,0)',
        borderColor: badge ? 'rgba(255,90,31,1)' : next === 'link' ? 'rgba(255,90,31,0.9)' : 'rgba(138,150,166,0.7)',
        duration: 0.45,
      })
      gsap.to(label.current, { autoAlpha: badge ? 1 : 0, scale: badge ? 1 : 0.6, duration: 0.3 })
      gsap.to(dot.current, { scale: next === '' ? 1 : 0, duration: 0.3 })
    }

    const onMove = (e) => {
      if (!visible) {
        visible = true
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY })
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.3 })
      }
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)
    }
    const onOver = (e) => {
      const target = e.target instanceof Element ? e.target : null
      const badge = target?.closest('[data-cursor]')
      if (badge) return setState('badge', badge.getAttribute('data-cursor'))
      if (target?.closest('a, button, [role="button"], label, select, input[type="range"]')) return setState('link')
      setState('')
    }
    const onLeave = () => {
      visible = false
      gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.3 })
    }
    const onDown = () => gsap.to(ring.current, { scale: 0.82, duration: 0.2 })
    const onUp = () => gsap.to(ring.current, { scale: 1, duration: 0.4 })

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      html.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] hidden [@media(pointer:fine)]:block">
      <div
        ref={ring}
        className="invisible absolute top-0 left-0 grid size-[34px] -translate-1/2 place-items-center rounded-full border border-[rgba(138,150,166,0.7)]"
      >
        <span ref={label} className="label-mono invisible text-[0.68rem] font-semibold text-ink-950" />
      </div>
      <div ref={dot} className="invisible absolute top-0 left-0 size-1.5 -translate-1/2 rounded-full bg-signal-500" />
    </div>
  )
}
