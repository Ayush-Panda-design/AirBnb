import { Link } from "react-router-dom"
import Rail from "./Rail"
import Photo from "../Photo"
import Reveal from "../Reveal"
import { Button } from "../ui/button"
import SlidingArrow from "../ui/sliding-arrow"
import { tilt, untilt } from "../ui/tilt"
import { useSearch } from "../../context/SearchContext"
import { useApi } from "../../lib/api"
import { addDays, countNights, formatStayShort, today } from "../../lib/dates"
import { cn, count, formatPrice, placeName } from "../../lib/utils"

// From Friday to Sunday. On a Saturday or a Sunday, that is the next one.
function getWeekend() {
  const now = today()
  const weekday = new Date(now).getUTCDay()
  const checkIn = addDays(now, (5 - weekday + 7) % 7)
  return { checkIn, checkOut: addDays(checkIn, 2), isNext: weekday === 6 || weekday === 0 }
}

// Stays that nobody has booked for the weekend, as the backend says
export default function WeekendStays() {
  const { search } = useSearch()
  const { checkIn, checkOut, isNext } = getWeekend()
  const { data, error, isLoading } = useApi(`/api/listings?checkIn=${checkIn}&checkOut=${checkOut}&sort=rating`)
  const stays = (data?.listings || []).filter(({ price }) => price !== null)
  if (error || (!isLoading && stays.length === 0)) return <div className="h-6" />

  const nights = countNights(checkIn, checkOut)
  const showAll = () => search({ query: "", category: "All", priceRange: null, minRating: "", guests: 1, checkIn, checkOut })

  return (
    <section aria-labelledby="weekend-title" className="pt-14 sm:pt-20">
      <Rail
        className="-mb-6 gap-5 pb-16 pt-8 sm:gap-7 sm:pb-18"
        start={
          <Reveal>
            <h2 id="weekend-title" className="type-page">{isNext ? "Free next weekend" : "Free this weekend"}</h2>
            <p className="mt-2 text-lg text-muted">Two nights, from Friday to Sunday. Nobody has booked these yet.</p>
          </Reveal>
        }
      >
        {isLoading && !data
          ? Array.from({ length: 5 }, (_, index) => <li key={index} className={cn(CARD, "skeleton rounded-[1.75rem]", index % 2 === 1 && LOWER)} />)
          : [
              ...stays.slice(0, 10).map((stay, index) => (
                <Reveal as="li" key={stay.id} step={Math.min(index, 4)} className={cn(CARD, index % 2 === 1 && LOWER)}>
                  <Link
                    to={`/listing/${stay.id}`}
                    state={{ listing: stay, stay: { checkIn, checkOut } }}
                    onPointerMove={tilt}
                    onPointerLeave={untilt}
                    className="tilt group block size-full rounded-[1.75rem] bg-raised p-1.5 shadow-float"
                  >
                    <span className="on-dark relative block size-full overflow-hidden rounded-[1.375rem] bg-lagoon-deep text-white">
                      <Photo src={stay.image} alt="" ratio="2:3" widths={[420, 640, 900]} sizes="(min-width: 40rem) 24rem, 78vw" className="tilt-photo absolute -inset-3" imgClassName="transition-[opacity,scale] duration-[1.1s] ease-settle group-hover:scale-[1.05]" />
                      <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(4_26_26/0.94),rgb(4_26_26/0.82)_16%,rgb(4_26_26/0.42)_30%,transparent_48%)]" />
                      <span className="tilt-shine absolute inset-0" />
                      <span className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-full bg-[rgb(4_26_26/0.66)] py-1.5 pl-3 pr-3.5 text-[0.8125rem] font-medium">
                        <span className="size-1.5 rounded-full bg-[#7be0a4]" />Available · {formatStayShort(checkIn, checkOut)}
                      </span>
                      <span className="absolute inset-x-0 bottom-0 p-5">
                        <span className="block truncate text-sm text-white/85">{placeName(stay)}</span>
                        <span className="mt-1 line-clamp-2 block text-pretty font-display text-[1.5rem] leading-[1.15]">{stay.title}</span>
                        <span className="mt-3 flex items-center justify-between gap-3">
                          <span className="text-sm text-white/85"><span className="type-price text-lg text-white">{formatPrice(stay.price * nights)}</span> for {count(nights, "night")}</span>
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/50 transition-[background-color,border-color,color] duration-300 group-hover:border-marigold group-hover:bg-marigold group-hover:text-night">
                            <SlidingArrow className="size-4.5" />
                          </span>
                        </span>
                      </span>
                    </span>
                  </Link>
                </Reveal>
              )),
              <li key="all" className="flex w-64 shrink-0 snap-start flex-col items-start justify-center rounded-[1.75rem] bg-mist p-7">
                <p className="type-section">{count(data.total, "stay")} free on both nights</p>
                <Button className="group mt-6" onClick={showAll}>See all of them <SlidingArrow className="size-4.5" /></Button>
              </li>,
            ]}
      </Rail>
    </section>
  )
}

// Tall, and as large as the screen has room for below the heading. Every second one hangs lower.
const CARD = "relative aspect-[2/3] w-[78vw] max-w-[20rem] shrink-0 snap-start sm:h-[clamp(26rem,calc(100svh-15.5rem),40rem)] sm:w-auto sm:max-w-none"
const LOWER = "sm:top-7"
