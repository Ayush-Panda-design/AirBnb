import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import Categories from "../components/Categories"
import ListingCard from "../components/ListingCard"
import MapView from "../components/MapView"
import Hero from "../components/Hero"
import SearchModal from "../components/SearchModal"
import { Button } from "../components/ui/button"
import { categories, listings } from "../data/listings"
import { useSearch } from "../context/SearchContext"

export default function Home() {
  const { filters, updateFilter, resetFilters } = useSearch()
  const [searchOpen, setSearchOpen] = useState(false)

  const filteredListings = useMemo(() => {
    const query = filters.query.trim().toLowerCase()

    let result = listings.filter((listing) => {
      const matchesCategory =
        filters.category === "All" || listing.category === filters.category

      const matchesSearch =
        !query ||
        listing.title.toLowerCase().includes(query) ||
        listing.location.toLowerCase().includes(query) ||
        listing.country.toLowerCase().includes(query) ||
        listing.category.toLowerCase().includes(query)

      const matchesPrice =
        listing.price >= filters.priceRange[0] &&
        listing.price <= filters.priceRange[1]

      const matchesGuests = listing.guests >= filters.guests

      return matchesCategory && matchesSearch && matchesPrice && matchesGuests
    })

    if (filters.sortBy === "price-asc") {
      result = [...result].sort((a, b) => a.price - b.price)
    } else if (filters.sortBy === "price-desc") {
      result = [...result].sort((a, b) => b.price - a.price)
    } else if (filters.sortBy === "rating") {
      result = [...result].sort((a, b) => b.rating - a.rating)
    }

    return result
  }, [filters])

  return (
    <div>
      <div className="mx-auto max-w-[1760px] px-6 pt-6 lg:px-10">
        <Hero onOpenSearch={() => setSearchOpen(true)} />
      </div>

      <Categories categories={categories} />

      <main className="mx-auto max-w-[1760px] px-6 py-6 lg:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl font-semibold tracking-tight sm:text-2xl"
            >
              {filters.category === "All"
                ? "Popular homes"
                : `${filters.category} stays`}
            </motion.h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredListings.length} stay
              {filteredListings.length === 1 ? "" : "s"} available
              {filters.query ? ` for “${filters.query}”` : ""}
            </p>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 bg-gray-50 text-center">
            <h2 className="text-2xl font-semibold">No exact matches</h2>
            <p className="mt-2 max-w-md text-gray-500">
              Try changing or removing some of your filters, or adjusting your
              search area.
            </p>
            <Button
              className="mt-6"
              variant="gradient"
              onClick={() => {
                resetFilters()
                updateFilter("category", "All")
              }}
            >
              Remove all filters
            </Button>
          </div>
        ) : filters.viewMode === "map" ? (
          <MapView listings={filteredListings} />
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filteredListings.map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} index={index} />
            ))}
          </div>
        )}
      </main>

      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
