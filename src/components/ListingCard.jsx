import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { Badge } from "./ui/badge"
import Photo from "./Photo"
import { AnimatedCard } from "./aceternity/animated-card"
import { useWishlist } from "../context/WishlistContext"
import { formatPrice } from "../lib/utils"

export default function ListingCard({ listing, index = 0 }) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const liked = isWishlisted(listing.id)
  const [imageIndex, setImageIndex] = useState(0)
  const images = listing.images?.length ? listing.images : [listing.image]

  function handleWishlist(e) {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(listing.id)
    toast.success(liked ? "Removed from wishlist" : "Saved to wishlist")
  }

  function changeImage(e, direction) {
    e.preventDefault()
    e.stopPropagation()
    setImageIndex((prev) => {
      if (direction === "next") return (prev + 1) % images.length
      return (prev - 1 + images.length) % images.length
    })
  }

  return (
    <AnimatedCard index={index}>
      <Link to={`/listing/${listing.id}`} className="group block">
        <div className="relative mb-3 aspect-square overflow-hidden rounded-2xl bg-gray-100 shadow-sm ring-1 ring-black/5 transition group-hover:shadow-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={images[imageIndex]}
              initial={{ opacity: 0.4, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full w-full"
            >
              <Photo
                src={images[imageIndex]}
                alt={listing.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />

          {listing.isGuestFavorite && (
            <Badge
              variant="secondary"
              className="absolute left-3 top-3 shadow-md"
            >
              Guest favorite
            </Badge>
          )}

          <button
            type="button"
            onClick={handleWishlist}
            className="absolute right-3 top-3 rounded-full p-1.5 transition hover:scale-110"
            aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
          >
            <Heart
              className={`h-6 w-6 drop-shadow-md transition ${
                liked
                  ? "fill-airbnb text-airbnb"
                  : "fill-black/40 text-white stroke-[1.5]"
              }`}
            />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => changeImage(e, "prev")}
                className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 opacity-0 shadow transition group-hover:opacity-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => changeImage(e, "next")}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 opacity-0 shadow transition group-hover:opacity-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1">
                {images.slice(0, 5).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full transition ${
                      i === imageIndex % 5 ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="line-clamp-1 text-[15px] font-semibold">
              {listing.location}, {listing.country}
            </h3>
            <p className="line-clamp-1 text-[15px] text-gray-500">
              {listing.title}
            </p>
            <p className="mt-1 text-[15px]">
              <span className="font-semibold">{formatPrice(listing.price)}</span>
              <span className="font-normal text-gray-800"> night</span>
            </p>
          </div>

          {listing.reviews > 0 && (
            <div className="flex shrink-0 items-center gap-1 text-[15px]">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span>
                {listing.rating} ({listing.reviews})
              </span>
            </div>
          )}
        </div>
      </Link>
    </AnimatedCard>
  )
}
