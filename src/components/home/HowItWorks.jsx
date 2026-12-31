import Photo from "../Photo"
import Reveal from "../Reveal"
import { addDays, addMonths, formatMonth, formatStay, monthOf, today, weeksOf } from "../../lib/dates"
import { cn, count, formatPrice, placeName } from "../../lib/utils"

const NIGHTS = 3

// From a Friday to a Monday of next month, as an example
function getExample() {
  const month = addMonths(monthOf(today()), 1)
  const friday = addDays(month, ((5 - new Date(month).getUTCDay() + 7) % 7) + 7)
  return { month, checkIn: friday, checkOut: addDays(friday, NIGHTS) }
}

// Three pictures of what the website itself looks like, with one stay that goes through all of
// them. They are only an example, so screen readers get the words without them.
export default function HowItWorks({ stay }) {
  const example = getExample()
  const steps = [
    {
      title: "Pick your nights",
      text: "Search with dates, and you only see places that are free on every night of your trip.",
      picture: <Nights {...example} />,
    },
    {
      title: "See the whole price",
      text: "Before you book, you check the dates, the guests and the total. Nothing is sent until you agree.",
      picture: <Price {...example} stay={stay} />,
    },
    {
      title: "Pack your bag",
      text: "Your bookings show where every stay stands. Plans change, so you can cancel until the day before you arrive.",
      picture: <Pass {...example} stay={stay} />,
    },
  ]

  return (
    <section aria-labelledby="how-title" className="shell pt-24 sm:pt-32">
      <Reveal>
        <h2 id="how-title" className="type-page">From here to your door key</h2>
      </Reveal>
      <ol className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:gap-x-10">
        {steps.map(({ title, text, picture }, index) => (
          <Reveal as="li" key={title} step={index} className="story group">
            <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-panel bg-mist px-5 sm:h-80 md:h-72 xl:h-88" aria-hidden="true">
              {picture}
            </div>
            <h3 className="type-section mt-6">{index + 1}. {title}</h3>
            <p className="mt-2 max-w-md text-muted">{text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}

const CARD = "w-full max-w-[19rem] rounded-photo border border-line bg-raised shadow-float transition-transform duration-700 ease-settle group-hover:-translate-y-1.5"

function Nights({ month, checkIn, checkOut }) {
  const place = (day) => Math.round((Date.parse(day) - Date.parse(checkIn)) / 86400000)
  return (
    <div className={cn(CARD, "p-4")}>
      <p className="text-center text-sm font-semibold">{formatMonth(month)}</p>
      <div className="mt-2 grid grid-cols-7 gap-y-0.5 text-center text-xs tabular-nums">
        {weeksOf(month).flat().map((day, index) => {
          const isStay = day && day >= checkIn && day <= checkOut
          const isEdge = day === checkIn || day === checkOut
          return (
            <span key={index} className="relative flex h-7 items-center justify-center xl:h-8">
              {isStay && (
                <span
                  style={{ "--delay": `${500 + place(day) * 220}ms` }}
                  className={cn("story-fill absolute inset-0 origin-left bg-marigold/30", day === checkIn && "rounded-l-full", day === checkOut && "rounded-r-full")}
                />
              )}
              {isEdge && <span style={{ "--delay": `${450 + place(day) * 220}ms` }} className="story-pop absolute size-7 rounded-full bg-marigold xl:size-8" />}
              <span className={cn("relative", isEdge ? "font-bold" : "text-muted", isEdge && "text-night")}>{day && Number(day.slice(8))}</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

function Price({ checkIn, checkOut, stay }) {
  const price = stay?.price || 2500
  const rows = [
    ["Dates", formatStay(checkIn, checkOut)],
    ["Guests", "2"],
    [`${formatPrice(price)} × ${count(NIGHTS, "night")}`, formatPrice(price * NIGHTS)],
  ]
  return (
    <div className={cn(CARD, "p-5")}>
      <p className="line-clamp-1 font-semibold">{stay?.title || "Your stay"}</p>
      <dl className="mt-3 space-y-2.5 text-sm">
        {rows.map(([name, value], index) => (
          <div key={name} style={{ "--delay": `${400 + index * 260}ms` }} className="story-rise flex justify-between gap-4 text-muted">
            <dt>{name}</dt><dd className="tabular-nums">{value}</dd>
          </div>
        ))}
        <div style={{ "--delay": "1250ms" }} className="story-rise flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <dt className="font-semibold">Total</dt><dd className="type-price text-2xl">{formatPrice(price * NIGHTS)}</dd>
        </div>
      </dl>
    </div>
  )
}

function Pass({ checkIn, checkOut, stay }) {
  return (
    <div className={cn(CARD, "relative flex items-center gap-4 p-4")}>
      <span className="arch relative block h-32 w-[6.4rem] shrink-0 overflow-hidden bg-tint">
        <Photo
          src={stay?.image || "/media/place-lake-1280.webp"}
          alt="" ratio="4:5" widths={[240, 360]} sizes="104px" className="absolute inset-0"
        />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 font-semibold leading-snug">{stay?.title || "Your stay"}</span>
        {stay && <span className="mt-1 line-clamp-1 text-sm text-muted">{placeName(stay)}</span>}
        <span className="mt-2 block text-sm">{formatStay(checkIn, checkOut)}</span>
      </span>
      <span style={{ "--delay": "900ms" }} className="story-stamp absolute -right-3 -top-4 rounded-control bg-marigold px-3.5 py-1.5 text-sm font-bold text-night shadow-float">Confirmed</span>
    </div>
  )
}
