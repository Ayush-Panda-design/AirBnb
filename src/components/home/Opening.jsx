import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play, Search } from "lucide-react"
import LivingPhoto from "./LivingPhoto"
import Trip from "./Trip"
import SearchBar from "../search/SearchBar"
import { useHeader } from "../../context/HeaderContext"
import { useSearch } from "../../context/SearchContext"
import { useMediaQuery } from "../../lib/useMediaQuery"
import { between, useScene } from "../../lib/useScene"
import { cn } from "../../lib/utils"

const SearchDialog = lazy(() => import("../search/SearchDialog"))

// The first screen: a village where the lights go on, with the search on it. After it comes the
// trip through all kinds of places. They are two ordinary sections, one after the other.
export default function Opening({ categories, isLoading, all, isPaused, onPause }) {
  const screen = useRef(null)
  const title = useRef(null)
  const bottom = useRef(null)
  const isCalm = useMediaQuery("(prefers-reduced-motion: reduce)")
  const { setHero } = useHeader()
  const [isAwake, setIsAwake] = useState(false)

  // Tells the header what is behind it, but only when that changes
  const seen = useRef({})
  const tellHeader = useCallback((change) => {
    const next = { ...seen.current, ...change }
    if (next.first === seen.current.first && next.trip === seen.current.trip && next.search === seen.current.search) return
    seen.current = next
    setHero({ photo: Boolean(next.first || next.trip), search: Boolean(next.search) })
  }, [setHero])
  useEffect(() => () => {
    seen.current = {}
    setHero({ photo: false, search: false })
  }, [setHero])

  // The words are gone before they would end up under the header
  useScene(screen, () => {
    const scrolled = -screen.current.getBoundingClientRect().top
    const start = title.current.offsetTop
    const searchAt = bottom.current.offsetTop
    title.current.style.opacity = 1 - between(scrolled, start * 0.1, start + 24)
    tellHeader({ first: scrolled < searchAt - 90, search: scrolled < searchAt - 90 })
  })
  const tellTrip = useCallback((isThere) => tellHeader({ trip: isThere }), [tellHeader])

  return (
    <div className="relative isolate -mt-(--header-height)">
      <section ref={screen} aria-labelledby="hero-title" className="on-dark relative flex h-svh min-h-[34rem] flex-col justify-between overflow-hidden bg-lagoon-deep pb-8 text-white">
        <LivingPhoto name="village" focus={[0.5, 0.36]} isFirst isOn={!isPaused} onAwake={() => setIsAwake(true)} />
        {/* Only as dark as the words need it */}
        <div className="absolute inset-0 bg-[radial-gradient(80%_75%_at_8%_22%,rgb(6_43_42/0.62),transparent_72%)] max-sm:bg-[linear-gradient(180deg,rgb(6_43_42/0.5),transparent_36%)]" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-lagoon-deep/80 to-transparent" />

        <div ref={title} className="shell relative mt-[calc(var(--header-height)+clamp(0.75rem,7svh,4.5rem))] will-change-[opacity]">
          <h1 id="hero-title" className="type-opening">
            <Line>Somewhere,</Line>
            <Line step={1} className={cn("transition-colors delay-[900ms] duration-[2.4s]", isAwake && "text-marigold-light")}>a light is on</Line>
            <Line step={2}>for you</Line>
          </h1>
        </div>
        <div ref={bottom} className="shell relative z-10 flex flex-wrap items-end justify-between gap-4 pb-6 sm:pb-8">
          <div className="min-w-0 grow animate-rise [animation-delay:420ms]"><HeroSearch /></div>
          {!isCalm && (
            <button type="button" onClick={onPause} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/45 transition-colors hover:border-white hover:bg-white/12 active:scale-95">
              {isPaused ? <Play className="size-4 translate-x-px" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
              <span className="sr-only">{isPaused ? "Let the photo move" : "Stop the moving photo"}</span>
            </button>
          )}
        </div>
      </section>
      {(isLoading || categories.length > 0) && <Trip categories={categories} all={all} onView={tellTrip} />}
    </div>
  )
}

function Line({ step = 0, className, children }) {
  return (
    <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
      <span className={cn("block animate-line", className)} style={{ animationDelay: `${120 + step * 110}ms` }}>{children}</span>
    </span>
  )
}

function HeroSearch() {
  const isWide = useMediaQuery("(min-width: 56rem)")
  const [open, setOpen] = useState(false)
  const { filters } = useSearch()
  if (isWide) return <SearchBar />

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex h-16 w-full max-w-lg items-center gap-4 on-surface rounded-photo bg-raised pl-5 pr-2 text-left text-ink shadow-panel transition-transform active:scale-[0.985]"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold leading-snug">{filters.query.trim() || "Where to?"}</span>
          <span className="block truncate text-sm text-muted">Place, dates and guests</span>
        </span>
        <span className="flex size-12 items-center justify-center rounded-control bg-primary text-on-primary">
          <Search className="size-5" aria-hidden="true" />
        </span>
      </button>
      {open && (
        <Suspense>
          <SearchDialog open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  )
}
