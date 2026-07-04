import { useState } from "react"
import { Search } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { Button } from "./ui/button"
import { Separator } from "./ui/separator"
import { useSearch } from "../context/SearchContext"

const popularDestinations = [
  "Malibu",
  "Bali",
  "Tokyo",
  "Paris",
  "Dubai",
  "Aspen",
  "Miami",
  "Maldives",
]

export default function SearchModal({ open, onOpenChange }) {
  const { filters, setFilters } = useSearch()
  const [local, setLocal] = useState({
    query: filters.query,
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    guests: filters.guests,
  })

  function applySearch() {
    setFilters((prev) => ({ ...prev, ...local }))
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl overflow-hidden p-0">
        <div className="bg-gradient-to-r from-airbnb/10 via-white to-purple-50 px-6 py-5">
          <DialogHeader>
            <DialogTitle className="text-xl">Where to?</DialogTitle>
            <DialogDescription>
              Search stays by destination, dates, and guests.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 py-5">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
              Destination
            </span>
            <div className="flex items-center gap-2 rounded-xl border border-gray-300 px-3 py-3 focus-within:border-gray-900">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                value={local.query}
                onChange={(e) =>
                  setLocal((prev) => ({ ...prev, query: e.target.value }))
                }
                placeholder="Search destinations"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                Check in
              </span>
              <input
                type="date"
                value={local.checkIn}
                onChange={(e) =>
                  setLocal((prev) => ({ ...prev, checkIn: e.target.value }))
                }
                className="w-full rounded-xl border border-gray-300 px-3 py-3 text-sm outline-none focus:border-gray-900"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                Check out
              </span>
              <input
                type="date"
                value={local.checkOut}
                onChange={(e) =>
                  setLocal((prev) => ({ ...prev, checkOut: e.target.value }))
                }
                className="w-full rounded-xl border border-gray-300 px-3 py-3 text-sm outline-none focus:border-gray-900"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
              Guests
            </span>
            <input
              type="number"
              min="1"
              max="16"
              value={local.guests}
              onChange={(e) =>
                setLocal((prev) => ({
                  ...prev,
                  guests: Math.max(1, Number(e.target.value) || 1),
                }))
              }
              className="w-full rounded-xl border border-gray-300 px-3 py-3 text-sm outline-none focus:border-gray-900"
            />
          </label>

          <Separator />

          <div>
            <p className="mb-3 text-sm font-semibold">Popular destinations</p>
            <div className="flex flex-wrap gap-2">
              {popularDestinations.map((place) => (
                <button
                  key={place}
                  type="button"
                  onClick={() => setLocal((prev) => ({ ...prev, query: place }))}
                  className="rounded-full border border-gray-200 px-3 py-1.5 text-sm transition hover:border-gray-900 hover:bg-gray-50"
                >
                  {place}
                </button>
              ))}
            </div>
          </div>

          <Button variant="gradient" size="lg" className="w-full" onClick={applySearch}>
            <Search className="h-4 w-4" />
            Search stays
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
