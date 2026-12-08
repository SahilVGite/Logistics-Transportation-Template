import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import PageTransition from '../components/PageTransition'
import { routeLabel } from '../data/site'
import { ScrollTrigger } from '../lib/gsap'
import { scrollToTarget, scrollToTop, startScroll, stopScroll } from '../lib/scroll'

const TransitionContext = createContext(null)

export function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const overlay = useRef(null)
  const pending = useRef(false)
  const busy = useRef(false)
  const [loaded, setLoaded] = useState(false)
  const [ready, setReady] = useState(false)

  // Called by the preloader when it has finished.
  const finishLoading = useCallback(() => {
    setLoaded(true)
    setReady(true)
    startScroll()
  }, [])

  const go = useCallback(
    async (to) => {
      const [path, hash] = to.split('#')
      if (busy.current) return
      if (path === location.pathname || (!path && hash)) {
        scrollToTarget(hash ? `#${hash}` : 0)
        return
      }
      busy.current = true
      pending.current = true
      stopScroll()
      await overlay.current?.cover(routeLabel(path.split('?')[0]))
      setReady(false)
      navigate(to)
    },
    [location.pathname, navigate],
  )

  // Runs after the new route has rendered.
  const lastPath = useRef(location.pathname)
  useLayoutEffect(() => {
    const pathChanged = lastPath.current !== location.pathname
    lastPath.current = location.pathname
    if (!pending.current) {
      // Browser back/forward: no cover animation, just reset scroll.
      // (Query-only changes, such as a new tracking number, keep the scroll position.)
      if (loaded && pathChanged) {
        scrollToTop()
        ScrollTrigger.refresh()
      }
      return
    }
    pending.current = false
    scrollToTop()
    ScrollTrigger.refresh()
    setReady(true)
    overlay.current?.reveal().then(() => {
      busy.current = false
      startScroll()
      ScrollTrigger.refresh()
      if (location.hash) scrollToTarget(location.hash, { offset: -40 })
    })
  }, [location.key])

  const value = useMemo(() => ({ go, ready, loaded, finishLoading }), [go, ready, loaded, finishLoading])

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <PageTransition ref={overlay} />
    </TransitionContext.Provider>
  )
}

export function useTransition() {
  const ctx = useContext(TransitionContext)
  if (!ctx) throw new Error('useTransition must be used inside TransitionProvider')
  return ctx
}

/** True once the preloader / page transition has revealed the current page. */
export const usePageReady = () => useTransition().ready
