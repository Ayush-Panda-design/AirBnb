import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import HostingBand from "../components/home/HostingBand"
import HowItWorks from "../components/home/HowItWorks"
import Opening from "../components/home/Opening"
import StaysToolbar, { FilterChips, ViewButton } from "../components/home/StaysToolbar"
import EmptyState from "../components/states/EmptyState"
import ErrorState from "../components/states/ErrorState"
import WeekendStays from "../components/home/WeekendStays"
import { Lighthouse, Tent } from "../components/states/Illustrations"
import { Block, StayCardsSkeleton } from "../components/states/Skeletons"
import SlowNotice from "../components/states/SlowNotice"
import StayCard, { STAY_GRID } from "../components/stay/StayCard"
import { Button } from "../components/ui/button"
import { useSearch } from "../context/SearchContext"
import { useAllStays } from "../lib/allStays"
import { getJson, useApi } from "../lib/api"
import { describeFilters, toPageSearch, toSearchUrl } from "../lib/stays"
import { count } from "../lib/utils"
import { usePageTitle } from "../lib/usePageTitle"

const MapView = lazy(() => import("../components/home/MapView"))
const WorldAtNight = lazy(() => import("../components/home/WorldAtNight"))
// Keeps its place on the page until it's there
const WORLD_SPACE = <div className="mt-20 h-[56rem] bg-lagoon-deep sm:mt-28 lg:h-[45rem]" />
const MAP_PAGES = 9 // how many more pages the map loads by itself

// The pages after the first one, and the search they belong to. Kept outside of the page, so
// that they are still there after a look at one of the stays.
let lastLoaded = { url: "", listings: [], page: 1 }

