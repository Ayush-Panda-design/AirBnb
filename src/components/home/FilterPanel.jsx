import { useState } from "react"
import { Star } from "lucide-react"
import { Button } from "../ui/button"
import { Choice } from "../ui/choice"
import { Dialog, DialogContent } from "../ui/dialog"
import { Slider } from "../ui/slider"
import { Stepper } from "../ui/stepper"
import { useSearch } from "../../context/SearchContext"
import { MAX_GUESTS, RATINGS, SORTS } from "../../lib/stays"
import { cn, count, formatPrice } from "../../lib/utils"

// Changes show in the results right away, and the button below says how many are left
export default function FilterPanel({ open, onOpenChange, prices, total, isLoading }) {
  const { filters, updateFilters } = useSearch()
  const clear = () => updateFilters({ priceRange: null, minRating: "", guests: 1, sortBy: "featured" })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        shape="sheet"
        title="Filters"
        footer={
          <>
            <Button variant="link" size="text" onClick={clear}>Clear filters</Button>
            <Button size="lg" onClick={() => onOpenChange(false)}>
              <span aria-live="polite">
                {isLoading ? "Counting…" : total === 0 ? "No stays match" : `Show ${count(total, "stay")}`}
              </span>
            </Button>
          </>
        }
      >
        <div className="divide-y divide-line [&>section]:py-7 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0">
          <section>
            <h3 className="font-semibold">Price for one night</h3>
            <PriceRange prices={prices} />
          </section>

          <section>
            <h3 className="flex items-center gap-1.5 font-semibold">
              Guest rating
              <Star className="size-4 fill-marigold text-marigold" aria-hidden="true" />
            </h3>
            <p className="mt-0.5 text-sm text-muted">Places without reviews only show with “Any”.</p>
            <Choice legend="Guest rating" options={RATINGS} value={filters.minRating} onChange={(minRating) => updateFilters({ minRating })} className="mt-4 flex w-full" />
          </section>

          <section>
            <Stepper id="filter-guests" label="Guests" hint={`Up to ${MAX_GUESTS}`} value={filters.guests} max={MAX_GUESTS} onChange={(guests) => updateFilters({ guests })} />
          </section>

          <section>
            <fieldset>
              <legend className="font-semibold">Order</legend>
              <div className="-mx-3 mt-2">
                {SORTS.map(({ value, label }) => (
                  <label key={value} className="flex min-h-11 items-center gap-3 rounded-control px-3 transition-colors hover:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-accent">
                    <input type="radio" name="order" className="peer sr-only" checked={filters.sortBy === value} onChange={() => updateFilters({ sortBy: value })} />
                    <span className={cn("size-5 rounded-full border-2 transition-[border]", filters.sortBy === value ? "border-[6px] border-accent" : "border-field")} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function PriceRange({ prices }) {
  const { filters, updateFilters } = useSearch()
  // Whole hundreds around the real prices, so that the slider can reach all of them
  const lowest = Math.floor((prices?.lowest ?? 0) / 100) * 100
  const highest = Math.max(Math.ceil((prices?.highest ?? 0) / 100) * 100, lowest + 100)
  const range = filters.priceRange || [lowest, highest]
  // While a handle moves, only the numbers here change. The search follows when it is let go.
  const [dragged, setDragged] = useState(null)
  const shown = dragged || range.map((price) => Math.min(Math.max(price, lowest), highest))

  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {["From", "To"].map((label, index) => (
          <p key={label} className="rounded-control bg-mist px-4 py-2.5">
            <span className="block text-sm text-muted">{label}</span>
            <span className="type-price">{formatPrice(shown[index])}</span>
          </p>
        ))}
      </div>
      <Slider
        className="mt-4"
        labels={["Lowest price", "Highest price"]}
        min={lowest}
        max={highest}
        step={100}
        value={shown}
        onValueChange={setDragged}
        onValueCommit={(value) => {
          setDragged(null)
          const isEverything = value[0] === lowest && value[1] === highest
          updateFilters({ priceRange: isEverything ? null : value })
        }}
      />
    </>
  )
}
