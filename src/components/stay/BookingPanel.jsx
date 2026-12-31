import { useEffect, useRef, useState } from "react"
import { useLocation } from "react-router-dom"
import { ArrowRight, CalendarDays, ChevronDown, PencilLine } from "lucide-react"
import Calendar from "../search/Calendar"
import { Rating } from "./StayCard"
import { Button } from "../ui/button"
import { followLight } from "../ui/lantern"
import { Popover } from "../ui/popover"
import { Stepper } from "../ui/stepper"
import { useSearch } from "../../context/SearchContext"
import { useSession } from "../../context/SessionContext"
import { countNights, formatDate, formatStay } from "../../lib/dates"
import { useMediaQuery } from "../../lib/useMediaQuery"
import { cn, count, formatPrice } from "../../lib/utils"

// Room for two months beside the panel
const ROOMY = "(min-width: 76rem)"

const SHAKE = [0, -7, 6, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` }))

// Dates from the search only count here if nobody else has them
const isFree = ({ checkIn, checkOut }, booked) =>
  Boolean(checkIn && checkOut) && !booked.some((stay) => checkIn < stay.checkOut && checkOut > stay.checkIn)

// Chooses the dates and the guests. The backend does the rest: it checks the stay, asks for a
// login and shows the total before anything is booked.
export default function BookingPanel({ listing, bookedDates }) {
  const { filters } = useSearch()
  const { user } = useSession()
  const { state } = useLocation()
  const [stay, setStay] = useState(() => {
    // The dates of the card that was opened, or else those of the search
    const { checkIn, checkOut } = state?.stay || filters
    return isFree({ checkIn, checkOut }, bookedDates) ? { checkIn, checkOut } : { checkIn: "", checkOut: "" }
  })
  const [guests, setGuests] = useState(Math.min(filters.guests, listing.guests))
  const [isOpen, setIsOpen] = useState(false)
  const [isMissing, setIsMissing] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const field = useRef(null)
  const panel = useRef(null)
  const isRoomy = useMediaQuery(ROOMY)
  const nights = countNights(stay.checkIn, stay.checkOut)
  const dates = nights > 0 ? formatStay(stay.checkIn, stay.checkOut) : "Choose your dates"
  const wantedDates = filters.checkIn && filters.checkOut && !isFree(filters, bookedDates)

  // The browser can bring this page back as it was, with a button that still says "Loading"
  useEffect(() => {
    const reset = () => setIsLeaving(false)
    window.addEventListener("pageshow", reset)
    return () => window.removeEventListener("pageshow", reset)
  }, [])

  function handleSubmit(event) {
    if (nights > 0) return setIsLeaving(true)
    event.preventDefault()
    setIsMissing(true)
    setIsOpen(true)
    // Shows where to go on
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!isCalm) field.current.firstElementChild.animate(SHAKE, { duration: 420, easing: "ease-out" })
    panel.current.scrollIntoView({ block: "nearest" })
  }

  const price = (
    <p className="text-lg">
      <span className="type-price text-2xl">{formatPrice(listing.price)}</span>
      <span className="text-muted"> a night</span>
    </p>
  )

  if (!listing.canBook) {
    return (
      <Panel>
        {listing.price !== null && price}
        {listing.isOwner ? (
          <>
            <p className="mt-4 text-muted">This is your place, so you can&apos;t book it yourself.</p>
            <Button asChild size="lg" className="mt-6 w-full">
              <a href={`/listings/${listing.id}/edit`}><PencilLine className="size-4.5" aria-hidden="true" />Edit this listing</a>
            </Button>
            {user?.isHost && (
              <Button asChild variant="outline" size="lg" className="mt-3 w-full"><a href="/host/bookings">See reservations</a></Button>
            )}
          </>
        ) : (
          <p className="mt-4 text-muted">
            This place can&apos;t be booked yet{listing.host ? "" : ", because it doesn't have a host"}. You can save it for later with the heart.
          </p>
        )}
        <BookedList bookedDates={bookedDates} />
      </Panel>
    )
  }

  return (
    <>
      <Panel ref={panel}>
        <div className="flex items-baseline justify-between gap-3">
          {price}
          {listing.reviews > 0 && <a href="#reviews" className="rounded-sm"><Rating rating={listing.rating} reviews={listing.reviews} /></a>}
        </div>

        <form id="booking-form" method="GET" action={`/listings/${listing.id}/book`} onSubmit={handleSubmit} noValidate className="mt-5">
          <input type="hidden" name="checkIn" value={stay.checkIn} />
          <input type="hidden" name="checkOut" value={stay.checkOut} />
          <input type="hidden" name="guests" value={guests} />

          <div ref={field} className="relative">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              aria-describedby={isMissing && !nights ? "dates-missing" : undefined}
              onClick={() => setIsOpen(!isOpen)}
              className={cn(
                "group field-line relative flex min-h-16 w-full items-center gap-4 overflow-hidden rounded-control px-4 text-left transition-[background-color,box-shadow,transform] duration-200 hover:bg-mist active:scale-[0.985]",
                "after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-marigold after:transition-transform after:duration-500 after:ease-settle hover:after:scale-x-100 aria-expanded:after:scale-x-100",
                isMissing && !nights && "shadow-[inset_0_0_0_2px_var(--color-danger)]",
              )}
            >
              <CalendarDays className="size-5 shrink-0 text-accent transition-transform duration-500 ease-settle group-hover:-translate-y-0.5 group-hover:-rotate-8 group-hover:scale-115 group-aria-expanded:scale-115" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-muted">Dates</span>
                <span className="block overflow-hidden font-semibold">
                  <span key={dates} className="block animate-roll-in">{dates}</span>
                </span>
              </span>
              <ChevronDown className="size-4.5 shrink-0 text-muted transition-transform duration-300 ease-settle group-aria-expanded:rotate-180 lg:rotate-90 lg:group-hover:-translate-x-0.5 lg:group-aria-expanded:rotate-90 lg:group-aria-expanded:-translate-x-1" aria-hidden="true" />
            </button>
            <Popover
              open={isOpen}
              onClose={() => setIsOpen(false)}
              anchor={field}
              role="dialog"
              aria-label="Dates"
              // On large screens beside the panel, so that the dates, the guests and the price stay in view
              className="right-0 top-[calc(100%+0.5rem)] w-full p-4 min-[24rem]:p-5 md:right-auto md:w-[24rem] lg:-top-6 lg:right-[calc(100%+2.25rem)] lg:origin-top-right lg:p-6 min-[76rem]:w-[46rem]"
            >
              <Calendar
                {...stay}
                monthCount={isRoomy ? 2 : 1}
                booked={bookedDates}
                onChange={(next) => {
                  setStay(next)
                  setIsMissing(false)
                  if (next.checkOut) setIsOpen(false)
                }}
              />
            </Popover>
          </div>
          {isMissing && !nights && (
            <p id="dates-missing" role="alert" className="mt-2 text-sm font-medium text-danger">Choose a check-in and a check-out day first.</p>
          )}
          {wantedDates && !nights && !isMissing && (
            <p className="mt-2 text-sm text-muted">{formatStay(filters.checkIn, filters.checkOut)} isn&apos;t free here. Try other dates.</p>
          )}

          <div className="mt-3 rounded-control border border-line px-4 py-3">
            <Stepper id="booking-guests" label="Guests" hint={`Up to ${listing.guests}`} value={guests} max={listing.guests} onChange={setGuests} />
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={isLeaving}
            onPointerMove={followLight}
            className={cn("group lantern mt-4 w-full transition-[background-color,box-shadow,translate,scale] duration-300 ease-settle hover:-translate-y-0.5 hover:shadow-panel", nights > 0 && "animate-ready")}
          >
            {isLeaving ? "One moment" : "Reserve"}
            {!isLeaving && (
              <ArrowRight
                className={cn("absolute right-5 size-5 transition-[opacity,transform] duration-300 ease-settle group-hover:translate-x-1.5 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 group-active:translate-x-1", nights === 0 && "-translate-x-3 opacity-0")}
                aria-hidden="true"
              />
            )}
          </Button>
        </form>

        {nights > 0 ? (
          <dl className="mt-5 animate-rise space-y-3 [animation-duration:0.45s]" aria-live="polite">
            <div className="flex justify-between gap-4 text-muted">
              <dt>{formatPrice(listing.price)} × {count(nights, "night")}</dt>
              <dd className="overflow-hidden tabular-nums"><span key={nights} className="block animate-roll-in">{formatPrice(listing.price * nights)}</span></dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-3 text-lg font-semibold">
              <dt>Total</dt>
              <dd className="type-price overflow-hidden"><span key={nights} className="block animate-roll-in">{formatPrice(listing.price * nights)}</span></dd>
            </div>
          </dl>
        ) : null}
        <p className="mt-4 text-center text-sm text-muted">You check everything once more before you book.</p>
        <BookedList bookedDates={bookedDates} />
      </Panel>

      <BookingBar panel={panel} price={listing.price} stay={stay} nights={nights} />
    </>
  )
}

function Panel({ ref, children }) {
  return <div ref={ref} className="scroll-mt-[calc(var(--header-height)+1rem)] rounded-panel border border-line bg-raised p-5 shadow-float sm:p-6">{children}</div>
}

function BookedList({ bookedDates }) {
  if (bookedDates.length === 0) return null
  return (
    <details className="mt-5 border-t border-line pt-4 text-sm">
      <summary className="font-semibold text-accent">Dates that are already booked ({bookedDates.length})</summary>
      <ul className="mt-2 space-y-1 text-muted">
        {bookedDates.map((stay) => (
          <li key={stay.checkIn}>{formatDate(stay.checkIn)} – {formatDate(stay.checkOut)}</li>
        ))}
      </ul>
    </details>
  )
}

// On small screens the panel is far down the page, so its button also waits at the bottom of the
// screen until the panel itself is in view
function BookingBar({ panel, price, stay, nights }) {
  const [isHidden, setIsHidden] = useState(true)

  useEffect(() => {
    const watcher = new IntersectionObserver(([{ isIntersecting }]) => setIsHidden(isIntersecting))
    watcher.observe(panel.current)
    return () => watcher.disconnect()
  }, [panel])

  return (
    <div
      inert={isHidden}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-raised px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ease-settle lg:hidden",
        isHidden && "translate-y-full",
      )}
    >
      <p className="min-w-0 leading-snug">
        <span className="type-price text-lg">{formatPrice(nights > 0 ? price * nights : price)}</span>
        <span className="text-muted">{nights > 0 ? " in total" : " a night"}</span>
        <span className="block truncate text-sm text-muted">
          {nights > 0 ? `${formatStay(stay.checkIn, stay.checkOut)} · ${count(nights, "night")}` : "Choose your dates first"}
        </span>
      </p>
      {nights > 0 ? (
        <Button type="submit" form="booking-form">Reserve</Button>
      ) : (
        <Button onClick={() => panel.current.scrollIntoView()}>See dates</Button>
      )}
    </div>
  )
}
