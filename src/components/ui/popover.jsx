import { useEffect, useRef } from "react"
import { cn } from "../../lib/utils"

const HEADER = 72 // it lies on top of the page, so nothing should end up under it
const GAP = 16

// The header and the booking panel stay on the screen while the page scrolls
function isPinned(element) {
  if (!element || element === document.body) return false
  return ["sticky", "fixed"].includes(getComputedStyle(element).position) || isPinned(element.parentElement)
}

// A panel that belongs to a button or a field. It closes with Escape, with a click somewhere
// else, and when the keyboard moves on. "anchor" is the ref of what opened it: the focus goes
// back there, and a click on it is left to its own handler.
// It opens below. When that is too low, the page scrolls to it, or, where that wouldn't help,
// the panel moves up.
export function Popover({ open, onClose, anchor, className, children, ...props }) {
  const panel = useRef(null)
  const close = useRef(onClose)

  useEffect(() => {
    if (!open) return
    const element = panel.current
    // Runs once before the panel shows, and again when it grows, like the list of places does
    const observer = new ResizeObserver(() => {
      element.style.marginTop = ""
      // Not the panel's own box: that is still moving into place
      const top = element.offsetParent.getBoundingClientRect().top + element.offsetTop
      const missing = top + element.offsetHeight + GAP - window.innerHeight
      if (missing <= 0) return
      if (isPinned(anchor.current)) {
        element.style.marginTop = `-${Math.min(missing, Math.max(0, top - HEADER - GAP))}px`
      } else {
        window.scrollBy({ top: Math.min(missing, anchor.current.getBoundingClientRect().top - HEADER - GAP) })
      }
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [open, anchor])

  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const isInside = (target) => panel.current?.contains(target) || anchor.current?.contains(target)

    function handlePointer(event) {
      if (!isInside(event.target)) close.current()
    }
    function handleKey(event) {
      if (event.key !== "Escape") return
      event.stopPropagation()
      close.current()
      const target = anchor.current
      ;(target?.matches("button, input") ? target : target?.querySelector("button, input"))?.focus()
    }
    function handleFocus(event) {
      if (!isInside(event.target)) close.current()
    }
    document.addEventListener("pointerdown", handlePointer)
    document.addEventListener("keydown", handleKey, true)
    document.addEventListener("focusin", handleFocus)
    return () => {
      document.removeEventListener("pointerdown", handlePointer)
      document.removeEventListener("keydown", handleKey, true)
      document.removeEventListener("focusin", handleFocus)
    }
  }, [open, anchor])

  if (!open) return null
  return (
    <div
      ref={panel}
      className={cn(
        "absolute z-40 origin-top animate-drop rounded-panel on-surface border border-line bg-raised text-ink shadow-panel",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
