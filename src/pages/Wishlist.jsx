import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Heart, HeartOff } from "lucide-react"
import ListingCard from "../components/ListingCard"
import EmptyState from "../components/states/EmptyState"
import ErrorState from "../components/states/ErrorState"
import { PropertyCardsSkeleton } from "../components/states/Skeletons"
import { Button } from "../components/ui/button"
import { useWishlist } from "../context/WishlistContext"
import { useApi } from "../lib/api"

const GRID =
  "grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"

export default function Wishlist() {
  const { wishlist, clearWishlist } = useWishlist()
  const { data, error, isLoading, retry } = useApi(`/api/listings/saved?ids=${wishlist.join(",")}`)
  const savedListings = (data?.listings || []).filter((listing) =>
    wishlist.includes(listing.id),
  )

  function renderStays() {
    if (wishlist.length === 0) {
      return (
        <EmptyState
          icon={Heart}
          title="Create your first wishlist"
          text="As you search, tap the heart icon to save your favorite homes."
        >
          <Button asChild variant="gradient">
            <Link to="/">Start exploring</Link>
          </Button>
        </EmptyState>
      )
    }
    if (error) {
      return <ErrorState title="We couldn't load your wishlist" error={error} onRetry={retry} />
    }
    if (savedListings.length > 0) {
      return (
        <div className={GRID}>
          {savedListings.map((listing, index) => (
            <ListingCard key={listing.id} listing={listing} index={index} />
          ))}
        </div>
      )
    }
    if (isLoading) {
      return <PropertyCardsSkeleton count={Math.min(wishlist.length, 10)} className={GRID} />
    }
    return (
      <EmptyState
        icon={HeartOff}
        title="These stays are gone"
        text="The places you saved aren't on Wanderlust any more. There are others to discover."
      >
        <Button asChild variant="gradient">
          <Link to="/" onClick={clearWishlist}>Find other stays</Link>
        </Button>
      </EmptyState>
    )
  }

  return (
    <div className="mx-auto max-w-[1760px] px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold tracking-tight"
          >
            Wishlists
          </motion.h1>
          <p className="mt-2 text-gray-500">
            {savedListings.length === 0 && isLoading && wishlist.length > 0
              ? "Loading your saved stays…"
              : error
                ? "Your stays are still saved in this browser"
                : `${savedListings.length} saved stay${savedListings.length === 1 ? "" : "s"}`}
          </p>
        </div>
        {savedListings.length > 0 && (
          <Button variant="outline" onClick={clearWishlist}>
            Clear all
          </Button>
        )}
      </div>

      {renderStays()}
    </div>
  )
}
