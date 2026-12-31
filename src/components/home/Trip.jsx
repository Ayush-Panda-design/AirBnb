import { useEffect, useRef, useState } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "../ui/button"
import { useSearch } from "../../context/SearchContext"
import { placeOf } from "../../lib/places"
import { useMediaQuery } from "../../lib/useMediaQuery"
import { clamp, useScene } from "../../lib/useScene"
import { cn, count } from "../../lib/utils"

const TALL = "(max-aspect-ratio: 3/4)"
const STEP = 0.25 // how far it is from one place to the next, in parts of the screen's height

// A trip through every kind of place. The section stays on the screen while someone scrolls, and
// each step dissolves one photo into the next. Scrolling only decides which place it is; the
// browser does the rest with opacity and scale, which stays smooth on slow computers, too.
// Without movement, or on a very low screen, it's one screen, and the buttons change the place.
export default function Trip({ categories, all, onView }) {
  const section = useRef(null)
  const isPlain = useMediaQuery("(prefers-reduced-motion: reduce), (max-height: 35rem)")
  const [active, setActive] = useState(0)
  const [isNear, setIsNear] = useState(false)
  const { search } = useSearch()
  const steps = categories.length || 8
  const category = categories[active]
  const stays = category && all?.isComplete ? all.stays.filter((stay) => stay.category === category.value).length : 0

  // The first photos load shortly before they are needed, and the others one step ahead
  useEffect(() => {
    const watcher = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && setIsNear(true), { rootMargin: "90% 0px" })
    watcher.observe(section.current)
    return () => watcher.disconnect()
  }, [])
  const [reached, setReached] = useState(0)
  if (active > reached) setReached(active)

  useScene(section, () => {
    const { top, bottom } = section.current.getBoundingClientRect()
    const height = section.current.firstElementChild.offsetHeight
    onView(top <= 2 && bottom >= height - 2)
    if (!isPlain) setActive(Math.min(steps - 1, Math.floor(clamp(-top / (height * STEP * steps)) * steps)))
  })

  function go(index) {
    if (isPlain) return setActive(index)
    const top = section.current.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + section.current.firstElementChild.offsetHeight * STEP * (index + 0.5), behavior: "instant" })
  }

  return (
    <section
      ref={section}
      aria-labelledby="trip-title"
      className="on-dark relative z-1 -mt-8 overflow-clip rounded-t-[2rem] bg-lagoon-deep text-white"
      style={isPlain ? undefined : { height: `${(1 + STEP * steps) * 100}svh` }}
    >
      <div className={cn("relative h-svh overflow-hidden", isPlain ? "min-h-[24rem]" : "sticky top-0")}>
        {categories.map(({ value }, index) => (
          <Scene
            key={value}
            place={placeOf(value)}
            way={index - active}
            order={categories.length - index}
            isLoaded={isNear && index <= reached + 2}
          />
        ))}
        <div className="shell absolute inset-x-0 bottom-0 z-20 pb-5 sm:pb-8">
          <h2 id="trip-title" className="sr-only">What would you like to wake up to?</h2>
          {category && (
            <div key={category.value} className="animate-rise [animation-duration:0.5s]">
              <p className="type-place leading-[1.05]" aria-hidden="true">{category.label}</p>
              <Button variant="light" className="group mt-5 sm:mt-6" onClick={() => search({ category: category.value })}>
                {stays > 1 ? `See all ${stays} stays` : "See the stays"}
                <ArrowRight className="size-4.5 transition-transform duration-300 ease-settle group-hover:translate-x-1" aria-hidden="true" />
              </Button>
            </div>
          )}
          <Route categories={categories} active={active} all={all} onGo={go} />
        </div>
      </div>
    </section>
  )
}

// The places lie on top of each other, the first one in front. A place that someone leaves comes
// closer and fades, and the next one is already there behind it.
//   way - how many steps it is until this place: 0 is here, and less than 0 has been
function Scene({ place: { file, shade }, way, order, isLoaded }) {
  return (
    <div
      aria-hidden="true"
      style={{ "--shade": shade, zIndex: order, backgroundColor: `rgb(${shade})` }}
      className={cn(
        "absolute inset-0 transition-[opacity,scale,visibility] duration-700 ease-out will-change-[opacity,scale]",
        way < 0 && "invisible scale-[1.12] opacity-0",
        way > 1 && "invisible",
      )}
    >
      {isLoaded && (
        <picture>
          <source media={TALL} type="image/avif" srcSet={`${file}-tall-900.avif`} />
          <source type="image/avif" srcSet={`${file}-1280.avif 1280w, ${file}-1920.avif 1920w`} sizes="65vw" />
          <img src={`${file}-1280.webp`} alt="" decoding="async" className="size-full object-cover" />
        </picture>
      )}
      <span className="scene-shade absolute inset-0" />
    </div>
  )
}

// All stops of the trip. Each one is a button that goes there.
function Route({ categories, active, all, onGo }) {
  return (
    <ul aria-label="Kinds of places" className="-ml-3 mt-4 flex sm:mt-6">
      {categories.map(({ value, label }, index) => {
        const stays = all?.isComplete ? all.stays.filter(({ category }) => category === value).length : 0
        return (
          <li key={value}>
            <button type="button" title={label} aria-current={index === active ? "step" : undefined} onClick={() => onGo(index)} className="group flex h-12 w-10 items-center justify-center rounded-control">
              <span className={cn(
                "h-5 w-3.5 origin-bottom rounded-b-[2px] rounded-t-full transition-[background-color,scale] duration-500 ease-settle",
                index === active ? "scale-135 bg-marigold" : "bg-white/60 group-hover:bg-white",
              )} />
              <span className="sr-only">{label}{stays > 0 && `, ${count(stays, "stay")}`}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
