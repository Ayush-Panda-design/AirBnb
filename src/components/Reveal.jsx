import { useEffect, useRef } from "react"
import { cn } from "../lib/utils"

// One observer for the whole page, instead of code that runs while someone scrolls
let observer = null
function observe(element) {
  observer ||= new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        target.dataset.seen = ""
        observer.unobserve(target)
      }
    },
    // What someone has already scrolled past counts as seen
    { rootMargin: "1000000px 0px -6% 0px" },
  )
  observer.observe(element)
  return () => observer.unobserve(element)
}

// Rises into place the first time it is seen. "step" lets neighbours follow one another.
export default function Reveal({ as: Tag = "div", step = 0, className, style, ...props }) {
  const element = useRef(null)
  useEffect(() => observe(element.current), [])
  return <Tag ref={element} className={cn("reveal", className)} style={{ "--step": step, ...style }} {...props} />
}
