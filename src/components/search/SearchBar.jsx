import { useRef, useState } from "react"
import { Search } from "lucide-react"
import Calendar from "./Calendar"
import PlaceField from "./PlaceField"
import { Button } from "../ui/button"
import { Popover } from "../ui/popover"
import { Stepper } from "../ui/stepper"
import { useSearch } from "../../context/SearchContext"
import { countNights, formatStay } from "../../lib/dates"
import { MAX_GUESTS } from "../../lib/stays"
import { cn, count } from "../../lib/utils"

// Its place is at the bottom of the first screen, so its popups open upwards
const ABOVE = "bottom-[calc(100%+0.875rem)]"

// The search on the first photo: where, when and who, all on one line. Smaller screens and the
// other pages use SearchDialog, which asks for the same things.
export default function SearchBar() {
  const { filters } = useSearch()
  // Starts over when the filters change somewhere else on the page
  const { query, checkIn, checkOut, guests } = filters
  return <Fields key={[query, checkIn, checkOut, guests].join("|")} />
}

function Fields() {
  const { filters, search } = useSearch()
  const [draft, setDraft] = useState({
    query: filters.query,
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    guests: filters.guests,
  })
  const [open, setOpen] = useState(null) // "place", "dates" or "guests"
  const place = useRef(null)
  const dates = useRef(null)
  const guests = useRef(null)
  const change = (changes) => setDraft((prev) => ({ ...prev, ...changes }))
  const close = (name) => setOpen((current) => (current === name ? null : current))

  function handleSubmit(event) {
    event.preventDefault()
    setOpen(null)
    // One day alone can't be searched for
    search({ ...draft, checkIn: draft.checkOut ? draft.checkIn : "" })
  }

  const segment = (name) =>
    cn(
      "relative flex h-full w-full flex-col justify-center rounded-control px-5 text-left transition-colors hover:bg-mist",
      open === name && "bg-mist ring-2 ring-accent ring-inset",
    )

  return (
    <form
      role="search"
      aria-label="Stays"
      onSubmit={handleSubmit}
      className="grid h-20 w-full max-w-4xl grid-cols-[1.25fr_1.15fr_0.85fr_auto] items-stretch gap-1 on-surface rounded-photo bg-raised p-1.5 text-ink shadow-panel"
    >
      <div ref={place} className="relative">
        <PlaceField
          value={draft.query}
          onChange={(query) => change({ query })}
          onPick={() => setOpen(draft.checkOut ? null : "dates")}
          isOpen={open === "place"}
          onOpen={() => setOpen("place")}
          onClose={() => close("place")}
        >
          {({ input, list, inputId }) => (
            <>
              <label htmlFor={inputId} className={cn(segment("place"), "cursor-text")}>
                <span className="text-sm text-muted">Where</span>
                {input}
              </label>
              <Popover open={open === "place"} onClose={() => close("place")} anchor={place} className={cn(ABOVE, "left-0 w-96 px-3 py-4")}>
                {list}
              </Popover>
            </>
          )}
        </PlaceField>
      </div>

      <div ref={dates} className="relative before:absolute before:inset-y-4 before:-left-0.5 before:w-px before:bg-line">
        <button type="button" className={segment("dates")} aria-expanded={open === "dates"} aria-haspopup="dialog" onClick={() => setOpen(open === "dates" ? null : "dates")}>
          <span className="text-sm text-muted">When</span>
          <DatesText {...draft} />
        </button>
        <Popover open={open === "dates"} onClose={() => close("dates")} anchor={dates} role="dialog" aria-label="Dates" className={cn(ABOVE, "left-1/2 w-[46rem] max-w-[92vw] -translate-x-1/2 p-6")}>
          <Calendar
            checkIn={draft.checkIn}
            checkOut={draft.checkOut}
            onChange={(stay) => {
              change(stay)
              if (stay.checkOut) setOpen("guests")
            }}
          />
        </Popover>
      </div>

      <div ref={guests} className="relative before:absolute before:inset-y-4 before:-left-0.5 before:w-px before:bg-line">
        <button type="button" className={segment("guests")} aria-expanded={open === "guests"} aria-haspopup="dialog" onClick={() => setOpen(open === "guests" ? null : "guests")}>
          <span className="text-sm text-muted">Who</span>
          <span className="font-medium">{count(draft.guests, "guest")}</span>
        </button>
        <Popover open={open === "guests"} onClose={() => close("guests")} anchor={guests} role="dialog" aria-label="Guests" className={cn(ABOVE, "right-0 w-80 p-6")}>
          <Stepper id="bar-guests" label="Guests" hint={`Up to ${MAX_GUESTS}`} value={draft.guests} max={MAX_GUESTS} onChange={(number) => change({ guests: number })} />
        </Popover>
      </div>

      <Button type="submit" size="lg" className="h-full px-7">
        <Search className="size-5" aria-hidden="true" />
        Search
      </Button>
    </form>
  )
}

export function DatesText({ checkIn, checkOut }) {
  if (!checkIn || !checkOut) return <span className="truncate text-muted">Any dates</span>
  return (
    <span className="truncate font-medium">
      {formatStay(checkIn, checkOut)}
      <span className="font-normal text-muted"> · {count(countNights(checkIn, checkOut), "night")}</span>
    </span>
  )
}
