import { useRef } from 'react'
import CtaBand from '../components/CtaBand'
import { img } from '../data/site'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useReveals from '../hooks/useReveals'
import Faq from '../sections/services/Faq'
import Process from '../sections/services/Process'
import ServiceList from '../sections/services/ServiceList'
import ServicesHero from '../sections/services/ServicesHero'

export default function Services() {
  const root = useRef(null)
  useReveals(root)
  useDocumentTitle('Services')

  return (
    <div ref={root}>
      <ServicesHero />
      <ServiceList />
      <Process />
      <Faq />
      <CtaBand image={img('j-hub')} />
    </div>
  )
}
