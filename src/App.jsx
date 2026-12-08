import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Cursor from './components/Cursor'
import Footer from './components/Footer'
import Header from './components/Header'
import Preloader from './components/Preloader'
import { TransitionProvider } from './context/TransitionContext'
import { ScrollTrigger } from './lib/gsap'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Services from './pages/Services'
import Track from './pages/Track'

export default function App() {
  // Re-measure scroll positions once late assets (fonts, images) have settled.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <TransitionProvider>
      <div className="grain">
        <Preloader />
        <Cursor />
        <Header />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/about" element={<About />} />
            <Route path="/track" element={<Track />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </TransitionProvider>
  )
}
