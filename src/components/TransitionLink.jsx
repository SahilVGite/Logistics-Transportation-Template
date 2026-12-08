import { useTransition } from '../context/TransitionContext'

/**
 * Internal link that plays the page transition before navigating.
 * Modified clicks (new tab, etc.) fall through to the browser.
 */
export default function TransitionLink({ to, onClick, children, ...props }) {
  const { go } = useTransition()

  const handleClick = (event) => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    go(to)
  }

  return (
    <a href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  )
}
