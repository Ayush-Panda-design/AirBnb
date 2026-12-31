import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Minus, Plus } from "lucide-react"
import Photo from "../Photo"
import { Rating } from "../stay/StayCard"
import world from "../../data/world.json"
import { cn, count, formatPrice, placeName } from "../../lib/utils"

const MAX_ZOOM = 7
const NEAR = 40 // lights closer than this many pixels become one

const clamp = (value, lowest, highest) => Math.min(Math.max(value, lowest), highest)

// Keeps the map from being dragged off its frame
function fit({ x, y, zoom }) {
  const [width, height] = [world.width / zoom, world.height / zoom]
  return { zoom, x: clamp(x, width / 2, world.width - width / 2), y: clamp(y, height / 2, world.height - height / 2) }
}

// The world at night, with a light on in every country that has a stay. The backend only knows
// the country of a place, not its address, so that is as close as the map gets.
export default function MapView({ listings }) {
  const frame = useRef(null)
  const drag = useRef(null)
  const [view, setView] = useState({ x: 500, y: 220, zoom: 1 })
  const [width, setWidth] = useState(900)
  const [chosen, setChosen] = useState([]) // names of countries

  const countries = useMemo(() => {
    const found = new Map()
    for (const listing of listings) {
      const spot = world.countries[listing.country]
      if (!spot) continue
      if (!found.has(listing.country)) found.set(listing.country, { name: listing.country, x: spot[0], y: spot[1], listings: [] })
      found.get(listing.country).listings.push(listing)
    }
    return [...found.values()].sort((a, b) => b.listings.length - a.listings.length)
  }, [listings])

  useEffect(() => {
    const watcher = new ResizeObserver(([{ contentRect }]) => setWidth(contentRect.width))
    watcher.observe(frame.current)
    return () => watcher.disconnect()
  }, [])

  const scale = (width / world.width) * view.zoom // from map units to pixels

  // Neighbours that would cover each other share one light
  const lights = useMemo(() => {
    const groups = []
    for (const country of countries) {
      const near = groups.find((group) => Math.hypot(group.x - country.x, group.y - country.y) * scale < NEAR)
      if (near) near.countries.push(country)
      else groups.push({ x: country.x, y: country.y, countries: [country] })
    }
    return groups
  }, [countries, scale])

  const zoomTo = (zoom, x = view.x, y = view.y) => setView(fit({ x, y, zoom: clamp(zoom, 1, MAX_ZOOM) }))

  function open(light) {
    const names = light.countries.map(({ name }) => name)
    setChosen(names)
    const x = light.countries.reduce((sum, country) => sum + country.x, 0) / names.length
    const y = light.countries.reduce((sum, country) => sum + country.y, 0) / names.length
    zoomTo(Math.max(view.zoom, names.length > 1 ? 4 : 2.6), x, y)
  }

  function handlePointerDown(event) {
    if (event.target.closest("button") || view.zoom === 1) return
    drag.current = { x: event.clientX, y: event.clientY, view }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function handlePointerMove(event) {
    if (!drag.current) return
    const { x, y, view: from } = drag.current
    setView(fit({ zoom: from.zoom, x: from.x - (event.clientX - x) / scale, y: from.y - (event.clientY - y) / scale }))
  }

  const isDragging = Boolean(drag.current)
  const shownWidth = world.width / view.zoom
  const shownHeight = world.height / view.zoom
  const left = view.x - shownWidth / 2
  const top = view.y - shownHeight / 2
  const inList = chosen.length > 0 ? countries.filter(({ name }) => chosen.includes(name)) : countries

  return (
    <div className="on-dark grid overflow-hidden rounded-panel bg-lagoon-deep text-white lg:h-[36rem] lg:grid-cols-[minmax(0,1fr)_23rem]">
      <div className="relative flex min-h-0 items-center">
        <div
          ref={frame}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => { drag.current = null }}
          onPointerCancel={() => { drag.current = null }}
          className={cn("relative aspect-[2/1] w-full overflow-hidden max-sm:min-h-72", view.zoom > 1 && "cursor-grab touch-none active:cursor-grabbing")}
        >
          <svg
            viewBox={`0 0 ${world.width} ${world.height}`}
            preserveAspectRatio="none"
            className={cn("absolute left-0 top-0 size-full origin-top-left", !isDragging && "transition-transform duration-700 ease-settle")}
            style={{ transform: `scale(${view.zoom}) translate(${(-left / world.width) * 100}%, ${(-top / world.height) * 100}%)` }}
            aria-hidden="true"
          >
            <path d={world.land} fill="#14595a" stroke="#1f6e6c" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
          </svg>

          <ul aria-label="Countries with stays">
            {lights.map((light) => {
              const names = light.countries.map(({ name }) => name)
              const stays = light.countries.reduce((sum, country) => sum + country.listings.length, 0)
              const isOn = names.some((name) => chosen.includes(name))
              return (
                <li
                  key={names[0]}
                  className={cn("absolute left-0 top-0", !isDragging && "transition-[left,top] duration-700 ease-settle", isOn && "z-10")}
                  style={{ left: `${((light.x - left) / shownWidth) * 100}%`, top: `${((light.y - top) / shownHeight) * 100}%` }}
                >
                  <button
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => open(light)}
                    className="group absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                  >
                    <span aria-hidden="true" className={cn("absolute size-16 rounded-full bg-[radial-gradient(circle,rgb(242_165_22/0.55),transparent_68%)] transition-transform duration-500 group-hover:scale-125", isOn ? "scale-150" : "animate-[glow_4s_ease-in-out_infinite]")} />
                    <span aria-hidden="true" className={cn("relative flex h-7 min-w-7 items-center justify-center rounded-t-full rounded-b-md px-1.5 pt-0.5 text-sm font-bold tabular-nums text-night transition-colors", isOn ? "bg-white" : "bg-marigold group-hover:bg-marigold-light")}>
                      {stays}
                    </span>
                    <span className="sr-only">{names.join(" and ")}: {count(stays, "stay")}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="absolute bottom-4 right-4 flex flex-col overflow-hidden rounded-control bg-white text-night shadow-float">
          <ZoomButton label="Zoom in" icon={Plus} disabled={view.zoom >= MAX_ZOOM} onClick={() => zoomTo(view.zoom * 1.7)} />
          <ZoomButton label="Zoom out" icon={Minus} disabled={view.zoom <= 1} onClick={() => zoomTo(view.zoom / 1.7)} />
        </div>
      </div>

      <div className="flex min-h-0 flex-col border-white/15 max-lg:border-t lg:border-l">
        <div className="flex min-h-18 items-center gap-3 px-5 py-4">
          {chosen.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setChosen([])
                setView({ x: 500, y: 220, zoom: 1 })
              }}
              className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/12"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
              <span className="sr-only">All countries</span>
            </button>
          )}
          <p aria-live="polite" className="type-title">
            {chosen.length > 0 ? chosen.join(", ") : `${count(listings.length, "stay")} in ${countries.length === 1 ? "1 country" : `${countries.length} countries`}`}
          </p>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-4 max-lg:max-h-[28rem]">
          {inList.flatMap(({ listings: stays }) => stays).map((listing) => (
            <li key={listing.id}>
              <Link to={`/listing/${listing.id}`} state={{ listing }} className="flex items-center gap-4 rounded-control p-2.5 transition-colors hover:bg-white/10">
                <Photo src={listing.image} alt="" ratio="1:1" widths={[160, 240]} sizes="80px" className="size-20 shrink-0 rounded-control" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-semibold leading-snug">{listing.title}</span>
                  <span className="mt-0.5 block truncate text-sm text-white/70">{placeName(listing)}</span>
                  <span className="mt-1 flex items-center justify-between gap-2 text-sm">
                    {listing.price !== null && <span><span className="type-price">{formatPrice(listing.price)}</span> a night</span>}
                    {listing.reviews > 0 && <span className="[&_.text-muted]:text-white/70"><Rating rating={listing.rating} reviews={listing.reviews} /></span>}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="border-t border-white/15 px-5 py-3 text-sm text-white/70">
          The lights show the country, not the exact address.
        </p>
      </div>
    </div>
  )
}

function ZoomButton({ label, icon: Icon, ...props }) {
  return (
    <button type="button" className="flex size-11 items-center justify-center transition-colors hover:bg-black/8 disabled:pointer-events-none disabled:opacity-35" {...props}>
      <Icon className="size-5" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </button>
  )
}
