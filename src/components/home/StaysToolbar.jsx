import { useEffect, useRef, useState } from "react"
import { AnimatePresence, m } from "framer-motion"
import { ArrowUpDown, LayoutGrid, Map, SlidersHorizontal, X } from "lucide-react"
import FilterPanel from "./FilterPanel"
import { Choice } from "../ui/choice"
import { useSearch } from "../../context/SearchContext"
import { SORTS, describeFilters } from "../../lib/stays"
import { cn, count } from "../../lib/utils"

const VIEWS = [
  { value: "grid", label: "Grid", icon: LayoutGrid },
  { value: "map", label: "Map", icon: Map },
]

// Stays under the header while you look around: kinds of places, order, filters, grid or map
export default function StaysToolbar({ categories, prices, total, isLoading }) {
  const { filters, updateFilters } = useSearch()
  const [filterOpen, setFilterOpen] = useState(false)
  const tabs = useRef(null)
  // The place, the dates and the guests are in the search, so they don't count here
  const inPanel = describeFilters(filters).filter(({ key }) => ["price", "rating", "guests"].includes(key)).length

  // Brings the chosen kind into view when it was chosen somewhere else
  useEffect(() => {
    const active = tabs.current?.querySelector("[aria-pressed=true]")
    if (active) tabs.current.scrollTo({ left: active.offsetLeft - tabs.current.clientWidth / 2 + active.clientWidth / 2 })
  }, [filters.category, categories])

  return (
    <div className="sticky top-(--header-height) z-30 border-b border-line bg-surface before:absolute before:inset-x-0 before:bottom-full before:h-(--header-height) before:bg-surface">
      <div className="shell flex h-16 items-center gap-4">
        <div className="relative min-w-0 flex-1 after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-10 after:bg-linear-to-l after:from-surface">
          <div ref={tabs} role="group" aria-label="Kind of place" className="no-scrollbar relative -ml-3 flex overflow-x-auto pr-8">
            {[{ value: "All", label: "All stays" }, ...categories].map(({ value, label }) => {
              const isOn = filters.category === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isOn}
                  onClick={() => updateFilters({ category: value })}
                  className={cn("relative flex h-16 shrink-0 items-center px-3 text-[0.9375rem] font-semibold -outline-offset-4 transition-colors", isOn ? "text-ink" : "text-muted hover:text-ink")}
                >
                  {label}
                  {isOn && <m.span layoutId="kind-line" className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-marigold" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                </button>
              )
            })}
          </div>
        </div>

        <label className="relative hidden h-11 items-center rounded-full border border-line transition-colors hover:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent lg:flex">
          <ArrowUpDown className="pointer-events-none absolute left-4 size-4 text-muted" aria-hidden="true" />
          <span className="sr-only">Order</span>
          <select
            value={filters.sortBy}
            onChange={(event) => updateFilters({ sortBy: event.target.value })}
            className="h-full appearance-none rounded-full bg-transparent pl-10 pr-5 text-sm font-semibold outline-none"
          >
            {SORTS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>

        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setFilterOpen(true)}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold transition-colors hover:border-accent hover:bg-tint"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filters
          {inPanel > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-marigold text-xs font-bold text-night"><span className="sr-only">, active: </span>{inPanel}</span>}
        </button>

        <Choice legend="Show the stays as" options={VIEWS} value={filters.viewMode} onChange={(viewMode) => updateFilters({ viewMode })} className="hidden shrink-0 md:inline-flex" />
      </div>

      <FilterPanel open={filterOpen} onOpenChange={setFilterOpen} prices={prices} total={total} isLoading={isLoading} />
    </div>
  )
}

// On phones, grid and map are one button that floats above the stays
export function ViewButton() {
  const { filters, updateFilters } = useSearch()
  const isMap = filters.viewMode === "map"
  const Icon = isMap ? LayoutGrid : Map
  return (
    <div className="pointer-events-none sticky bottom-5 z-20 mt-8 flex justify-center md:hidden">
      <button
        type="button"
        onClick={() => {
          updateFilters({ viewMode: isMap ? "grid" : "map" })
          document.getElementById("stays")?.scrollIntoView()
        }}
        className="pointer-events-auto flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-on-primary shadow-panel active:scale-95"
      >
        <Icon className="size-4.5" aria-hidden="true" />
        {isMap ? "Grid" : "Map"}
      </button>
    </div>
  )
}

// Everything that narrows the results, each with a way to take it off again
export function FilterChips({ categories }) {
  const { filters, updateFilters, resetFilters } = useSearch()
  const label = categories.find(({ value }) => value === filters.category)?.label
  const active = describeFilters(filters, label)
  if (active.length === 0) return null

  return (
    <ul aria-label={count(active.length, "filter")} className="mt-5 flex flex-wrap items-center gap-2">
      <AnimatePresence initial={false} mode="popLayout">
        {active.map(({ key, label: text, without }) => (
          <m.li key={key} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.18 }}>
            <button
              type="button"
              onClick={() => updateFilters(without)}
              className="flex h-10 items-center gap-2 rounded-full bg-tint pl-4 pr-3 text-sm font-semibold text-accent transition-colors hover:bg-primary hover:text-on-primary"
            >
              {text}
              <X className="size-4" aria-hidden="true" />
              <span className="sr-only">, remove</span>
            </button>
          </m.li>
        ))}
      </AnimatePresence>
      {active.length > 1 && (
        <li>
          <button type="button" onClick={resetFilters} className="h-10 px-2 text-sm font-semibold text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent">
            Clear all
          </button>
        </li>
      )}
    </ul>
  )
}
