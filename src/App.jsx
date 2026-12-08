import { useRef } from 'react'
import { gsap, useGSAP } from './lib/gsap'

function App() {
  const container = useRef(null)

  useGSAP(
    () => {
      gsap.from('.reveal', {
        y: 40,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
      })
    },
    { scope: container },
  )

  return (
    <main
      ref={container}
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-6 text-center text-white"
    >
      <h1 className="reveal text-4xl font-bold tracking-tight sm:text-6xl">
        Logistics &amp; Transportation
      </h1>
      <p className="reveal max-w-md text-lg text-slate-400">
        React, Tailwind CSS and GSAP are ready.
      </p>
      <span className="reveal h-1 w-24 rounded-full bg-amber-400" />
    </main>
  )
}

export default App
