import { Plane, Ship, TrainFront, Truck } from 'lucide-react'

export const DEMO_IDS = ['NV-48213', 'NV-77102', 'NV-30951']

/** Icon for a shipment's mode string, e.g. "Ocean · FCL 40′ HC". */
export function ModeIcon({ mode = '', ...props }) {
  if (mode.startsWith('Air')) return <Plane {...props} />
  if (mode.startsWith('Road')) return <Truck {...props} />
  if (mode.startsWith('Rail')) return <TrainFront {...props} />
  return <Ship {...props} />
}

export const statusTone = {
  Delivered: { text: 'text-go-400', bg: 'bg-go-400', ring: 'border-go-400/40 bg-go-400/10' },
  'In transit': { text: 'text-signal-400', bg: 'bg-signal-500', ring: 'border-signal-500/40 bg-signal-500/10' },
  'Out for delivery': { text: 'text-caution-400', bg: 'bg-caution-400', ring: 'border-caution-400/40 bg-caution-400/10' },
}

export const toneFor = (status) => statusTone[status] ?? statusTone['In transit']
