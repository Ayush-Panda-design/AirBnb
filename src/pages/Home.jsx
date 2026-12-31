import { useState } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { House, SearchX } from "lucide-react"
import Categories from "../components/Categories"
import ListingCard from "../components/ListingCard"
import MapView from "../components/MapView"
import Hero from "../components/Hero"
import SearchModal from "../components/SearchModal"
import EmptyState from "../components/states/EmptyState"
import ErrorState from "../components/states/ErrorState"
import PageLoader from "../components/states/PageLoader"
import { PropertyCardsSkeleton } from "../components/states/Skeletons"
import { Button } from "../components/ui/button"
import { useSearch } from "../context/SearchContext"
import { getJson, useApi } from "../lib/api"

const GRID =
  "grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"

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
  const { filters, resetFilters } = useSearch()
  const [searchOpen, setSearchOpen] = useState(false)

  const searchUrl = toSearchUrl(filters)
  const { data, error, isLoading, path, retry } = useApi(searchUrl, { delay: 200 })
  // The pages after the first one. They only count for the search they were loaded for.
  const [loaded, setLoaded] = useState({ url: "", listings: [], page: 1 })
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const more = loaded.url === path ? loaded : { listings: [], page: 1 }
  const listings = [...(data?.listings || []), ...more.listings]
  const total = data?.total ?? 0
  const categoryLabel = data?.categories.find(({ value }) => value === filters.category)?.label
  const isFiltered = searchUrl !== toSearchUrl({ query: "", category: "All", guests: 1, sortBy: filters.sortBy })

  let summary = `${total} stay${total === 1 ? "" : "s"} available`
  if (isLoading) summary = "Loading stays…"
  if (isLoading && !data) summary += " The first visit after a quiet time can take a minute."

  async function loadMore() {
    setIsLoadingMore(true)
    try {
      const next = await getJson(toSearchUrl(filters, more.page + 1))
      setLoaded((prev) => {
        // After a double click, the same page arrives twice
        if (prev.url === searchUrl && prev.page >= next.page) return prev
        return { url: searchUrl, listings: [...more.listings, ...next.listings], page: next.page }
      })
    } catch (err) {
      toast.error(err.message) // the button is still there to try again
    } finally {
      setIsLoadingMore(false)
    }
  }

  function renderStays() {
    if (error) return <ErrorState title="We couldn't load the stays" error={error} onRetry={retry} />
    if (isLoading) {
      if (filters.viewMode === "map") return <PageLoader text="Loading the map…" />
      return <PropertyCardsSkeleton count={12} className={GRID} />
    }
    if (listings.length === 0 && isFiltered) {
      return (
        <EmptyState
          icon={SearchX}
          title="No exact matches"
          text="Try changing or removing some of your filters, or adjusting your search area."
        >
          <Button variant="gradient" onClick={resetFilters}>
            Remove all filters
          </Button>
        </EmptyState>
      )
    }
    if (listings.length === 0) {
      return (
        <EmptyState
          icon={House}
          title="There are no stays yet"
          text="Yours could be the first one that travellers see here."
        >
          <Button asChild variant="gradient">
            <a href="/host/register">Become a host</a>
          </Button>
        </EmptyState>
      )
    }
    if (filters.viewMode === "map") return <MapView listings={listings} />
    return (
      <div className={GRID}>
        {listings.map((listing, index) => (
          <ListingCard key={listing.id} listing={listing} index={index} />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="mx-auto max-w-[1760px] px-6 pt-6 lg:px-10">
        <Hero onOpenSearch={() => setSearchOpen(true)} />
      </div>

      <Categories
        categories={data?.categories || []}
        isLoading={isLoading && !data}
        prices={data?.priceRange}
      />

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
            {!error && (
              <p className="mt-1 text-sm text-gray-500">
                {summary}
                {!isLoading && filters.query ? ` for “${filters.query}”` : ""}
              </p>
            )}
            {!isLoading && !error && data?.notices.map((notice) => (
              <p key={notice} className="mt-1 text-sm text-gray-700">
                {notice}
              </p>
            ))}
          </div>
        </div>

        {renderStays()}

        {data && !isLoading && !error && more.page < data.totalPages && (
          <div className="mt-12 text-center">
            <Button variant="outline" onClick={loadMore} disabled={isLoadingMore}>
              {isLoadingMore ? "Loading…" : "Show more"}
            </Button>
          </div>
        )}
      </main>

      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
