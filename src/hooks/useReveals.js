import { usePageReady } from '../context/TransitionContext'
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from '../lib/gsap'

/**
 * Declarative scroll animations for everything inside `scope`:
 *  - [data-split]            headline lines rise out of a mask (data-split="hero" plays on page enter)
 *  - [data-reveal]           fade + rise when scrolled into view (batched for a natural stagger)
 *  - [data-img-reveal]       image wipes up from a clip-path while settling from a zoom
 *  - [data-parallax="0.2"]   element drifts vertically while its section scrolls
 *  - [data-line]             hairline draws from the left
 * Animations wait until the preloader / page transition has revealed the page.
 */
export default function useReveals(scope) {
  const ready = usePageReady()

  useGSAP(
    () => {
      if (!ready) return
      const reduced = prefersReducedMotion()
      const q = gsap.utils.selector(scope)

      q('[data-split]').forEach((el) => {
        const isHero = el.dataset.split === 'hero'
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit(self) {
            if (reduced) return gsap.from(self.lines, { autoAlpha: 0, duration: 0.6 })
            return gsap.from(self.lines, {
              yPercent: 110,
              rotate: isHero ? 0 : 2,
              duration: isHero ? 1.4 : 1.15,
              stagger: isHero ? 0.11 : 0.08,
              delay: isHero ? Number(el.dataset.delay ?? 0.15) : 0,
              ease: 'expo',
              scrollTrigger: isHero ? undefined : { trigger: el, start: 'top 88%', once: true },
            })
          },
        })
      })

      const reveals = q('[data-reveal]')
      if (reveals.length) {
        gsap.set(reveals, { autoAlpha: 0, y: reduced ? 0 : 42 })
        ScrollTrigger.batch(reveals, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'expo', overwrite: true }),
        })
      }

      q('[data-img-reveal]').forEach((el) => {
        const media = el.querySelector('img, video')
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
        tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'quart' })
        if (media && !reduced) tl.fromTo(media, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: 'expo' }, 0)
      })

      if (!reduced) {
        q('[data-parallax]').forEach((el) => {
          const amount = Number(el.dataset.parallax || 0.15)
          gsap.fromTo(
            el,
            { yPercent: -amount * 50 },
            {
              yPercent: amount * 50,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
      }

      q('[data-line]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0, transformOrigin: '0% 50%' },
          { scaleX: 1, duration: 1.6, ease: 'expo', scrollTrigger: { trigger: el, start: 'top 92%', once: true } },
        )
      })
    },
    { scope, dependencies: [ready], revertOnUpdate: true },
  )

  return ready
}
