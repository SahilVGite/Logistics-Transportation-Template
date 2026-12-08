import { useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { demoShipments } from '../data/site'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useReveals from '../hooks/useReveals'
import ShipmentView from '../sections/track/ShipmentView'
import TrackEmpty from '../sections/track/TrackEmpty'
import TrackHero from '../sections/track/TrackHero'

export default function Track() {
  const root = useRef(null)
  const [params, setParams] = useSearchParams()
  const id = (params.get('id') ?? '').trim().toUpperCase()
  const shipment = id ? demoShipments[id] : null

  useReveals(root)
  useDocumentTitle(shipment ? `${id} · Tracking` : 'Track a shipment')

  const search = (next) => setParams(next ? { id: next } : {})

  return (
    <div ref={root}>
      <TrackHero id={id} onSearch={search} />
      {shipment ? <ShipmentView key={id} id={id} s={shipment} /> : <TrackEmpty key={id || 'none'} id={id} onPick={search} />}
    </div>
  )
}
