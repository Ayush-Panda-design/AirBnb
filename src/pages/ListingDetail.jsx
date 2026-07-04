import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  AirVent,
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  Car,
  Flame,
  Heart,
  Share,
  Star,
  Tv,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wind,
  BadgeCheck,
} from "lucide-react"
import { getListingById } from "../data/listings"
import { useWishlist } from "../context/WishlistContext"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import { Separator } from "../components/ui/separator"
import { Spotlight } from "../components/aceternity/spotlight"
import { formatPrice } from "../lib/utils"

const amenityIcons = {
  Wifi,
  Kitchen: UtensilsCrossed,
  "Free parking": Car,
  "Air conditioning": AirVent,
  Pool: Waves,
  "Hot tub": Waves,
  Washer: Wind,
  Dryer: Wind,
  Workspace: Tv,
  TV: Tv,
  Fireplace: Flame,
  "BBQ grill": Flame,
  "Beach access": Waves,
  "Mountain view": Waves,
  "Pet friendly": Heart,
}

export default function ListingDetail() {
  const { id } = useParams()
  const listing = getListingById(id)
  const { isWishlisted, toggleWishlist } = useWishlist()
  const [nights, setNights] = useState(5)
  const [guests, setGuests] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  if (!listing) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-semibold">Listing not found</h1>
        <p className="mt-2 text-gray-500">
          This stay may have been removed or the link is incorrect.
        </p>
        <Button asChild className="mt-6" variant="gradient">
          <Link to="/">Back to homes</Link>
        </Button>
      </div>
    )
  }

  const liked = isWishlisted(listing.id)
  const cleaningFee = Math.round(listing.price * 0.12)
  const serviceFee = Math.round(listing.price * nights * 0.14)
  const total = listing.price * nights + cleaningFee + serviceFee

  function handleReserve() {
    toast.success("Reservation request sent!", {
      description: `${listing.title} · ${nights} nights for ${formatPrice(total)}`,
    })
  }

  function handleShare() {
    navigator.clipboard?.writeText(window.location.href)
    toast.success("Link copied to clipboard")
  }

  return (
    <div className="mx-auto max-w-[1120px] px-6 py-6 lg:px-10">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {listing.isGuestFavorite && (
              <Badge variant="airbnb">Guest favorite</Badge>
            )}
            <Badge variant="outline">{listing.category}</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[26px]">
            {listing.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star className="h-3.5 w-3.5 fill-current" />
              {listing.rating}
            </span>
            <span>·</span>
            <button className="font-semibold underline">
              {listing.reviews} reviews
            </button>
            <span>·</span>
            <span className="font-semibold underline">
              {listing.location}, {listing.country}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={handleShare}>
            <Share className="h-4 w-4" />
            Share
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              toggleWishlist(listing.id)
              toast.success(liked ? "Removed from wishlist" : "Saved to wishlist")
            }}
          >
            <Heart className={`h-4 w-4 ${liked ? "fill-airbnb text-airbnb" : ""}`} />
            Save
          </Button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-10 grid grid-cols-1 gap-2 overflow-hidden rounded-2xl md:grid-cols-4 md:grid-rows-2 md:h-[420px]"
      >
        <button
          type="button"
          onClick={() => setActiveImage(0)}
          className="relative h-64 w-full md:col-span-2 md:row-span-2 md:h-full"
        >
          <img
            src={listing.images[activeImage] || listing.images[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition hover:brightness-95"
          />
        </button>
        {listing.images.slice(1, 5).map((image, index) => (
          <button
            key={image + index}
            type="button"
            onClick={() => setActiveImage(index + 1)}
            className="hidden h-full w-full overflow-hidden md:block"
          >
            <img
              src={image}
              alt={`${listing.title} ${index + 2}`}
              className={`h-full w-full object-cover transition hover:brightness-95 ${
                activeImage === index + 1 ? "ring-4 ring-airbnb ring-inset" : ""
              }`}
            />
          </button>
        ))}
      </motion.div>

      <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="flex items-start justify-between border-b border-gray-200 pb-6">
            <div>
              <h2 className="text-xl font-semibold">
                Entire home hosted by {listing.host}
              </h2>
              <p className="mt-1 text-gray-700">
                {listing.guests} guests · {listing.bedrooms} bedrooms ·{" "}
                {listing.beds} beds · {listing.baths} baths
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-airbnb to-purple-700 text-lg font-bold text-white shadow-lg">
              {listing.host[0]}
            </div>
          </div>

          <div className="space-y-5 border-b border-gray-200 py-6">
            <Feature
              icon={BadgeCheck}
              title="Guest favorite"
              text="One of the most loved homes on Airbnb, according to guests"
            />
            <Feature
              icon={Users}
              title={`Hosted by ${listing.host}`}
              text="Superhost with years of hosting experience"
            />
            <Feature
              icon={Calendar}
              title="Free cancellation for 48 hours"
              text="Get a full refund if you change your mind"
            />
          </div>

          <div className="border-b border-gray-200 py-8">
            <p className="leading-7 text-gray-700">{listing.description}</p>
          </div>

          <div className="border-b border-gray-200 py-8">
            <h3 className="mb-6 text-xl font-semibold">What this place offers</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {listing.amenities.map((amenity, index) => {
                const Icon = amenityIcons[amenity] || Wifi
                return (
                  <motion.div
                    key={amenity}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.04 }}
                    className="flex items-center gap-4 rounded-xl border border-transparent px-3 py-2 transition hover:border-gray-200 hover:bg-gray-50"
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.5} />
                    <span>{amenity}</span>
                  </motion.div>
                )
              })}
            </div>
          </div>

          <div className="py-8">
            <h3 className="mb-4 text-xl font-semibold">Where you&apos;ll sleep</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <SleepCard
                icon={BedDouble}
                title="Bedroom"
                text={`${listing.bedrooms} bedroom${listing.bedrooms > 1 ? "s" : ""}`}
              />
              <SleepCard
                icon={Users}
                title="Guests"
                text={`Up to ${listing.guests} guests`}
              />
              <SleepCard
                icon={Bath}
                title="Bathrooms"
                text={`${listing.baths} bath${listing.baths > 1 ? "s" : ""}`}
              />
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="relative overflow-hidden rounded-2xl border border-gray-200 p-6 shadow-[0_6px_16px_rgba(0,0,0,0.12)]"
          >
            <Spotlight className="-top-40 left-0 h-full w-full" fill="#ff385c" />
            <div className="relative z-10">
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <span className="text-[22px] font-semibold">
                    {formatPrice(listing.price)}
                  </span>
                  <span className="text-gray-700"> night</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="font-semibold">{listing.rating}</span>
                  <span className="text-gray-500">· {listing.reviews} reviews</span>
                </div>
              </div>

              <div className="mb-4 overflow-hidden rounded-xl border border-gray-400">
                <div className="grid grid-cols-2 border-b border-gray-400">
                  <label className="border-r border-gray-400 px-3 py-2">
                    <span className="block text-[10px] font-bold uppercase tracking-wide">
                      Nights
                    </span>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={nights}
                      onChange={(e) =>
                        setNights(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full border-none bg-transparent text-sm outline-none"
                    />
                  </label>
                  <label className="px-3 py-2">
                    <span className="block text-[10px] font-bold uppercase tracking-wide">
                      Guests
                    </span>
                    <input
                      type="number"
                      min="1"
                      max={listing.guests}
                      value={guests}
                      onChange={(e) =>
                        setGuests(
                          Math.min(
                            listing.guests,
                            Math.max(1, Number(e.target.value) || 1),
                          ),
                        )
                      }
                      className="w-full border-none bg-transparent text-sm outline-none"
                    />
                  </label>
                </div>
              </div>

              <Button
                variant="gradient"
                size="lg"
                className="mb-4 w-full"
                onClick={handleReserve}
              >
                Reserve
              </Button>
              <p className="mb-6 text-center text-sm text-gray-600">
                You won&apos;t be charged yet
              </p>

              <div className="space-y-3 text-sm">
                <PriceRow
                  label={`${formatPrice(listing.price)} x ${nights} nights`}
                  value={listing.price * nights}
                />
                <PriceRow label="Cleaning fee" value={cleaningFee} />
                <PriceRow label="Airbnb service fee" value={serviceFee} />
                <Separator className="my-2" />
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Total before taxes</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </aside>
      </div>
    </div>
  )
}

function Feature({ icon: Icon, title, text }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="flex gap-4"
    >
      <Icon className="mt-0.5 h-6 w-6 shrink-0" strokeWidth={1.5} />
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-gray-500">{text}</p>
      </div>
    </motion.div>
  )
}

function SleepCard({ icon: Icon, title, text }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="rounded-xl border border-gray-300 p-5 transition hover:border-airbnb/40 hover:shadow-md"
    >
      <Icon className="mb-3 h-6 w-6" strokeWidth={1.5} />
      <h4 className="font-semibold">{title}</h4>
      <p className="text-sm text-gray-600">{text}</p>
    </motion.div>
  )
}

function PriceRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="underline">{label}</span>
      <span>{formatPrice(value)}</span>
    </div>
  )
}
