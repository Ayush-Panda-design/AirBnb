import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { ArrowLeft, Heart, SearchX, Share, Star, Users } from "lucide-react"
import Photo from "../components/Photo"
import Reviews from "../components/Reviews"
import ErrorState from "../components/states/ErrorState"
import { PropertyDetailsSkeleton } from "../components/states/Skeletons"
import { useSearch } from "../context/SearchContext"
import { useSession } from "../context/SessionContext"
import { useWishlist } from "../context/WishlistContext"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import { Separator } from "../components/ui/separator"
import { Spotlight } from "../components/aceternity/spotlight"
import { useApi } from "../lib/api"
import { addDays, countNights, formatDate, today } from "../lib/dates"
import { formatPrice, NO_AVATAR } from "../lib/utils"

// Where each photo goes on a large screen, for listings with 1, 2, 3, 4 or more photos
const photoLayouts = {
  1: ["md:col-span-4 md:row-span-2"],
  2: ["md:col-span-2 md:row-span-2", "md:col-span-2 md:row-span-2"],
  3: ["md:col-span-2 md:row-span-2", "md:col-span-2", "md:col-span-2"],
  4: ["md:col-span-2 md:row-span-2", "md:col-span-2", "", ""],
  5: ["md:col-span-2 md:row-span-2", "", "", "", ""],
}