export default function Home() {
  usePageTitle()
  const navigate = useNavigate()
  const { filters, updateFilters, resetFilters } = useSearch()
  const searchUrl = toSearchUrl(filters)
  const { data, error, isLoading, path, retry } = useApi(searchUrl, { delay: 200 })
  const [loaded, setLoaded] = useState(lastLoaded)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isPaused, setIsPaused] = useState(false) // the moving photos
  const all = useAllStays()

  const categories = data?.categories || []
  const more = loaded.url === path ? loaded : { listings: [], page: 1 }
  const listings = [...(data?.listings || []), ...more.listings]
  const total = data?.total ?? 0
  const categoryLabel = categories.find(({ value }) => value === filters.category)?.label
  const activeFilters = describeFilters(filters, categoryLabel)
  const hasMore = Boolean(data) && !isLoading && !error && more.page < data.totalPages
  const isMap = filters.viewMode === "map"

  // Keeps the search in the address, so that it can be saved, shared and reloaded
  const search = toPageSearch(filters)
  useEffect(() => {
    if (window.location.search !== search) navigate({ search }, { replace: true })
  }, [search, navigate])

  async function loadMore() {
    setIsLoadingMore(true)
    try {
      const next = await getJson(toSearchUrl(filters, more.page + 1))
      setLoaded((prev) => {
        // After a double click, the same page arrives twice
        if (prev.url === searchUrl && prev.page >= next.page) return prev
        lastLoaded = { url: searchUrl, listings: [...more.listings, ...next.listings], page: next.page }
        return lastLoaded
      })
      return true
    } catch (err) {
      toast.error(err.message) // the button is still there to try again
      return false
    } finally {
      setIsLoadingMore(false)
    }
  }

  // A map with only the first twelve stays would be a strange map
  const mapFailed = useRef("")
  const canFillMap = isMap && hasMore && !isLoadingMore && more.page < MAP_PAGES && mapFailed.current !== searchUrl
  useEffect(() => {
    if (!canFillMap) return
    loadMore().then((worked) => {
      if (!worked) mapFailed.current = searchUrl
    })
    // Runs once for each page that is still missing
  }, [canFillMap, more.page, searchUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  let heading = categoryLabel || "All stays"
  if (filters.query.trim()) heading = `Stays in ${filters.query.trim()}`
  let summary = ""
  if (total > 0) summary = `${count(total, "stay")} to choose from`
  else if (activeFilters.length > 0) summary = "No stays found"

  function renderStays() {
    if (error) return <ErrorState title="We couldn't load the stays" error={error} onRetry={retry} />
    if (isLoading) {
      if (isMap) return <MapSkeleton />
      return <StayCardsSkeleton count={data ? 8 : 12} className={STAY_GRID} />
    }
    if (listings.length === 0 && activeFilters.length > 0) {
      return (
        <EmptyState
          picture={Lighthouse}
          title="Nothing in sight here"
          text={
            activeFilters.length === 1
              ? `No stay matches “${activeFilters[0].label}”. Take it away to see the others.`
              : "No stay matches all of your filters. Try it without one of these:"
          }
        >
          {activeFilters.length > 1 && activeFilters.map(({ key, label, without }) => (
            <Button key={key} variant="outline" onClick={() => updateFilters(without)}>Without “{label}”</Button>
          ))}
          <Button onClick={resetFilters}>See all stays</Button>
        </EmptyState>
      )
    }
    if (listings.length === 0) {
      return (
        <EmptyState picture={Tent} title="There are no stays yet" text="Yours could be the first one that travellers see here.">
          <Button asChild><a href="/host/register">Become a host</a></Button>
        </EmptyState>
      )
    }
    if (isMap) return <Suspense fallback={<MapSkeleton />}><MapView key={searchUrl} listings={listings} /></Suspense>
    return (
      <div className={STAY_GRID}>
        {listings.map((listing, index) => <StayCard key={listing.id} listing={listing} index={index} />)}
      </div>
    )
  }

  return (
    <>
      {/* First what it's like, then where and when, then all of it, and then how it works */}
      <Opening categories={categories} isLoading={isLoading && !data} all={all} isPaused={isPaused} onPause={() => setIsPaused(!isPaused)} />

      <div className="relative z-1 -mt-8 rounded-t-[2rem] bg-surface">
        <WeekendStays />
      </div>
      {all !== null && <Suspense fallback={WORLD_SPACE}>{all ? <WorldAtNight all={all} /> : WORLD_SPACE}</Suspense>}

      <section id="stays" aria-labelledby="stays-title" className="-scroll-mt-6 pt-14 sm:-scroll-mt-10 sm:pt-20">
        <StaysToolbar categories={categories} prices={data?.priceRange} total={total} isLoading={isLoading} />
        <div className="shell pt-8 sm:pt-10">
          <div className="mb-8">
            <h2 id="stays-title" className="type-section">{heading}</h2>
            <div aria-live="polite" className="mt-1 min-h-6 text-muted">
              {isLoading && !data && <SlowNotice />}
              {isLoading && data && "Looking…"}
              {!isLoading && !error && summary}
            </div>
            {!isLoading && !error && data?.notices.map((notice) => (
              <p key={notice} className="mt-2 inline-block rounded-control bg-notice px-4 py-2 text-sm">{notice}</p>
            ))}
            <FilterChips categories={categories} />
          </div>

          {renderStays()}

          {hasMore && !isMap && (
            <div className="mt-14 text-center">
              <p className="mb-4 text-sm text-muted">You have seen {listings.length} of {total} stays</p>
              <Button variant="outline" size="lg" onClick={loadMore} isLoading={isLoadingMore}>
                {isLoadingMore ? "Loading" : "Show more stays"}
              </Button>
            </div>
          )}
          {listings.length > 0 && !error && <ViewButton />}
        </div>
      </section>

      <HowItWorks stay={all?.stays.find(({ price, rating }) => price && rating) || all?.stays[0]} />
      <HostingBand isPaused={isPaused} />
    </>
  )
}

function MapSkeleton() {
  return (
    <div role="status" aria-label="Loading the map" className="grid overflow-hidden rounded-panel bg-lagoon-deep lg:h-[36rem] lg:grid-cols-[minmax(0,1fr)_23rem]">
      <div className="min-h-72" />
      <div className="space-y-5 border-white/15 p-5 max-lg:border-t lg:border-l" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((number) => (
          <div key={number} className="flex items-center gap-4 opacity-20">
            <Block className="size-20 shrink-0" />
            <div className="flex-1 space-y-3">
              <Block className="h-3 w-4/5" />
              <Block className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
