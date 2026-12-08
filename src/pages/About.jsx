import { useRef } from 'react'
import CtaBand from '../components/CtaBand'
import { img } from '../data/site'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useReveals from '../hooks/useReveals'
import AboutHero from '../sections/about/AboutHero'
import Careers from '../sections/about/Careers'
import Manifesto from '../sections/about/Manifesto'
import Timeline from '../sections/about/Timeline'
import Values from '../sections/about/Values'

export default function About() {
  const root = useRef(null)
  useReveals(root)
  useDocumentTitle('About')

  return (
    <div ref={root}>
      <AboutHero />
      <Manifesto />
      <Timeline />
      <Values />
      <Careers />
      <CtaBand
        eyebrow="Work with us"
        title={
          <>
            Let’s build
            <br />
            what’s next.
          </>
        }
        text="Whether you ship one pallet a month or run a global supply chain, you get the same named team and the same promise."
        image={img('loading')}
        primary={{ label: 'Talk to sales', to: '/contact' }}
        secondary={{ label: 'Our services', to: '/services' }}
      />
    </div>
  )
}
