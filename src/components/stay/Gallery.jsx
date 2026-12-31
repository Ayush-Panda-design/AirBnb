import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react"
import { Images } from "lucide-react"
import { useLocation } from "react-router-dom"
import Photo from "../Photo"
import { tilt, untilt } from "../ui/tilt"
import { cameWithMorph } from "../../lib/morph"
import { cn, count, twoDigits } from "../../lib/utils"

const Lightbox = lazy(() => import("./Lightbox"))

// Where each photo goes on a large screen, for stays with 1, 2, 3, 4 or more photos
const LAYOUTS = {
  1: { grid: "md:grid-cols-1", photos: ["md:aspect-[2/1]"] },
  2: { grid: "md:grid-cols-[1.6fr_1fr]", photos: ["", ""] },
  3: { grid: "md:grid-cols-[2fr_1fr] md:grid-rows-2", photos: ["md:row-span-2", "", ""] },
  4: { grid: "md:grid-cols-[2fr_1fr_1fr] md:grid-rows-2", photos: ["md:row-span-2", "md:col-span-2", "", ""] },
  5: { grid: "md:grid-cols-[2fr_1fr_1fr] md:grid-rows-2", photos: ["md:row-span-2", "", "", "", ""] },
}

export default function Gallery({ photos, title }) {
  const [open, setOpen] = useState(null) // the number of the photo in the big view
  const [current, setCurrent] = useState(0) // the one in view on a phone
  // A photo that has just grown out of its card is there already, so it isn't uncovered again
  const { key } = useLocation()
  const [isCovered] = useState(() => !cameWithMorph(key))
  // It opens when there is something to see, but doesn't wait for a slow connection
  const [isOpening, setIsOpening] = useState(false)
  const uncover = useCallback(() => setIsOpening(true), [])
  useEffect(() => {
    const timer = setTimeout(uncover, 1500)
    return () => clearTimeout(timer)
  }, [uncover])
  const strip = useRef(null)
  const shown = photos.slice(0, 5)
  const layout = LAYOUTS[shown.length]

  return (
    <div className="relative">
      {/* A strip to swipe on phones, a mosaic on larger screens */}
      <div
        ref={strip}
        onScroll={(event) => setCurrent(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
        className={cn(
          "no-scrollbar flex snap-x snap-mandatory overflow-x-auto max-md:-mx-[clamp(1.25rem,0.6rem+2.8vw,4rem)] md:grid md:gap-2.5 md:overflow-hidden md:rounded-photo",
          shown.length > 1 && "md:h-[clamp(24rem,46vw,38rem)]",
          layout.grid,
        )}
      >
        {photos.map((src, index) => (
          <button
            key={src}
            type="button"
            onClick={() => setOpen(index)}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            style={{ "--step": index }}
            className={cn(
              index > 0 ? "gallery-rise" : isCovered && "gallery-open",
              !isOpening && isCovered && "gallery-waits",
              "group relative aspect-[4/3] w-full shrink-0 snap-center overflow-hidden -outline-offset-4 outline-white md:aspect-auto md:shrink",
              layout.photos[index],
              index > 4 && "md:hidden",
            )}
          >
            <Photo
              src={src}
              alt={photos.length === 1 ? title : `${title}, photo ${index + 1}`}
              widths={index === 0 ? [640, 960, 1400, 2000] : [480, 800, 1200]}
              sizes={index === 0 ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 25vw, 100vw"}
              isFirst={index === 0}
              onReady={index === 0 ? uncover : undefined}
              className={cn("size-full", index === 0 && "stay-photo")}
              imgClassName="look-around"
            />
            <span className="sr-only">, open larger</span>
          </button>
        ))}
      </div>

      {photos.length > 1 && (
        <span className="pointer-events-none absolute bottom-3 right-0 rounded-full bg-lagoon-deep/80 px-3 py-1 text-sm font-semibold tabular-nums text-white md:hidden" aria-hidden="true">
          {twoDigits(current + 1)} / {twoDigits(photos.length)}
        </span>
      )}
      <button
        type="button"
        onClick={() => setOpen(0)}
        className="group absolute bottom-4 right-4 hidden h-11 animate-rise items-center gap-2 rounded-control bg-white px-4 text-sm font-semibold text-night shadow-float transition-[box-shadow,translate] duration-300 ease-settle [animation-delay:0.7s] hover:-translate-y-0.5 hover:shadow-panel md:flex"
      >
        <Images className="size-4 transition-transform duration-300 ease-settle group-hover:-rotate-8 group-hover:scale-110" aria-hidden="true" />
        {photos.length === 1 ? "View photo" : `View all ${count(photos.length, "photo")}`}
      </button>

      {open !== null && (
        <Suspense>
          <Lightbox photos={photos} title={title} start={open} onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </div>
  )
}
