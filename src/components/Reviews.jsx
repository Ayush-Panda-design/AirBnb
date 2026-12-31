import { useState } from "react"
import { Star } from "lucide-react"
import { toast } from "sonner"
import Photo from "./Photo"
import EmptyState from "./states/EmptyState"
import ErrorState from "./states/ErrorState"
import { ReviewsSkeleton } from "./states/Skeletons"
import { Button } from "./ui/button"
import { getJson, useApi } from "../lib/api"
import { formatDate } from "../lib/dates"
import { NO_AVATAR } from "../lib/utils"

const PAGE_SIZE = 6 // how many reviews the backend sends at once

export default function Reviews({ listingId, ratings, canBook }) {
  const address = `/api/listings/${listingId}/reviews`
  const { data, error, retry } = useApi(address)
  const [more, setMore] = useState({ reviews: [], page: 1 })
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const reviews = [...(data?.reviews || []), ...more.reviews]

  async function loadMore() {
    setIsLoadingMore(true)
    try {
      const next = await getJson(`${address}?page=${more.page + 1}`)
      setMore((prev) => ({ reviews: [...prev.reviews, ...next.reviews], page: next.page }))
    } catch (err) {
      toast.error(err.message) // the button is still there to try again
    } finally {
      setIsLoadingMore(false)
    }
  }

  if (ratings.count === 0) {
    return (
      <section id="reviews" className="border-t border-gray-200 py-8">
        <EmptyState
          compact
          icon={Star}
          title="No reviews yet"
          text="The first one will show up here after a guest's stay."
        >
          {canBook && (
            <Button asChild variant="outline">
              <a href="#reserve">Choose your dates</a>
            </Button>
          )}
        </EmptyState>
      </section>
    )
  }

  return (
    <section id="reviews" className="border-t border-gray-200 py-8">
      <h3 className="mb-6 flex items-center gap-2 text-xl font-semibold">
        <Star className="h-5 w-5 fill-current" />
        {`${ratings.average} · ${ratings.count} review${ratings.count === 1 ? "" : "s"}`}
      </h3>

      {error && (
        <ErrorState compact title="We couldn't load the reviews" error={error} onRetry={retry} />
      )}
      {!data && !error && <ReviewsSkeleton count={Math.min(ratings.count, PAGE_SIZE)} />}

      <div className="grid gap-8 sm:grid-cols-2">
        {reviews.map((review) => (
          <article key={review.id} className="min-w-0">
            <div className="flex items-center gap-3">
              <Photo
                src={review.author?.image || NO_AVATAR}
                fallback={NO_AVATAR}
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
        <Button variant="outline" className="mt-8" onClick={loadMore} disabled={isLoadingMore}>
          {isLoadingMore ? "Loading…" : "Show more reviews"}
        </Button>
      )}
    </section>
  )
}
