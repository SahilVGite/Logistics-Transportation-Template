import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTransition } from '../context/TransitionContext'
import { contact, navLinks } from '../data/site'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { startScroll, stopScroll } from '../lib/scroll'
import Button, { Roll } from './Button'
import Logo from './Logo'
import TransitionLink from './TransitionLink'

export default function Header() {
  const header = useRef(null)
  const menu = useRef(null)
  const menuTl = useRef(null)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const { loaded } = useTransition()

  // Hide on scroll down, show on scroll up; glass background once scrolled.
  useGSAP(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate(self) {
        const y = self.scroll()
        setScrolled(y > 40)
        const hide = self.direction === 1 && y > 240
        gsap.to(header.current, { yPercent: hide ? -110 : 0, duration: 0.6, ease: 'expo', overwrite: 'auto' })
      },
    })
    return () => st.kill()
  })

  // Entrance after the preloader.
  useGSAP(() => {
    if (!loaded) return
    gsap.from(header.current.querySelectorAll('[data-head-item]'), {
      yPercent: -120,
      autoAlpha: 0,
      duration: 1.2,
      stagger: 0.06,
      delay: 0.5,
    })
  }, [loaded])

  // Mobile menu timeline.
  useGSAP(
    () => {
      const links = menu.current.querySelectorAll('[data-menu-link]')
      const meta = menu.current.querySelectorAll('[data-menu-meta]')
      menuTl.current = gsap
        .timeline({ paused: true })
        .set(menu.current, { visibility: 'visible' })
        .fromTo(menu.current, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'quart' })
        .fromTo(links, { yPercent: 120 }, { yPercent: 0, duration: 1, stagger: 0.06 }, '-=0.45')
        .fromTo(meta, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 }, '-=0.8')
    },
    { scope: menu },
  )

  useEffect(() => {
    if (!menuTl.current) return
    if (open) {
      stopScroll()
      menuTl.current.timeScale(1).play()
    } else {
      menuTl.current.timeScale(1.6).reverse()
      startScroll()
    }
  }, [open])

  // Close the menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname])

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to.split('#')[0]) && to.split('#')[0] !== '/')

  return (
    <>
      <header ref={header} className="fixed inset-x-0 top-0 z-50">
        <div
          className={`absolute inset-0 border-b transition-all duration-500 ${
            scrolled && !open ? 'border-white/8 bg-ink-950/70 backdrop-blur-xl' : 'border-transparent bg-transparent'
          }`}
        />
        <div className="wrap relative flex h-18 items-center justify-between gap-6 lg:h-20">
          <TransitionLink to="/" className="relative z-10 text-bone-50" data-head-item aria-label="Northvane home">
            <Logo />
          </TransitionLink>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <TransitionLink
                key={link.to}
                to={link.to}
                data-head-item
                className={`group relative rounded-full px-4 py-2 text-[0.92rem] font-medium transition-colors ${
                  isActive(link.to) ? 'text-bone-50' : 'text-bone-50/70 hover:text-bone-50'
                }`}
              >
                <Roll>{link.label}</Roll>
                <span
                  className={`absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-signal-500 transition-transform duration-500 ${
                    isActive(link.to) ? 'scale-100' : 'scale-0'
                  }`}
                />
              </TransitionLink>
            ))}
          </nav>

          <div className="relative z-10 flex items-center gap-3">
            <span data-head-item className="label-mono hidden items-center gap-2 text-bone-50/60 lg:flex">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-go-400" />
                <span className="relative size-2 rounded-full bg-go-400" />
              </span>
              All lanes operational
            </span>
            <span data-head-item className="hidden sm:block">
              <Button to="/contact" size="sm">
                Get a quote
              </Button>
            </span>
            <button
              data-head-item
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="relative grid size-11 place-items-center rounded-full border border-white/15 bg-white/5 backdrop-blur-md lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              <span className={`absolute h-px w-5 bg-bone-50 transition-transform duration-500 ${open ? 'rotate-45' : '-translate-y-1'}`} />
              <span className={`absolute h-px w-5 bg-bone-50 transition-transform duration-500 ${open ? '-rotate-45' : 'translate-y-1'}`} />
            </button>
          </div>
        </div>
      </header>

      <div
        ref={menu}
        id="mobile-menu"
        className="invisible fixed inset-0 z-40 flex flex-col bg-ink-900 pt-24 lg:hidden"
        aria-hidden={!open}
        data-lenis-prevent
      >
        <div className="wrap flex flex-1 flex-col justify-between gap-10 overflow-y-auto pb-8">
          <nav className="flex flex-col" aria-label="Mobile">
            {[{ label: 'Home', to: '/' }, ...navLinks, { label: 'Contact', to: '/contact' }].map((link, i) => (
              <div key={link.to} className="overflow-hidden border-b border-white/8">
                <TransitionLink
                  to={link.to}
                  data-menu-link
                  tabIndex={open ? 0 : -1}
                  className="flex items-baseline justify-between py-3"
                >
                  <span className={`h-display text-[clamp(2.2rem,9vw,3.6rem)] ${isActive(link.to) ? 'text-signal-500' : ''}`}>
                    {link.label}
                  </span>
                  <span className="label-mono text-bone-50/40">0{i + 1}</span>
                </TransitionLink>
              </div>
            ))}
          </nav>
          <div className="grid gap-6 sm:grid-cols-2">
            <div data-menu-meta>
              <p className="label-mono mb-2 text-bone-50/40">24/7 operations</p>
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} tabIndex={open ? 0 : -1} className="text-lg">
                {contact.phone}
              </a>
            </div>
            <div data-menu-meta>
              <p className="label-mono mb-2 text-bone-50/40">New business</p>
              <a href={`mailto:${contact.email}`} tabIndex={open ? 0 : -1} className="text-lg">
                {contact.email}
              </a>
            </div>
            <div data-menu-meta className="sm:col-span-2">
              <Button to="/contact" size="lg" className="w-full justify-between" tabIndex={open ? 0 : -1}>
                Get a quote
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
