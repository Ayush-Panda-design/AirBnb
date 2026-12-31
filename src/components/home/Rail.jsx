import { useEffect, useRef, useState } from "react"
import SlidingArrow from "../ui/sliding-arrow"
import { cn } from "../../lib/utils"

// A row that is longer than the screen. "start" goes in front of the two buttons that move it.
// "isNarrow" is for pages that aren't as wide as the home page.
export default function Rail({ start, isNarrow = false, children, className }) {
  const row = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const element = row.current
    // Tells whether there is more on either side, by watching the first and the last one
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const edge = target === element.firstElementChild ? "start" : "end"
          setEdges((prev) => ({ ...prev, [edge]: isIntersecting }))
        }
      },
      { root: element, threshold: 0.9 },
    )
    if (element.firstElementChild) watcher.observe(element.firstElementChild)
    if (element.childElementCount > 1) watcher.observe(element.lastElementChild)
    return () => watcher.disconnect()
  }, [children])

  const slide = (direction) => row.current.scrollBy({ left: direction * row.current.clientWidth * 0.7 })

  return (
    <>
      <div className={cn("shell flex items-end justify-between gap-6", isNarrow && "max-w-7xl")}>
        {start}
        <div className={cn("hidden shrink-0 gap-3 sm:flex", edges.start && edges.end && "invisible")}>
          <SlideButton label="Back" isBack disabled={edges.start} onClick={() => slide(-1)} />
          <SlideButton label="More" disabled={edges.end} onClick={() => slide(1)} />
        </div>
      </div>
      <ul
        ref={row}
        className={cn(
          "no-scrollbar flex snap-x scroll-px-(--edge) overflow-x-auto px-(--edge)",
          isNarrow
            ? "[--edge:calc(max(0px,(100vw-80rem)/2)+clamp(1.25rem,0.6rem+2.8vw,4rem))]"
            : "[--edge:max(clamp(1.25rem,0.6rem+2.8vw,4rem),calc((100vw-100rem)/2+4rem))]",
          className,
        )}
      >
        {children}
      </ul>
    </>
  )
}

// The ring draws itself when someone points at the button
function SlideButton({ label, isBack, ...props }) {
  return (
    <button type="button" className="group relative flex size-14 items-center justify-center rounded-full bg-raised text-ink shadow-float transition-[box-shadow,color,transform,opacity] duration-300 ease-settle hover:shadow-panel active:scale-90 disabled:bg-transparent disabled:text-muted disabled:opacity-60 disabled:shadow-none" {...props}>
      <svg viewBox="0 0 56 56" className={cn("absolute inset-0 size-full fill-none", isBack ? "rotate-90 -scale-x-100" : "-rotate-90")} aria-hidden="true">
        <circle cx="28" cy="28" r="27" className="stroke-line" />
        <circle cx="28" cy="28" r="27" pathLength="1" strokeWidth="2" className="stroke-marigold [stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-700 ease-settle group-enabled:group-hover:[stroke-dashoffset:0]" />
      </svg>
      <SlidingArrow isBack={isBack} />
      <span className="sr-only">{label}</span>
    </button>
  )
}
