import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { Button } from "./ui/button"
import { Slider } from "./ui/slider"
import { Separator } from "./ui/separator"
import { useSearch } from "../context/SearchContext"
import { formatPrice } from "../lib/utils"

export default function FilterPanel({ open, onOpenChange, prices }) {
  const { filters, updateFilter, resetFilters } = useSearch()
  // Whole hundreds around the real prices, so that the slider can reach all of them
  const lowest = Math.floor((prices?.lowest ?? 0) / 100) * 100
  const highest = Math.max(Math.ceil((prices?.highest ?? 0) / 100) * 100, lowest + 100)
  const priceRange = filters.priceRange || [lowest, highest]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
          <DialogDescription>
            Narrow stays by price, guests, and sort order.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">Price range</h3>
              <span className="text-sm text-gray-500">
                {formatPrice(priceRange[0])} – {formatPrice(priceRange[1])}
              </span>
            </div>
            <Slider
              min={lowest}
              max={highest}
              step={100}
              value={priceRange}
              onValueChange={(value) => updateFilter("priceRange", value)}
            />
          </div>

          <Separator />

          <div>
            <h3 className="mb-3 font-semibold">Minimum guests</h3>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  updateFilter("guests", Math.max(1, filters.guests - 1))
                }
              >
                -
              </Button>
              <span className="w-8 text-center font-semibold">{filters.guests}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  updateFilter("guests", Math.min(16, filters.guests + 1))
                }
              >
                +
              </Button>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="mb-3 font-semibold">Sort by</h3>
            <div className="grid gap-2">
              {[
                { id: "featured", label: "Newest first" },
                { id: "price-asc", label: "Price: low to high" },
                { id: "price-desc", label: "Price: high to low" },
                { id: "rating", label: "Top rated" },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => updateFilter("sortBy", option.id)}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                    filters.sortBy === option.id
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <Button variant="ghost" onClick={resetFilters}>
            Clear all
          </Button>
          <Button variant="gradient" onClick={() => onOpenChange(false)}>
            Show stays
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
