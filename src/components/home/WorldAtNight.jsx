import { useMemo, useState } from "react"
import { Map } from "lucide-react"
import Photo from "../Photo"
import Reveal from "../Reveal"
import { Button } from "../ui/button"
import { useSearch } from "../../context/SearchContext"
import world from "../../data/world.json"
import { cn, count, formatPrice } from "../../lib/utils"

const SPACE = 48 // around the lights, in the units of the map

function getCountries(stays) {
  const found = {}
  for (const stay of stays) {
    const spot = world.countries[stay.country]
    if (!spot) continue
    found[stay.country] ||= { name: stay.country, x: spot[0], y: spot[1], stays: [] }
    found[stay.country].stays.push(stay)
  }
  return Object.values(found)
}

// Where the stays are, as lights on the map. The names below are the buttons. The map shows the
// same thing for the eye, and the mouse can use it, too.
export default function WorldAtNight({ all }) {
  const { search } = useSearch()
  const countries = useMemo(() => getCountries(all.stays), [all])
  const [chosen, setChosen] = useState(null)
  if (countries.length < 2) return null

  const byName = [...countries].sort((a, b) => a.name.localeCompare(b.name))
  const current = countries.find(({ name }) => name === chosen) || [...countries].sort((a, b) => b.stays.length - a.stays.length)[0]
  const prices = current.stays.map(({ price }) => price).filter((price) => price !== null)

  // Only as much of the world as there are lights
  const left = Math.max(0, Math.min(...countries.map(({ x }) => x)) - SPACE)
  const right = Math.min(world.width, Math.max(...countries.map(({ x }) => x)) + SPACE)
  const top = Math.max(0, Math.min(...countries.map(({ y }) => y)) - SPACE)
  const bottom = Math.min(world.height, Math.max(...countries.map(({ y }) => y)) + SPACE)
  const [width, height] = [right - left, bottom - top]
  const show = (name) => search({ query: name, category: "All" })

  return (
    <section aria-labelledby="world-title" className="on-dark relative mt-20 overflow-hidden bg-lagoon-deep py-16 text-white sm:mt-28 sm:py-20">
      <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_60%_40%,rgb(20_89_90/0.55),transparent)]" aria-hidden="true" />
      <div className="shell relative grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(18rem,26rem)_minmax(0,1fr)] lg:items-center">
        <Reveal>
          <h2 id="world-title" className="type-page">
            Tonight, a light is on in <span className="whitespace-nowrap text-marigold-light">{countries.length} countries</span>
          </h2>
          <Button variant="outline-dark" className="mt-6" onClick={() => search({ viewMode: "map" })}><Map className="size-4.5" aria-hidden="true" />Open the map</Button>
          <div className="mt-8 flex min-h-28 items-center gap-5 lg:mt-12">
            <span className="arch relative block h-28 w-[5.6rem] shrink-0 overflow-hidden bg-lagoon">
              <Photo key={current.name} src={current.stays[0].image} alt="" ratio="4:5" widths={[240, 360]} sizes="96px" className="absolute inset-0 animate-fade" />
            </span>
            <p key={current.name} className="animate-rise [animation-duration:0.45s]">
              <span className="type-section block">{current.name}</span>
              <span className="mt-1 block text-white/85">
                {count(current.stays.length, "stay")}{prices.length > 0 && <>, from <span className="type-price text-white">{formatPrice(Math.min(...prices))}</span></>}
              </span>
            </p>
          </div>
        </Reveal>

        <Reveal className="lights" aria-hidden="true">
          <div className="relative w-full" style={{ aspectRatio: `${width} / ${height}` }}>
            <svg viewBox={`${left} ${top} ${width} ${height}`} className="size-full [mask-image:radial-gradient(75%_85%_at_50%_50%,#000_55%,transparent)]">
              <path d={world.land} fill="#125152" stroke="#1f6e6c" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
            </svg>
            {countries.map(({ name, x, y, stays }) => {
              const isOn = name === current.name
              return (
                <span
                  key={name}
                  onClick={() => show(name)}
                  onPointerEnter={() => setChosen(name)}
                  className="light absolute size-7 -translate-1/2 cursor-pointer sm:size-9"
                  style={{ left: `${((x - left) / width) * 100}%`, top: `${((y - top) / height) * 100}%`, "--delay": `${200 + ((x - left) / width) * 1500}ms` }}
                >
                  <span className={cn("absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(255_191_71/0.75),rgb(242_165_22/0.25)_40%,transparent_70%)] transition-transform duration-500 ease-settle", isOn ? "scale-[2.4]" : stays.length > 2 ? "scale-150" : "scale-110")} />
                  <span className={cn("absolute left-1/2 top-1/2 h-2.5 w-2 -translate-1/2 rounded-t-full rounded-b-[1px] transition-[background-color,scale] duration-300 sm:h-3.5 sm:w-2.5", isOn ? "scale-150 bg-white" : "bg-marigold-light")} />
                </span>
              )
            })}
          </div>
        </Reveal>

        <ul aria-label="Countries with stays" className="flex flex-wrap gap-x-7 gap-y-0.5 lg:col-span-2 lg:mt-2 lg:gap-x-9 lg:border-t lg:border-white/15 lg:pt-5">
          {byName.map(({ name, stays }) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => show(name)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setChosen(name)}
                onFocus={() => setChosen(name)}
                className={cn("type-title min-h-11 rounded-control underline decoration-transparent underline-offset-8 transition-colors duration-300", name === current.name ? "text-marigold-light decoration-marigold" : "text-white/80 hover:text-white")}
              >
                {name}<span className="sr-only">, {count(stays.length, "stay")}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
