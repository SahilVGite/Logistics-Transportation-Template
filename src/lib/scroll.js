// Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
import Lenis from 'lenis'
import { gsap, prefersReducedMotion, ScrollTrigger } from './gsap'

let lenis = null

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis
  lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 1, touchMultiplier: 1.4 })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export function stopScroll() {
  lenis?.stop()
  if (!lenis) document.documentElement.style.overflow = 'hidden'
}

export function startScroll() {
  lenis?.start()
  if (!lenis) document.documentElement.style.overflow = ''
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}

export function scrollToTarget(target, options = {}) {
  if (lenis) return lenis.scrollTo(target, { duration: 1.4, ...options })
  if (typeof target === 'number') return window.scrollTo({ top: target, behavior: 'smooth' })
  const el = typeof target === 'string' ? document.querySelector(target) : target
  el?.scrollIntoView({ behavior: 'smooth' })
}
