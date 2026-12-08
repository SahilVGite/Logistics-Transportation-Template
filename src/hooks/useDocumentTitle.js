import { useEffect } from 'react'

const BRAND = 'Northvane · Global Logistics'

/** Sets the tab title for the current page, e.g. "Services — Northvane · Global Logistics". */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${BRAND}` : BRAND
  }, [title])
}
