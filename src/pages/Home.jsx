import { useState } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import Categories from "../components/Categories"
import ListingCard from "../components/ListingCard"
import MapView from "../components/MapView"
import Hero from "../components/Hero"
import SearchModal from "../components/SearchModal"
import { Button } from "../components/ui/button"
import { useSearch } from "../context/SearchContext"
import { getJson, useApi } from "../lib/api"

// The filters as the backend knows them
function toSearchUrl(filters, page = 1) {
  const params = new URLSearchParams()
  const [minPrice, maxPrice] = filters.priceRange || []
  const values = {
    location: filters.query.trim(),
    category: filters.category === "All" ? "" : filters.category,
    minPrice,
    maxPrice,
    guests: filters.guests > 1 ? filters.guests : "",
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    sort: filters.sortBy === "featured" ? "" : filters.sortBy,
    page: page > 1 ? page : "",
  }
  for (const [name, value] of Object.entries(values)) {
    if (value !== "" && value !== undefined) params.set(name, value)
  }
  return `/api/listings?${params}`
}

export default function Home() {
  const { filters, updateFilter, resetFilters } = useSearch()
  const [searchOpen, setSearchOpen] = useState(false)

  const searchUrl = toSearchUrl(filters)
  const { data, error, isLoading, path } = useApi(searchUrl, { delay: 200 })
  // The pages after the first one. They only count for the search they were loaded for.
  const [loaded, setLoaded] = useState({ url: "", listings: [], page: 1 })
  const more = loaded.url === path ? loaded : { listings: [], page: 1 }
  const listings = [...(data?.listings || []), ...more.listings]
  const total = data?.total ?? 0
  const categoryLabel = data?.categories.find(({ value }) => value === filters.category)?.label

  async function loadMore() {
    try {
      const next = await getJson(toSearchUrl(filters, more.page + 1))
      setLoaded((prev) => {
        // After a double click, the same page arrives twice
        if (prev.url === searchUrl && prev.page >= next.page) return prev
        return { url: searchUrl, listings: [...more.listings, ...next.listings], page: next.page }
      })
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div>
      <div className="mx-auto max-w-[1760px] px-6 pt-6 lg:px-10">
        <Hero onOpenSearch={() => setSearchOpen(true)} />
      </div>

      <Categories categories={data?.categories || []} prices={data?.priceRange} />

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
                : categoryLabel || filters.category}
            </motion.h2>
            <p className="mt-1 text-sm text-gray-500">
              {data ? `${total} stay${total === 1 ? "" : "s"} available` : "Loading stays…"}
              {filters.query ? ` for “${filters.query}”` : ""}
            </p>
            {data?.notices.map((notice) => (
              <p key={notice} className="mt-1 text-sm text-gray-700">
                {notice}
              </p>
            ))}
          </div>
        </div>

        {error ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 bg-gray-50 px-6 text-center">
            <h2 className="text-2xl font-semibold">We couldn&apos;t load the stays</h2>
            <p className="mt-2 max-w-md text-gray-500">{error.message}</p>
            <Button className="mt-6" variant="gradient" onClick={() => window.location.reload()}>
              Try again
            </Button>
          </div>
        ) : !data ? (
          <p className="flex min-h-[40vh] items-center justify-center text-center text-gray-500" role="status">
            Loading stays… The first visit after a quiet time can take a minute.
          </p>
        ) : listings.length === 0 ? (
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
          <MapView listings={listings} />
        ) : (
          <div
            aria-busy={isLoading}
            className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
          >
            {listings.map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} index={index} />
            ))}
          </div>
        )}

        {data && more.page < data.totalPages && (
          <div className="mt-12 text-center">
            <Button variant="outline" onClick={loadMore} disabled={isLoading}>
              Show more
            </Button>
          </div>
        )}
      </main>

      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
