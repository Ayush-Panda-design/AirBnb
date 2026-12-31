import { useEffect, useLayoutEffect, useRef } from "react"

export const clamp = (value) => Math.min(Math.max(value, 0), 1)
// How far "value" is on its way from "start" to "end", from 0 to 1
export const between = (value, start, end) => clamp((value - start) / (end - start))
export const smooth = (value) => value * value * (3 - 2 * value)

// Calls "update" when the page has moved or changed its size, at most once for every picture on
// the screen, and only while "ref" can be seen. It's for changing styles directly: a React state
// that changes this often would be slow.
export function useScene(ref, update) {
  const latest = useRef(update)
  useLayoutEffect(() => {
    latest.current = update
    update()
  })

  useEffect(() => {
    let frame = 0
    const run = () => {
      frame = 0
      latest.current()
    }
    const plan = () => { frame ||= requestAnimationFrame(run) }

    const watcher = new IntersectionObserver(([{ isIntersecting }]) => {
      if (isIntersecting) window.addEventListener("scroll", plan, { passive: true })
      else window.removeEventListener("scroll", plan)
      plan() // also once after it has left
    })
    const resizer = new ResizeObserver(plan)
    watcher.observe(ref.current)
    resizer.observe(ref.current)
    return () => {
      cancelAnimationFrame(frame)
      watcher.disconnect()
      resizer.disconnect()
      window.removeEventListener("scroll", plan)
    }
  }, [ref])
}
