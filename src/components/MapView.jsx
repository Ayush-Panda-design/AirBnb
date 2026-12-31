import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { MapPin, Star } from "lucide-react"
import Photo from "./Photo"
import { formatPrice } from "../lib/utils"

export default function MapView({ listings }) {
  return (
    <div className="relative min-h-[70vh] overflow-hidden rounded-3xl border border-gray-200 bg-gradient-to-br from-emerald-50 via-sky-50 to-indigo-50 shadow-inner">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #94a3b8 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="absolute left-4 top-4 z-10 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold shadow-md backdrop-blur">
        Explore {listings.length} stays on the map
      </div>

      <div className="relative grid h-full min-h-[70vh] place-items-center p-6 sm:p-10">
        <div className="grid w-full max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {listings.slice(0, 12).map((listing, index) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.04 }}
              className="relative"
              style={{
                transform: `translateY(${(index % 3) * 12}px)`,
              }}
            >
              <Link
                to={`/listing/${listing.id}`}
                className="group block rounded-2xl border border-white/70 bg-white/90 p-2 shadow-lg backdrop-blur transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-2 aspect-[4/3] overflow-hidden rounded-xl">
                  <Photo
                    src={listing.image}
                    alt={listing.title}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                </div>
                <div className="px-1 pb-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="line-clamp-1 text-xs font-semibold">
                      {listing.location}
                    </p>
                    {listing.reviews > 0 && (
                      <span className="flex items-center gap-0.5 text-xs">
                        <Star className="h-3 w-3 fill-current" />
                        {listing.rating}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-airbnb">
                    {formatPrice(listing.price)}
                  </p>
                </div>
              </Link>

              <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-gray-900 px-2 py-1 text-[10px] font-semibold text-white shadow">
                <MapPin className="h-3 w-3" />
                Pin
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
