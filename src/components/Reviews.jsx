import { useState } from "react"
import { Star } from "lucide-react"
import { Button } from "./ui/button"
import { getJson, useApi } from "../lib/api"
import { formatDate } from "../lib/dates"

export default function Reviews({ listingId, ratings }) {
  const address = `/api/listings/${listingId}/reviews`
  const { data } = useApi(address)
  const [more, setMore] = useState({ reviews: [], page: 1 })
  const reviews = [...(data?.reviews || []), ...more.reviews]

  async function loadMore() {
    const next = await getJson(`${address}?page=${more.page + 1}`).catch(() => null)
    if (!next) return
    setMore((prev) => {
      if (prev.page >= next.page) return prev // after a double click, the same page arrives twice
      return { reviews: [...prev.reviews, ...next.reviews], page: next.page }
    })
  }

  return (
    <section id="reviews" className="border-t border-gray-200 py-8">
      <h3 className="mb-6 flex items-center gap-2 text-xl font-semibold">
        <Star className="h-5 w-5 fill-current" />
        {ratings.count > 0
          ? `${ratings.average} · ${ratings.count} review${ratings.count === 1 ? "" : "s"}`
          : "No reviews yet"}
      </h3>

      <div className="grid gap-8 sm:grid-cols-2">
        {reviews.map((review) => (
          <article key={review.id} className="min-w-0">
            <div className="flex items-center gap-3">
              <img
                src={review.author?.image || "/images/default-profile.svg"}
                alt=""
                className="h-10 w-10 rounded-full bg-gray-100 object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold">{review.author?.name || "Former guest"}</p>
                <p className="text-sm text-gray-500">
                  {formatDate(review.createdAt)}
                  {review.isEdited ? " · Edited" : ""}
                </p>
              </div>
            </div>
            <p className="mt-3 flex gap-0.5" role="img" aria-label={`${review.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-3.5 w-3.5 fill-current ${star <= review.rating ? "" : "text-gray-300"}`}
                />
              ))}
            </p>
            <p className="mt-2 whitespace-pre-line break-words leading-6 text-gray-700">
              {review.comment}
            </p>
            {review.isMine && (
              <a
                href={`/listings/${listingId}/reviews/${review.id}/edit`}
                className="mt-2 inline-block text-sm font-semibold underline"
              >
                Edit your review
              </a>
            )}
          </article>
        ))}
      </div>

      {data && more.page < data.totalPages && (
        <Button variant="outline" className="mt-8" onClick={loadMore}>
          Show more reviews
        </Button>
      )}
    </section>
  )
}
