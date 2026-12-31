import { useEffect, useRef, useState } from "react"
import { m, useMotionValue, useMotionValueEvent, useSpring, useTransform } from "framer-motion"
import { ArrowRight, Pause, Play } from "lucide-react"
import { Cabinet, DuskWindow, Walls } from "./Room"
import TravelAgent from "./TravelAgent"
import { Button } from "../ui/button"
import { useSearch } from "../../context/SearchContext"
import { placeOf } from "../../lib/places"
import { useMediaQuery } from "../../lib/useMediaQuery"
import { cn, count } from "../../lib/utils"

// Hardly anyone stops to watch, so all of this is over at a glance
const SECONDS = 1.8 // how long each place is on
const FLIGHT = 0.3 // how long the paper plane needs
const LANDING = [0.3, 0.42] // where it hits the TV, in parts of its width and height
const SOFT = { stiffness: 70, damping: 18 }

// A travel agent shows us what is on: a TV in an evening living room that goes through every kind
// of place, and lights up the room in its colours. He throws a paper plane at it with every
// change, and the next place opens from where it lands. A click on the TV, a swipe or a click on
// him changes the place, too, and he points at the mouse. The pictures are photos with a slow camera move,
// because eight films would be far too much to download for this.
// It waits while someone uses the buttons, and only runs while it can be seen.
export default function LivingRoom({ categories, all, isPaused, onPause }) {
  const section = useRef(null)
  const isCalm = useMediaQuery("(prefers-reduced-motion: reduce)")
  const { search } = useSearch()
  const [{ index, turn, before }, setShow] = useState({ index: 0, turn: 0, before: null })
  const [isNear, setIsNear] = useState(false)
  const [isSeen, setIsSeen] = useState(false)
  const [isHeld, setIsHeld] = useState(false)
  const wanted = useRef(0)
  const tv = useRef(null)
  const [isOn, setIsOn] = useState(false) // the scene starts once, when it comes into view
  const [flight, setFlight] = useState(null)
  const [landing, setLanding] = useState(LANDING)
  const [hasPlayed, setHasPlayed] = useState(false) // then the hint has done its work
  const agent = useRef(null)
  const touch = useRef({ x: 0, isSwipe: false })
  const aim = useSpring(useMotionValue(0), { stiffness: 260, damping: 22 })
  useMotionValueEvent(aim, "change", (angle) => agent.current?.style.setProperty("--aim", `${angle.toFixed(1)}deg`))
  const [mouseX, mouseY] = [useSpring(useMotionValue(0), SOFT), useSpring(useMotionValue(0), SOFT)]
  const tvTurn = useTransform(mouseX, (x) => x * 5)
  const tvLean = useTransform(mouseY, (y) => y * -3.5)
  const agentX = useTransform(mouseX, (x) => x * -14)
  const category = categories[index]
  const amount = (value) => (all?.isComplete ? all.stays.filter((stay) => stay.category === value).length : 0)
  const isRunning = isSeen && !isPaused && !isHeld && !isCalm && categories.length > 1

  useEffect(() => {
    const near = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && setIsNear(true), { rootMargin: "60% 0px" })
    const seen = new IntersectionObserver(([{ isIntersecting }]) => {
      setIsSeen(isIntersecting)
      if (isIntersecting) setIsOn(true)
    }, { threshold: 0.08 })
    near.observe(section.current)
    seen.observe(section.current)
    return () => {
      near.disconnect()
      seen.disconnect()
    }
  }, [])

  // Changes when the next photo is there, but doesn't wait for a slow connection forever
  async function turnTo(next, spot = LANDING) {
    wanted.current = next
    if (next === index) return
    const photo = load(categories[next].value)
    await Promise.race([photo.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 1500))])
    if (wanted.current !== next || !section.current) return
    if (!isCalm) setFlight((last) => ({ number: (last?.number || 0) + 1, ...findWay(section.current, tv.current, spot) }))
    setLanding(spot)
    setShow((show) => (show.index === next ? show : { index: next, turn: show.turn + 1, before: show.index }))
  }

  const next = useRef(turnTo)
  useEffect(() => {
    next.current = turnTo
  })
  useEffect(() => {
    if (!isRunning) return
    const following = (index + 1) % categories.length
    load(categories[following].value)
    const timer = setTimeout(() => next.current(following), SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [isRunning, index, categories])

  // Quick clicks count from the place that is on its way, not from the one that can be seen
  function play(step, spot) {
    if (categories.length < 2) return
    setHasPlayed(true)
    turnTo((wanted.current + step + categories.length) % categories.length, spot)
  }
  function handleTvClick(event) {
    if (touch.current.isSwipe) return
    const box = event.currentTarget.getBoundingClientRect()
    play(1, [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height])
  }
  function handleTvRelease(event) {
    const moved = event.clientX - touch.current.x
    touch.current.isSwipe = event.pointerType !== "mouse" && Math.abs(moved) > 36
    if (touch.current.isSwipe) play(moved < 0 ? 1 : -1)
  }

  const pictures = category ? [before !== null && { turn: turn - 1, index: before }, { turn, index }].filter(Boolean) : []

  // The TV and the man move a little against each other, so the room has some depth
  function look(event) {
    if (event.pointerType !== "mouse" || isCalm || isPaused) return
    mouseX.set(event.clientX / window.innerWidth - 0.5)
    mouseY.set(event.clientY / window.innerHeight - 0.5)
    // His arm points at the mouse, as far as an arm can
    const box = agent.current.getBoundingClientRect()
    const [x, y] = [event.clientX - box.left - box.width * 0.36, event.clientY - box.top - box.height * 0.27]
    aim.set(x < 20 ? 0 : Math.min(Math.max((Math.atan2(y, x) * 180) / Math.PI + 16, -40), 46))
  }

  return (
    <section
      ref={section}
      data-on={isOn || undefined}
      data-paused={isPaused || undefined}
      onPointerMove={look}
      aria-labelledby="room-title"
      style={{ "--glow": placeOf(category?.value).glow, "--seconds": `${SECONDS}s`, "--land-x": `${landing[0] * 100}%`, "--land-y": `${landing[1] * 100}%` }}
      className="on-dark relative isolate -mt-8 overflow-hidden rounded-t-[2rem] bg-[#0d3b39] text-white"
    >
      <Walls />
      <div className="shell room">
        <div className="[grid-area:head]">
          <h2 id="room-title" className="type-section lg:type-page max-w-[15ch]">What would you like to wake up to?</h2>
        </div>

        <div className="relative self-end [grid-area:tv]">
          <div aria-hidden="true" className="room-light -inset-x-[24%] -top-[34%] bottom-0" />
          <m.div style={{ rotateY: tvTurn, rotateX: tvLean, transformPerspective: 1300 }} className="relative ml-auto w-full max-w-[max(24rem,calc((100svh-17.5rem)*16/9))]">
            {/* The round button does the same for the keyboard and for screen readers */}
            <div
              ref={tv}
              onClick={handleTvClick}
              onPointerDown={(event) => { touch.current = { x: event.clientX, isSwipe: false } }}
              onPointerUp={handleTvRelease}
              className="group/tv relative aspect-video cursor-pointer touch-pan-y select-none overflow-hidden rounded-[0.875rem] border-[0.4rem] border-[#041615] bg-[#041615] shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_1.75rem_3.5rem_rgb(0_0_0/0.45)] sm:border-[0.55rem]">
              <div className="absolute inset-0">
              {isNear && pictures.map((picture) => (
                <Picture key={picture.turn} value={categories[picture.index].value} isFirst={picture.turn === 0} isOdd={picture.turn % 2 === 1} isStill={isPaused} />
              ))}
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(20deg,rgb(4_22_21/0.82),transparent_46%)]" />
              {category && (
                <p key={turn} className="absolute bottom-[7%] left-[5%] animate-rise font-display text-[clamp(1.75rem,3.6vw,3.5rem)] leading-none [animation-duration:0.35s]">{category.label}</p>
              )}
              </div>
              {turn > 0 && <span key={`hit-${turn}`} aria-hidden="true" className="tv-hit" />}
              {categories.length > 1 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    play(1)
                  }}
                  className={cn("tv-next absolute bottom-[6%] right-[4%] flex h-12 items-center gap-2 rounded-full bg-marigold px-3.5 font-semibold text-night transition-[scale,box-shadow] duration-200 ease-settle group-hover/tv:scale-108 group-hover/tv:shadow-panel group-active/tv:scale-95 sm:px-5", !hasPlayed && "is-new")}
                >
                  <span className="max-sm:sr-only">Next place</span>
                  <ArrowRight className="size-5 transition-transform duration-200 ease-settle group-hover/tv:translate-x-1" aria-hidden="true" />
                </button>
              )}
            </div>
            <Sideboard />
          </m.div>
        </div>

        <DuskWindow className="relative mb-[24%] h-[78%] max-h-[27rem] w-[88%] self-end justify-self-center [grid-area:man] md:mb-[22%] md:h-[74%]" />
        <Cabinet className="hidden h-full min-h-0 w-full self-end pr-3 pt-36 [grid-area:buttons] min-[76rem]:block" />
        <m.div style={{ x: agentX }} className="relative z-1 h-full max-h-[34rem] min-h-0 self-end [grid-area:man]">
          <div ref={agent} onClick={() => play(1)} className="agent-enter size-full cursor-pointer"><TravelAgent turn={flight?.number || 0} className="size-full" /></div>
        </m.div>

        <div
          className="relative z-1 self-center justify-self-start min-[76rem]:self-start [grid-area:buttons]"
          onPointerEnter={(event) => event.pointerType === "mouse" && setIsHeld(true)}
          onPointerLeave={() => setIsHeld(false)}
          onFocus={(event) => event.target.matches(":focus-visible") && setIsHeld(true)}
          onBlur={() => setIsHeld(false)}
        >
          {category && (
            <Button variant="light" size="lg" className="group max-sm:px-5" onClick={() => search({ category: category.value })}>
              {amount(category.value) > 1 ? `See all ${amount(category.value)} stays` : "See the stays"}
              <ArrowRight className="size-4.5 transition-transform duration-300 ease-settle group-hover:translate-x-1" aria-hidden="true" />
            </Button>
          )}
          <div className="mt-5 flex items-center gap-2">
            <ul aria-label="Kinds of places" className="-ml-2 grid grid-cols-4 sm:flex">
              {categories.map(({ value, label }, number) => (
                <li key={value}>
                  <button type="button" title={label} aria-current={number === index ? "true" : undefined} onClick={() => turnTo(number)} className="group flex h-11 w-9 items-center justify-center rounded-control">
                    <span className={cn("h-5 w-3.5 origin-bottom rounded-b-[2px] rounded-t-full transition-[background-color,scale] duration-500 ease-settle", number === index ? "scale-135 bg-white/35" : "bg-white/50 group-hover:bg-white", "relative overflow-hidden")}>
                      {/* Fills up until the next one */}
                      {number === index && <span key={isRunning} className={cn("absolute inset-0 origin-bottom bg-marigold", isRunning && "fill-up")} />}
                    </span>
                    <span className="sr-only">{label}{amount(value) > 0 && `, ${count(amount(value), "stay")}`}</span>
                  </button>
                </li>
              ))}
            </ul>
            {!isCalm && (
              <button type="button" onClick={onPause} className="flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/12 active:scale-95">
                {isPaused ? <Play className="size-4 translate-x-px" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
                <span className="sr-only">{isPaused ? "Go on with the TV" : "Stop the TV"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
      {flight && <PaperPlane key={flight.number} {...flight} />}
    </section>
  )
}

// From the tip of his finger to the TV, in a bow
function findWay(section, tv, [x, y]) {
  const box = section.getBoundingClientRect()
  const finger = section.querySelector("[data-fingertip]").getBoundingClientRect()
  const screen = tv.getBoundingClientRect()
  const from = [finger.right - box.left, finger.top - box.top]
  const to = [screen.left + screen.width * x - box.left, screen.top + screen.height * y - box.top]
  const top = Math.min(from[1], to[1]) - Math.max(50, Math.abs(to[0] - from[0]) * 0.32)
  const way = [from, [from[0] + (to[0] - from[0]) * 0.35, top], to].map((point) => point.map(Math.round).join(" "))
  return { way: `M${way[0]}Q${way[1]} ${way[2]}` }
}

function PaperPlane({ way }) {
  const timing = { duration: FLIGHT, ease: [0.2, 0, 0.7, 1] }
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-2">
      <svg className="absolute inset-0 size-full overflow-visible" fill="none">
        <m.path
          d={way}
          stroke="#f6b73c"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
          animate={{ pathLength: [0, 0.4, 0], pathOffset: [0, 0.35, 1], opacity: [0, 0.9, 0] }}
          transition={{ ...timing, duration: FLIGHT + 0.15 }}
        />
      </svg>
      <m.svg
        viewBox="0 0 40 32"
        className="absolute left-0 top-0 h-8 w-10"
        style={{ offsetPath: `path("${way}")`, offsetRotate: "auto" }}
        initial={{ offsetDistance: "0%", scale: 0.5, opacity: 0 }}
        animate={{ offsetDistance: "100%", scale: [0.5, 1.15, 0.7], opacity: [0, 1, 1, 0] }}
        transition={{ ...timing, opacity: { ...timing, times: [0, 0.1, 0.92, 1] } }}
      >
        <path d="M38 16L2 3l7 13z" fill="#fffaf0" />
        <path d="M38 16L2 29l7-13z" fill="#dccfae" />
        <path d="M38 16H9l2 7z" fill="#b99b5e" />
      </m.svg>
    </div>
  )
}

function load(value) {
  const photo = new Image()
  photo.src = `${placeOf(value).file}-1280.avif`
  return photo
}

// The new picture opens on top of the one before, which goes on moving until it is covered
function Picture({ value, isFirst, isOdd, isStill }) {
  const { file } = placeOf(value)
  return (
    <picture aria-hidden="true" className={cn("absolute inset-0", !isFirst && "tv-open")}>
      <source type="image/avif" srcSet={`${file}-1280.avif`} />
      <img src={`${file}-1280.webp`} alt="" decoding="async" className={cn("camera size-full object-cover", isOdd && "[animation-direction:reverse]", isStill && "[animation-play-state:paused]")} />
    </picture>
  )
}

function Sideboard() {
  return (
    <div aria-hidden="true" className="relative mx-[8%] mt-7 h-13 sm:mt-9 sm:h-18">
      <div className="absolute inset-x-0 top-0 bottom-3 grid grid-cols-3 gap-px overflow-hidden rounded-md border-t-4 border-[#a87148] bg-[#5e3a23]">
        {[0, 1, 2].map((door) => <span key={door} className="flex items-center justify-center bg-[#7a4d2f]"><span className="h-0.5 w-7 rounded-full bg-[#f2c36b]" /></span>)}
      </div>
      <span className="absolute bottom-0 left-[6%] h-3 w-1.5 bg-[#5e3a23]" />
      <span className="absolute bottom-0 right-[6%] h-3 w-1.5 bg-[#5e3a23]" />
    </div>
  )
}