export default function ListingDetail() {
  const { id } = useParams()
  const { data, error, retry } = useApi(`/api/listings/${id}`)
  const { filters } = useSearch()
  const { user } = useSession()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const [checkIn, setCheckIn] = useState(filters.checkIn)
  const [checkOut, setCheckOut] = useState(filters.checkOut)
  const [guests, setGuests] = useState(filters.guests)
  const [activeImage, setActiveImage] = useState(0)

  if (error) {
    return (
      <div className="mx-auto max-w-[1120px] px-6 py-6 lg:px-10">
        <ErrorState
          icon={error.isMissing ? SearchX : undefined}
          title={error.isMissing ? "We can't find this stay" : "We couldn't load this stay"}
          error={error}
          onRetry={error.isMissing ? undefined : retry}
        >
          <Button asChild variant={error.isMissing ? "gradient" : "outline"}>
            <Link to="/">Back to homes</Link>
          </Button>
        </ErrorState>
      </div>
    )
  }
  if (!data) return <PropertyDetailsSkeleton />

  const { listing } = data
  const liked = isWishlisted(listing.id)
  const nights = countNights(checkIn, checkOut)
  const photos = listing.images.slice(0, 5)
  const layout = photoLayouts[photos.length]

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
            <Badge variant="outline">{listing.categoryLabel}</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[26px]">
            {listing.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            {listing.reviews > 0 && (
              <>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {listing.rating}
                </span>
                <span>·</span>
                <a href="#reviews" className="font-semibold underline">
                  {listing.reviews} review{listing.reviews === 1 ? "" : "s"}
                </a>
                <span>·</span>
              </>
            )}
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
          className={`relative h-64 w-full overflow-hidden md:h-full ${layout[0]}`}
        >
          <Photo
            src={photos[activeImage] || photos[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition hover:brightness-95"
          />
        </button>
        {photos.slice(1).map((image, index) => (
          <button
            key={image + index}
            type="button"
            onClick={() => setActiveImage(index + 1)}
            className={`hidden h-full w-full overflow-hidden md:block ${layout[index + 1]}`}
          >
            <Photo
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
                {listing.host ? `Hosted by ${listing.host.name}` : "Sample listing"}
              </h2>
              <p className="mt-1 flex items-center gap-2 text-gray-700">
                <Users className="h-4 w-4" />
                Up to {listing.guests} guest{listing.guests === 1 ? "" : "s"}
              </p>
            </div>
            {listing.host && (
              <Photo
                src={listing.host.image}
                fallback={NO_AVATAR}
                alt=""
                className="h-12 w-12 rounded-full bg-gray-100 object-cover shadow-lg"
              />
            )}
          </div>

          <div className="py-8">
            <p className="whitespace-pre-line break-words leading-7 text-gray-700">
              {listing.description}
            </p>
          </div>

          <Reviews
            key={listing.id}
            listingId={listing.id}
            ratings={data.ratings}
            canBook={listing.canBook}
          />
        </div>

        <aside id="reserve" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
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
                {listing.reviews > 0 && (
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <span className="font-semibold">{listing.rating}</span>
                    <span className="text-gray-500">
                      · {listing.reviews} review{listing.reviews === 1 ? "" : "s"}
                    </span>
                  </div>
                )}
              </div>

              {listing.canBook ? (
                <>
                  {/* The backend checks the stay, asks for a login and shows the total before anything is sent */}
                  <form method="GET" action={`/listings/${listing.id}/book`}>
                    <div className="mb-4 overflow-hidden rounded-xl border border-gray-400">
                      <div className="grid grid-cols-2 border-b border-gray-400">
                        <DateField
                          label="Check-in"
                          name="checkIn"
                          min={today()}
                          value={checkIn}
                          onChange={setCheckIn}
                          className="border-r border-gray-400"
                        />
                        <DateField
                          label="Check-out"
                          name="checkOut"
                          min={addDays(checkIn || today(), 1)}
                          value={checkOut}
                          onChange={setCheckOut}
                        />
                      </div>
                      <label className="block px-3 py-2">
                        <span className="block text-[10px] font-bold uppercase tracking-wide">
                          Guests
                        </span>
                        <input
                          type="number"
                          name="guests"
                          required
                          min="1"
                          max={listing.guests}
                          value={guests}
                          onChange={(e) => setGuests(e.target.value)}
                          className="w-full border-none bg-transparent text-sm outline-none"
                        />
                      </label>
                    </div>

                    <Button
                      variant="gradient"
                      size="lg"
                      className="mb-4 w-full"
                    >
                      Reserve
                    </Button>
                  </form>
                  <p className="mb-6 text-center text-sm text-gray-600">
                    You can check everything before you send your request
                  </p>

                  {nights > 0 && (
                    <div className="space-y-3 text-sm">
                      <PriceRow
                        label={`${formatPrice(listing.price)} x ${nights} night${nights === 1 ? "" : "s"}`}
                        value={listing.price * nights}
                      />
                      <Separator className="my-2" />
                      <div className="flex items-center justify-between text-base font-semibold">
                        <span>Total</span>
                        <span>{formatPrice(listing.price * nights)}</span>
                      </div>
                    </div>
                  )}
                </>
              ) : listing.isOwner ? (
                <>
                  <p className="text-gray-700">
                    This is your place, so you can&apos;t book it yourself.
                  </p>
                  <Button asChild variant="gradient" size="lg" className="mt-6 w-full">
                    <a href={`/listings/${listing.id}/edit`}>Edit this listing</a>
                  </Button>
                  {user?.isHost && (
                    <Button asChild variant="outline" size="lg" className="mt-3 w-full">
                      <a href="/host/bookings">See reservations</a>
                    </Button>
                  )}
                </>
              ) : (
                <p className="text-gray-700">
                  This place can&apos;t be booked yet
                  {listing.host ? "" : ", because it doesn't have a host"}.
                </p>
              )}

              {data.bookedDates.length > 0 && (
                <div className="mt-6 text-sm text-gray-600">
                  <p className="font-semibold text-gray-900">Already booked</p>
                  <ul className="mt-1 space-y-1">
                    {data.bookedDates.map((stay) => (
                      <li key={stay.checkIn}>
                        {formatDate(stay.checkIn)} – {formatDate(stay.checkOut)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        </aside>
      </div>
    </div>
  )
}

function DateField({ label, name, min, value, onChange, className = "" }) {
  return (
    <label className={`min-w-0 px-3 py-2 ${className}`}>
      <span className="block text-[10px] font-bold uppercase tracking-wide">{label}</span>
      <input
        type="date"
        name={name}
        required
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border-none bg-transparent text-sm outline-none"
      />
    </label>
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
