import { useRef } from "react"

// Radix gives the focus back to its own trigger button when a dialog closes. The dialogs here are
// opened by all kinds of buttons, so it goes back to the one that had it. The page stays where it
// is: after a search it is on its way to the results.
export function useReturnFocus() {
  const opener = useRef(null)
  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement
    },
    onCloseAutoFocus: (event) => {
      event.preventDefault()
      opener.current?.focus({ preventScroll: true })
    },
  }
}
