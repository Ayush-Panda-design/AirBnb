import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Heart } from "lucide-react"
import ListingCard from "../components/ListingCard"
import { Button } from "../components/ui/button"
import { useWishlist } from "../context/WishlistContext"
import { useApi } from "../lib/api"

export default function Wishlist() {
  const { wishlist, clearWishlist } = useWishlist()
  const { data, error } = useApi(`/api/listings/saved?ids=${wishlist.join(",")}`)
  const savedListings = (data?.listings || []).filter((listing) =>
    wishlist.includes(listing.id),
  )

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
            {error
              ? error.message
              : data
                ? `${savedListings.length} saved stay${savedListings.length === 1 ? "" : "s"}`
                : "Loading your saved stays…"}
          </p>
        </div>
        {savedListings.length > 0 && (
          <Button variant="outline" onClick={clearWishlist}>
            Clear all
          </Button>
        )}
      </div>

      {savedListings.length === 0 && wishlist.length > 0 && !data ? null : savedListings.length === 0 ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 bg-gradient-to-b from-white to-rose-50 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-airbnb/10 text-airbnb">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-semibold">Create your first wishlist</h2>
          <p className="mt-2 max-w-md text-gray-500">
            As you search, tap the heart icon to save your favorite homes.
          </p>
          <Button asChild variant="gradient" className="mt-6">
            <Link to="/">Start exploring</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {savedListings.map((listing, index) => (
            <ListingCard key={listing.id} listing={listing} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}
