import { useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"
import HeartButton from "./HeartButton"
import Photo from "../Photo"
import Reveal from "../Reveal"
import { tilt, untilt } from "../ui/tilt"
import { openWithMorph } from "../../lib/morph"
import { cn, formatPrice, placeName } from "../../lib/utils"

const SIZES = "(min-width: 110rem) 24rem, (min-width: 80rem) 23vw, (min-width: 60rem) 30vw, (min-width: 36rem) 46vw, 92vw"

// The grid that all stays are in, so that they have the same size on every page
export const STAY_GRID =
  "grid grid-cols-1 gap-x-6 gap-y-10 min-[36rem]:grid-cols-2 min-[60rem]:grid-cols-3 min-[80rem]:grid-cols-4 xl:gap-x-7 xl:gap-y-12"

export default function StayCard({ listing, index = 0, isFirst = false }) {
  const navigate = useNavigate()
  const photo = useRef(null)
  const [shown, setShown] = useState(0)
  const [hasLooked, setHasLooked] = useState(false) // the other photos load after the first look
  const photos = listing.images?.length ? listing.images : [listing.image]
  const address = `/listing/${listing.id}`

  function handleOpen(event) {
    // New tabs and windows are up to the browser
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    openWithMorph(photo.current, () => navigate(address, { state: { listing } }))
  }

  function show(step) {
    setHasLooked(true)
    setShown((current) => (current + step + photos.length) % photos.length)
  }

  return (
    <Reveal as="article" step={index % 4} className="group relative" onMouseEnter={() => photos.length > 1 && setHasLooked(true)} onPointerMove={tilt} onPointerLeave={untilt}>
      <div ref={photo} className="relative aspect-square overflow-hidden rounded-photo sm:aspect-[4/5]">
        {photos.map((src, number) =>
          number === shown || (hasLooked && Math.abs(number - shown) <= 1) ? (
            <Photo
              key={src}
              src={src}
              alt={number === 0 ? "" : `Photo ${number + 1} of ${listing.title}`}
              ratio="4:5"
              widths={[360, 540, 760, 1080]}
              sizes={SIZES}
              isFirst={isFirst && number === 0}
              className={cn("absolute inset-0 transition-opacity duration-500", number === shown ? "z-1 opacity-100" : "opacity-0")}
              imgClassName="look-around"
            />
          ) : null,
        )}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 z-1 h-24 bg-linear-to-t from-lagoon-deep/60 to-transparent" />
        <span className="pointer-events-none absolute bottom-3.5 left-4 z-2 text-sm font-semibold text-white">
          {listing.categoryLabel}
        </span>
        {photos.length > 1 && (
          <span className="pointer-events-none absolute bottom-4 right-4 z-2 flex gap-1" aria-hidden="true">
            {photos.slice(0, 5).map((src, number) => (
              <span key={src} className={cn("size-1.5 rounded-full transition-colors", number === Math.min(shown, 4) ? "bg-white" : "bg-white/50")} />
            ))}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="min-w-0 font-semibold leading-snug">
          {/* The link covers the whole card, below the buttons */}
          <Link to={address} state={{ listing }} onClick={handleOpen} className="line-clamp-2 transition-colors duration-300 group-hover:text-accent decoration-accent/40 underline-offset-4 outline-none after:absolute after:inset-0 after:z-3 after:rounded-photo group-hover:underline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent">
            {listing.title}
          </Link>
        </h3>
        {listing.reviews > 0 && <Rating rating={listing.rating} reviews={listing.reviews} />}
      </div>
      <p className="mt-0.5 truncate text-[0.9375rem] text-muted">{placeName(listing)}</p>
      {listing.price !== null && (
        <p className="mt-2 transition-transform duration-500 ease-settle group-hover:translate-x-1">
          <span className="type-price">{formatPrice(listing.price)}</span>
          <span className="text-muted"> a night</span>
        </p>
      )}

      <HeartButton id={listing.id} title={listing.title} className="absolute right-2 top-2 z-4" />
      {photos.length > 1 && (
        <>
          <ArrowButton label="Previous photo" icon={ChevronLeft} className="left-2.5" onClick={() => show(-1)} />
          <ArrowButton label="Next photo" icon={ChevronRight} className="right-2.5" onClick={() => show(1)} />
        </>
      )}
    </Reveal>
  )
}

export function Rating({ rating, reviews }) {
  return (
    <p className="flex shrink-0 items-center gap-1 text-[0.9375rem]">
      <Star className="size-4 translate-y-[-1px] fill-marigold text-marigold" aria-hidden="true" />
      <span className="font-semibold tabular-nums"><span className="sr-only">Rated </span>{rating}</span>
      <span className="text-muted">({reviews}<span className="sr-only"> reviews</span>)</span>
    </p>
  )
}

// Phones swipe through the photos on the stay's own page, so there the arrows stay away
function ArrowButton({ label, icon: Icon, className, onClick }) {
  return (
    <span className="pointer-events-none absolute inset-x-0 top-0 z-4 hidden aspect-square items-center sm:aspect-[4/5] pointer-fine:flex">
      <button
        type="button"
        onClick={onClick}
        className={cn("pointer-events-auto absolute flex size-9 items-center justify-center rounded-full bg-white text-night opacity-0 shadow-float transition-[opacity,transform] duration-200 hover:scale-105 focus-visible:opacity-100 group-hover:opacity-100", className)}
      >
        <Icon className="size-4.5" aria-hidden="true" />
        <span className="sr-only">{label}</span>
      </button>
    </span>
  )
}
